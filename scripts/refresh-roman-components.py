#!/usr/bin/env python
"""Rebuild the Roman visit lists, exposure footprints and component previews from MAST.

For the three mosaic releases (Fornax A, Carina, Large Magellanic Cloud) this script
  1. downloads the level-2 exposure list of the observing program from the MAST Roman archive,
  2. groups it into visits and exposures and records exact UTC bounds,
  3. fits the 18-detector footprint of every exposure (one rigid template plus a pointing and roll)
     and refuses to continue if any exposure deviates from the archive polygons,
  4. downloads one detector preview per selected visit, orients it from the archive product's own
     header and keeps it only if it correlates with the published mosaic in that orientation,
  5. writes src/telescopes/roman-data.json (visits), src/telescopes/roman-components.json (footprints
     and previews) and public/roman-components/*.webp.

Run from the repository root:  python scripts/refresh-roman-components.py [--skip-previews]
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import re
import sys
import time
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / 'scripts' / '.sky-cache' / 'roman'
PUBLIC = ROOT / 'public'
PREVIEWS = PUBLIC / 'roman-components'
DATA = ROOT / 'src' / 'telescopes' / 'roman-data.json'
COMPONENTS = ROOT / 'src' / 'telescopes' / 'roman-components.json'

SEARCH = 'https://mast.stsci.edu/search/roman/api/v0.1/search'
DOWNLOAD = 'https://mast.stsci.edu/api/latest/Download/file'
HORIZONS = 'https://ssd.jpl.nasa.gov/api/horizons.api'
COLUMNS = ['fileSetName', 'detector', 'optical_element', 'exposure_start_time', 'exposure_time', 's_region',
           'program_title']
NUMBER = r'[-+]?\d+(?:\.\d+)?'

OBSERVATIONS = {
    'fornax': {'program': '1060', 'image': 'fornax-a-replay.webp', 'releaseFilters': ['F062', 'F146', 'F158', 'F213'],
               'previews': 'all'},
    'carina': {'program': '1059', 'image': 'carina.jpg',
               'releaseFilters': ['F062', 'F087', 'F106', 'F129', 'F158', 'F184', 'F213'], 'previews': 'all'},
    'lmc': {'program': '1006', 'image': 'lmc.jpg',
            'releaseFilters': ['F062', 'F087', 'F106', 'F146', 'F158', 'F184', 'F213'], 'previews': 'first-per-filter'},
}
FOOTPRINT_TOLERANCE_ARCSEC = 10.0
MIN_PREVIEW_SCORE = 0.30
MIN_PREVIEW_MARGIN = 0.15


# --------------------------------------------------------------------------- network


def fetch(url, data=None, headers=None, limit=64 * 1024 ** 2):
    request = urllib.request.Request(url, data=data, headers={'User-Agent': 'skyframe-roman-components/1.0', **(headers or {})})
    last = None
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                return response.read(limit)
        except Exception as error:  # network hiccups are retried
            last = error
            time.sleep(2 + attempt * 3)
    raise RuntimeError('download failed for {}: {!r}'.format(url, last))


def archive_rows(program):
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / ('rows-{}.json'.format(program))
    if path.exists():
        return json.loads(path.read_text())
    rows, offset = [], 0
    while True:
        body = json.dumps(dict(limit=2000, offset=offset, skip_count=True, select_cols=COLUMNS,
                               conditions=[{'program': program}, {'dataset_category': 'detector'}, {'productLevel': '2'}]))
        batch = json.loads(fetch(SEARCH, body.encode(), {'Content-Type': 'application/json'}))['results']
        rows += batch
        if len(batch) < 2000:
            break
        offset += 2000
    path.write_text(json.dumps(rows))
    return rows


# --------------------------------------------------------------------------- spherical helpers


def unit(ra, dec):
    a, d = np.radians(ra), np.radians(dec)
    return np.array([np.cos(d) * np.cos(a), np.cos(d) * np.sin(a), np.sin(d)])


def center_of(points):
    mean = sum(unit(ra, dec) for ra, dec in points)
    mean /= np.linalg.norm(mean)
    return math.degrees(math.atan2(mean[1], mean[0])) % 360, math.degrees(math.asin(mean[2]))


def tangent(center, points):
    """Gnomonic projection about `center`; axes are east and north, in degrees."""
    a0, d0 = np.radians(center)
    a, d = np.radians(np.asarray(points, float)[:, 0]), np.radians(np.asarray(points, float)[:, 1])
    k = np.sin(d0) * np.sin(d) + np.cos(d0) * np.cos(d) * np.cos(a - a0)
    x = np.cos(d) * np.sin(a - a0) / k
    y = (np.cos(d0) * np.sin(d) - np.sin(d0) * np.cos(d) * np.cos(a - a0)) / k
    return np.degrees(np.stack([x, y], axis=-1))


def untangent(center, xy):
    a0, d0 = np.radians(center)
    xy = np.radians(np.asarray(xy, float))
    x, y = xy[..., 0], xy[..., 1]
    rho = np.hypot(x, y)
    c = np.arctan(rho)
    with np.errstate(invalid='ignore', divide='ignore'):
        scale = np.where(rho == 0, 0, y * np.sin(c) * np.cos(d0) / rho)
        dec = np.arcsin(np.cos(c) * np.sin(d0) + scale)
        ra = a0 + np.arctan2(x * np.sin(c), rho * np.cos(d0) * np.cos(c) - y * np.sin(d0) * np.sin(c))
    return np.stack([np.degrees(ra) % 360, np.degrees(dec)], axis=-1)


def separation_arcsec(a, b):
    ua = np.array([unit(*p) for p in np.atleast_2d(a)])
    ub = np.array([unit(*p) for p in np.atleast_2d(b)])
    cos = np.clip((ua * ub).sum(1), -1, 1)
    return np.degrees(np.arccos(cos)) * 3600


def polygon(region):
    values = list(map(float, re.findall(NUMBER, region)))
    if not region.startswith('POLYGON ICRS') or len(values) != 8:
        raise ValueError('unexpected s_region: ' + region)
    return np.array(values).reshape(4, 2)


# --------------------------------------------------------------------------- visits and footprints


def utc(text):
    return datetime.fromisoformat(text[:26]).replace(tzinfo=timezone.utc)


def stamp(moment):
    return moment.strftime('%Y-%m-%dT%H:%M:%S.') + '{:03d}Z'.format(moment.microsecond // 1000)


def group(rows):
    """visit id -> exposure id -> detector -> row, with sanity checks on the naming scheme."""
    visits = defaultdict(lambda: defaultdict(dict))
    for row in rows:
        parts = row['fileSetName'].split('_')
        if len(parts) != 4 or not re.fullmatch(r'r\d{19}', parts[0]) or not (row['detector'] or '').startswith('WFI'):
            raise ValueError('unexpected product name ' + row['fileSetName'])
        visits[parts[0][1:20]]['_'.join(parts[:2])][row['detector']] = row
    return visits


def fit_exposure(template_centroids, polygons):
    """Pointing (ra, dec) and roll in degrees that place the template on the archive polygons."""
    names = sorted(polygons)
    corners = np.vstack([polygons[name] for name in names])
    center = center_of(corners)
    for _ in range(4):
        observed = np.array([tangent(center, polygons[name]).mean(0) for name in names])
        a_mean, b_mean = template_centroids.mean(0), observed.mean(0)
        u, _, vt = np.linalg.svd((template_centroids - a_mean).T @ (observed - b_mean))
        rotation = vt.T @ u.T
        if np.linalg.det(rotation) < 0:
            raise ValueError('footprint is mirrored')
        shift = b_mean - rotation @ a_mean
        roll = math.degrees(math.atan2(rotation[1, 0], rotation[0, 0]))
        center = tuple(untangent(center, shift))
    return center, roll


def place(template, ra, dec, roll):
    """Detector outlines (18 x 4 x [ra, dec]) for one exposure, exactly as the app reconstructs them."""
    angle = math.radians(roll)
    rotation = np.array([[math.cos(angle), -math.sin(angle)], [math.sin(angle), math.cos(angle)]])
    return np.stack([untangent((ra, dec), np.asarray(det) @ rotation.T) for det in template])


def residual_arcsec(placed, polygons, names):
    worst = 0.0
    for outline, name in zip(placed, names):
        for corner in outline:
            worst = max(worst, float(separation_arcsec(np.repeat([corner], 4, 0), polygons[name]).min()))
    return worst


def horizons_positions(times):
    result = {}
    for start in range(0, len(times), 50):
        chunk = times[start:start + 50]
        julian = [moment.timestamp() / 86400 + 2440587.5 for moment in chunk]
        params = dict(format='json', COMMAND="'-211'", CENTER="'500@399'", TLIST="'" + ' '.join('{:.10f}'.format(j) for j in julian) + "'",
                      TLIST_TYPE="'JD'", EPHEM_TYPE="'VECTORS'", OBJ_DATA="'NO'", VEC_TABLE="'2'", REF_PLANE="'FRAME'",
                      REF_SYSTEM="'ICRF'", TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_CORR="'NONE'")
        text = json.loads(fetch(HORIZONS, urllib.parse.urlencode(params).encode())).get('result', '')
        header, marker, table = text.partition('$$SOE')
        if not marker or '$$EOE' not in table or not all(token in header for token in ('Earth (399)', 'ICRF', 'KM-S', 'JDUT', '(-211)')):
            raise RuntimeError('JPL Horizons did not return the expected Roman table')
        parsed = list(csv.reader(table.partition('$$EOE')[0].strip().splitlines()))
        if len(parsed) != len(chunk):
            raise RuntimeError('JPL Horizons returned {} rows for {} times'.format(len(parsed), len(chunk)))
        for moment, jd, row in zip(chunk, julian, parsed):
            position = [round(float(value), 3) for value in row[2:5]]
            if abs(float(row[0]) - jd) * 86400 > 0.1 or not 800_000 < math.hypot(*position) < 2_400_000:
                raise RuntimeError('JPL position failed the time or distance check for ' + stamp(moment))
            result[moment] = position
    return result


# --------------------------------------------------------------------------- previews


def corner_fit(points):
    """Single-detector frame from the archive header polygon: lower-left, upper-left, upper-right, lower-right."""
    ra, dec = center_of(points)
    ll, ul, ur, lr = tangent((ra, dec), points)
    across = (lr + ur - ll - ul) / 2
    up = (ul + ur - ll - lr) / 2
    if abs(across[0] * up[1] - across[1] * up[0]) < 0.01:
        raise ValueError('degenerate detector frame')
    return dict(dimension=[1, 1], pixel=[1, 1], sky=[round(ra, 9), round(dec, 9)],
                cd=[float('{:.9g}'.format(value)) for value in (across[0], up[0], across[1], up[1])])


def header_region(key):
    path = CACHE / ('header-{}.txt'.format(key))
    if not path.exists():
        blob = fetch(DOWNLOAD + '?' + urllib.parse.urlencode({'uri': 'mast:ROMAN/product/' + key + '_cal.asdf'}),
                     headers={'Range': 'bytes=0-131071'}, limit=131072)
        path.write_text(blob.decode('latin1'), encoding='latin1')
    match = re.search(r's_region: (POLYGON ICRS\s+(?:[-\d.]+\s+){7}[-\d.]+)', path.read_text(encoding='latin1'))
    return match[1] if match else None


def preview_image(key):
    path = CACHE / ('preview-{}.png'.format(key))
    if not path.exists():
        path.write_bytes(fetch(DOWNLOAD + '?' + urllib.parse.urlencode({'uri': 'mast:ROMAN/product/' + key + '_preview.png'})))
    image = Image.open(path).convert('RGBA')
    flat = Image.new('RGB', image.size, (0, 0, 0))
    flat.paste(image, mask=image.split()[3])
    return flat


def sky_to_pixel(wcs, ra, dec):
    a0, d0 = np.radians(wcs['sky'])
    a, d = np.radians(ra), np.radians(dec)
    k = math.sin(d0) * np.sin(d) + math.cos(d0) * np.cos(d) * np.cos(a - a0)
    xi = np.degrees(np.cos(d) * np.sin(a - a0) / k)
    eta = np.degrees((math.cos(d0) * np.sin(d) - math.sin(d0) * np.cos(d) * np.cos(a - a0)) / k)
    inverse = np.linalg.inv(np.array(wcs['cd'], float).reshape(2, 2))
    return wcs['pixel'][0] + inverse[0, 0] * xi + inverse[0, 1] * eta, wcs['pixel'][1] + inverse[1, 0] * xi + inverse[1, 1] * eta


def orientation_scores(preview, mosaic, mosaic_wcs, points):
    """Correlate the preview with the published mosaic for all eight ways of laying it on the polygon."""
    center = center_of(points)
    corners = tangent(center, points)
    n = 128
    s, t = np.meshgrid((np.arange(n) + .5) / n, (np.arange(n) + .5) / n)
    small = np.asarray(preview.convert('L').resize((n, n), Image.BOX), np.float32)[::-1]

    def flatten(layer):
        layer = np.log1p(np.clip(layer, 0, None))
        layer = ndimage.gaussian_filter(layer - ndimage.gaussian_filter(layer, 10), 1.5)
        return layer - layer.mean()

    b = flatten(small)
    height, width = mosaic.shape
    scores = {}
    for rotation in range(4):
        for step in (1, -1):
            bl, br, tr, tl = (corners[(rotation + step * k) % 4] for k in range(4))
            grid = ((1 - s)[..., None] * (1 - t)[..., None] * bl + s[..., None] * (1 - t)[..., None] * br +
                    s[..., None] * t[..., None] * tr + (1 - s)[..., None] * t[..., None] * tl)
            sky = untangent(center, grid)
            px, py = sky_to_pixel(mosaic_wcs, sky[..., 0], sky[..., 1])
            col = (px - 0.5) / mosaic_wcs['dimension'][0] * width
            row = (1 - (py - 0.5) / mosaic_wcs['dimension'][1]) * height
            a = flatten(ndimage.map_coordinates(mosaic, [row, col], order=1, mode='nearest'))
            scores[(rotation, step)] = float((a * b).sum() / (math.sqrt((a * a).sum() * (b * b).sum()) + 1e-9))
    return scores


# --------------------------------------------------------------------------- main


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--skip-previews', action='store_true', help='keep the existing component previews')
    args = parser.parse_args()

    data = json.loads(DATA.read_text(encoding='utf-8'))
    grouped, titles = {}, {}
    for key, spec in OBSERVATIONS.items():
        rows = archive_rows(spec['program'])
        grouped[key] = group(rows)
        titles[key] = rows[0]['program_title']
        print('{}: program {} "{}": {} products, {} visits'.format(key, spec['program'], titles[key], len(rows), len(grouped[key])))

    # One rigid focal-plane template, taken from the first exposure of the Large Magellanic Cloud program.
    first_visit = min(grouped['lmc'])
    first_exposure = min(grouped['lmc'][first_visit])
    sample = {d: polygon(row['s_region']) for d, row in grouped['lmc'][first_visit][first_exposure].items()}
    names = sorted(sample)
    if len(names) != 18:
        raise SystemExit('expected 18 detectors in the template exposure')
    origin = center_of(np.vstack([sample[name] for name in names]))
    template_rows = np.array([tangent(origin, sample[name]) for name in names])
    template = [np.round(det, 5).tolist() for det in template_rows]
    template_array = np.array(template)
    centroids = template_array.mean(1)

    components = {'version': 1, 'detectors': names, 'template': template, 'observations': {}}
    worst_overall = 0.0
    all_visits = {}
    for key, spec in OBSERVATIONS.items():
        entries = []
        for visit_id, exposures in grouped[key].items():
            order = sorted(exposures)
            fits, filters, starts, ends = [], set(), [], []
            for exposure in order:
                rows = exposures[exposure]
                if sorted(rows) != names:
                    raise SystemExit('{} does not list all 18 detectors'.format(exposure))
                polygons = {d: polygon(row['s_region']) for d, row in rows.items()}
                (ra, dec), roll = fit_exposure(centroids, polygons)
                ra, dec, roll = round(float(ra), 5), round(float(dec), 5), round(float(roll), 4)
                worst = residual_arcsec(place(template_array, ra, dec, roll), polygons, names)
                worst_overall = max(worst_overall, worst)
                if worst > FOOTPRINT_TOLERANCE_ARCSEC:
                    raise SystemExit('{} deviates from the footprint template by {:.1f} arcsec'.format(exposure, worst))
                fits.append([ra, dec, roll])
                filters |= {row['optical_element'] for row in rows.values()}
                for row in rows.values():
                    begin = utc(row['exposure_start_time'])
                    starts.append(begin)
                    ends.append(begin + timedelta(seconds=float(row['exposure_time'])))
            if len(filters) != 1:
                raise SystemExit('visit {} mixes filters {}'.format(visit_id, sorted(filters)))
            entries.append(dict(id=visit_id, filter=filters.pop(), start=min(starts), end=max(ends), exposures=len(order),
                                ra=fits[0][0], dec=fits[0][1], fits=fits, first=order[0]))
        entries.sort(key=lambda e: (e['start'], e['id']))
        all_visits[key] = entries
        print('{}: {} visits, {} exposures'.format(key, len(entries), sum(e['exposures'] for e in entries)))
    print('worst footprint residual across all exposures: {:.2f} arcsec'.format(worst_overall))

    positions = horizons_positions(sorted({e['start'] for entries in all_visits.values() for e in entries}))

    previous = {key: {v['id']: v for v in visits} for key, visits in data['visits'].items()}
    for key, entries in all_visits.items():
        moved = [max(abs(a - b) for a, b in zip(previous[key][e['id']]['position'], positions[e['start']]))
                 for e in entries if e['id'] in previous[key]]
        if moved:
            print('{}: positions differ from the shipped ones by at most {:.1f} km'.format(key, max(moved)))

    selected = {}
    for key, spec in OBSERVATIONS.items():
        seen, picks = set(), []
        for entry in all_visits[key]:
            if spec['previews'] == 'all' or entry['filter'] not in seen:
                picks.append(entry['id'])
            seen.add(entry['filter'])
        selected[key] = set(picks)

    existing = {}
    if COMPONENTS.exists():
        existing = json.loads(COMPONENTS.read_text(encoding='utf-8')).get('observations', {})
    PREVIEWS.mkdir(parents=True, exist_ok=True)
    rejected = []
    for key, spec in OBSERVATIONS.items():
        mosaic = np.asarray(Image.open(PUBLIC / spec['image']).convert('L'), np.float32)
        mosaic_wcs = data['wcs'][key]
        visits_out = {}
        for entry in all_visits[key]:
            item = {'e': entry['fits']}
            release = spec['releaseFilters']
            if release is not None and entry['filter'] not in release:
                item['release'] = False
            if entry['id'] in selected[key]:
                if args.skip_previews:
                    old = existing.get(key, {}).get('visits', {}).get(entry['id'], {}).get('preview')
                    if old:
                        item['preview'] = old
                else:
                    preview = build_preview(entry, grouped[key], mosaic, mosaic_wcs, templates=(template_array, names))
                    if isinstance(preview, str):
                        rejected.append((key, entry['id'], preview))
                    else:
                        item['preview'] = preview
            visits_out[entry['id']] = item
        components['observations'][key] = {'program': spec['program'], 'title': titles[key],
                                           'releaseFilters': spec['releaseFilters'], 'visits': visits_out}

    COMPONENTS.write_text(json.dumps(components, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf-8')
    for key, entries in all_visits.items():
        data['visits'][key] = [dict(id=e['id'], start=stamp(e['start']), end=stamp(e['end']),
                                    filters='{}\u00d7{}'.format(e['filter'], e['exposures']),
                                    ra=round(e['ra'], 6), dec=round(e['dec'], 6), position=positions[e['start']])
                               for e in entries]
    DATA.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf-8')
    total = sum(1 for observation in components['observations'].values() for v in observation['visits'].values() if 'preview' in v)
    print('wrote {} and {}: {} component previews'.format(DATA.name, COMPONENTS.name, total))
    for key, visit, reason in rejected:
        print('  no preview for {} {}: {}'.format(key, visit, reason))


def build_preview(entry, visits, mosaic, mosaic_wcs, templates):
    template_array, names = templates
    exposure = entry['first']
    rows = visits[entry['id']][exposure]
    ra, dec, roll = entry['fits'][0]
    # The detector nearest the published frame's center shows the most of the target.
    placed = place(template_array, ra, dec, roll)
    offsets = [float(separation_arcsec([center_of(outline)], [mosaic_wcs['sky']])[0]) for outline in placed]
    detector = names[int(np.argmin(offsets))]
    row = rows[detector]
    key = row['fileSetName']
    region = header_region(key)
    if region is None:
        return 'no pixel-ordered footprint in the product header'
    points = polygon(region)
    wcs = corner_fit(points)
    image = preview_image(key)
    scores = orientation_scores(image, mosaic, mosaic_wcs, points)
    chosen = scores[(0, -1)]  # lower-left, upper-left, upper-right, lower-right: the header's order
    runner = max(value for name, value in scores.items() if name != (0, -1))
    print('  {} {} {}: score {:.2f}, best alternative {:.2f}'.format(entry['id'], detector, entry['filter'], chosen, runner))
    if chosen < MIN_PREVIEW_SCORE or chosen - runner < MIN_PREVIEW_MARGIN:
        return 'orientation not confirmed against the mosaic (score {:.2f}, alternative {:.2f})'.format(chosen, runner)
    det = wcs['cd'][0] * wcs['cd'][3] - wcs['cd'][1] * wcs['cd'][2]
    if det >= 0:
        return 'detector frame would be mirrored on the sky'
    size = 720
    image.resize((size, size), Image.LANCZOS).save(PREVIEWS / (key + '.webp'), 'WEBP', quality=78, method=6)
    return {'file': key, 'exposure': exposure, 'detector': detector, 'wcs': wcs, 'score': round(chosen, 2), 'alternative': round(runner, 2)}


if __name__ == '__main__':
    sys.exit(main())
