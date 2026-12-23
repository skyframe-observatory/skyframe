#!/usr/bin/env python3
"""Independent validation of where SkyFrame places images and the Milky Way on the sky.

Four checks, none of which reuse the app's projection code to judge itself:

1. Projection: runs the app's real skyGeometry.ts (bundled with esbuild, see sky-registration-probe.ts)
   and compares its image corners with a separate TAN (gnomonic) implementation written here.
2. Parity: the sign of the CD-matrix determinant. Normal sky images are negative; positive means mirrored.
3. Stars: queries Gaia DR3 for bright stars in each field and cross-correlates their predicted pixel
   positions with the preview image. The WCS as the app uses it is compared with mirrored and rotated
   variants, so a wrong origin, flip, or handedness shows up as another variant winning. A second
   statistic counts predicted stars that land on detected point sources. Images the stars cannot decide
   are compared with a north-up DSS or WISE cutout (CDS hips2fits) through the same four variants.
4. Milky Way: the RA/Dec to texture mapping used by the backdrop is checked against landmarks that
   are visible in the texture (galactic center, Large Magellanic Cloud, Carina, and more).

    python scripts/validate-sky-registration.py            # everything (needs network for Gaia)
    python scripts/validate-sky-registration.py --skip-stars
    python scripts/validate-sky-registration.py --only fornax,heic2608a --report
    python scripts/validate-sky-registration.py --self-test

Gaia answers are cached in scripts/.sky-cache. --report writes plan-files/SKY-REGISTRATION.md.
"""
import argparse
import concurrent.futures
import json
import math
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage, signal

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / 'scripts' / '.sky-cache'
PUBLIC = ROOT / 'public'
GAIA = 'https://gea.esac.esa.int/tap-server/tap/sync'

# --------------------------------------------------------------------------- catalog of images


def load_records():
    observations = json.loads((ROOT / 'src/telescopes/telescope-observations.json').read_text(encoding='utf-8'))
    roman = json.loads((ROOT / 'src/telescopes/roman-data.json').read_text(encoding='utf-8'))
    records = []
    roman_images = {'fornax': 'fornax-a-replay.webp', 'carina': 'carina.jpg', 'lmc': 'lmc.jpg'}
    for key, file in roman_images.items():
        records.append({
            'id': key, 'telescope': 'roman', 'name': {'fornax': 'Fornax A', 'carina': 'Carina Nebula Complex',
                                                      'lmc': 'Large Magellanic Cloud'}[key],
            'wcs': roman['wcs'][key], 'image': PUBLIC / file, 'visits': roman['visits'].get(key, []),
        })
    for item in observations:
        records.append({
            'id': item['id'], 'telescope': item['telescope'], 'name': item['name'], 'wcs': item['wcs'],
            'image': PUBLIC / 'telescopes' / (item['id'] + '.webp'), 'visits': [],
        })
    return records


# --------------------------------------------------------------------------- independent TAN math


def tan_to_sky(wcs, px, py):
    """FITS pixel coordinates (1-based, bottom-left origin) to (ra, dec) degrees."""
    a0, d0 = np.radians(wcs['sky'])
    dx = np.asarray(px, float) - wcs['pixel'][0]
    dy = np.asarray(py, float) - wcs['pixel'][1]
    cd = wcs['cd']
    xi = np.radians(cd[0] * dx + cd[1] * dy)
    eta = np.radians(cd[2] * dx + cd[3] * dy)
    denom = math.cos(d0) - eta * math.sin(d0)
    ra = a0 + np.arctan2(xi, denom)
    dec = np.arctan2((math.sin(d0) + eta * math.cos(d0)) * np.cos(ra - a0), denom)
    return np.degrees(ra) % 360.0, np.degrees(dec)


def sky_to_tan(wcs, ra, dec):
    """(ra, dec) degrees to FITS pixel coordinates. Returns (px, py, in_front)."""
    a0, d0 = np.radians(wcs['sky'])
    a = np.radians(np.asarray(ra, float))
    d = np.radians(np.asarray(dec, float))
    cosc = math.sin(d0) * np.sin(d) + math.cos(d0) * np.cos(d) * np.cos(a - a0)
    xi = np.degrees(np.cos(d) * np.sin(a - a0) / cosc)
    eta = np.degrees((math.cos(d0) * np.sin(d) - math.sin(d0) * np.cos(d) * np.cos(a - a0)) / cosc)
    cd = np.array(wcs['cd'], float).reshape(2, 2)
    inverse = np.linalg.inv(cd)
    dx = inverse[0, 0] * xi + inverse[0, 1] * eta
    dy = inverse[1, 0] * xi + inverse[1, 1] * eta
    return wcs['pixel'][0] + dx, wcs['pixel'][1] + dy, cosc > 0


def separation_arcsec(ra1, dec1, ra2, dec2):
    a1, d1, a2, d2 = (np.radians(np.asarray(v, float)) for v in (ra1, dec1, ra2, dec2))
    h = np.sin((d2 - d1) / 2) ** 2 + np.cos(d1) * np.cos(d2) * np.sin((a2 - a1) / 2) ** 2
    return np.degrees(2 * np.arcsin(np.sqrt(h))) * 3600


def corners_independent(wcs):
    w, h = wcs['dimension']
    # Corners of the displayed picture: bottom-left, bottom-right, top-right, top-left (pixel edges).
    px = np.array([0.5, w + 0.5, w + 0.5, 0.5])
    py = np.array([0.5, 0.5, h + 0.5, h + 0.5])
    ra, dec = tan_to_sky(wcs, px, py)
    return list(zip(ra.tolist(), dec.tolist()))


# --------------------------------------------------------------------------- 1 and 2: projection and parity


def run_probe(records):
    with tempfile.TemporaryDirectory() as folder:
        folder = Path(folder)
        source = folder / 'input.json'
        bundle = folder / 'probe.mjs'
        source.write_text(json.dumps([{'id': r['id'], 'wcs': r['wcs']} for r in records]))
        command = ['npx', '--no-install', 'esbuild', str(ROOT / 'scripts/sky-registration-probe.ts'), '--bundle',
                   '--platform=node', '--format=esm', '--log-level=error', '--outfile=' + str(bundle)]
        subprocess.run(command, cwd=ROOT, check=True, shell=sys.platform == 'win32')
        result = subprocess.run(['node', str(bundle), str(source)], cwd=ROOT, check=True, capture_output=True, text=True)
        return {row['id']: row for row in json.loads(result.stdout)}


def check_projection(records):
    app = run_probe(records)
    rows = []
    for record in records:
        wcs = record['wcs']
        theirs = app[record['id']]
        mine = corners_independent(wcs)
        worst = max(separation_arcsec(a[0], a[1], b[0], b[1]) for a, b in zip(theirs['corners'], mine))
        det = wcs['cd'][0] * wcs['cd'][3] - wcs['cd'][1] * wcs['cd'][2]
        ras = [c[0] for c in mine]
        flags = []
        if max(ras) - min(ras) > 180:
            flags.append('RA wrap')
        if max(abs(c[1]) for c in mine) > 80:
            flags.append('near pole')
        w, h = wcs['dimension']
        scale = math.sqrt(abs(det)) * 3600
        rows.append({
            'id': record['id'], 'worst_arcsec': float(worst), 'parity': 'normal' if det < 0 else 'MIRRORED',
            'field_arcmin': [w * scale / 60, h * scale / 60], 'flags': flags,
            'app_field_arcmin': theirs['fieldArcmin'], 'mine': mine,
            'rotation_deg': math.degrees(math.atan2(-wcs['cd'][1], -wcs['cd'][0])),
        })
    return rows


# --------------------------------------------------------------------------- 3: stars


def gaia_stars(record, radius_deg, limit):
    CACHE.mkdir(parents=True, exist_ok=True)
    ra, dec = record['wcs']['sky']
    tag = '{}_{:.3f}_{}'.format(record['id'], radius_deg, limit)
    cached = CACHE / (tag + '.json')
    if cached.exists():
        return json.loads(cached.read_text())
    mag = 17.5 if radius_deg < 0.15 else 15.5
    query = ("SELECT TOP {n} ra, dec, phot_g_mean_mag FROM gaiadr3.gaia_source WHERE 1=CONTAINS(POINT('ICRS',ra,dec),"
             "CIRCLE('ICRS',{ra},{dec},{r})) AND phot_g_mean_mag < {m} ORDER BY phot_g_mean_mag").format(
        n=limit, ra=ra, dec=dec, r=radius_deg, m=mag)
    data = urllib.parse.urlencode({'REQUEST': 'doQuery', 'LANG': 'ADQL', 'FORMAT': 'json', 'QUERY': query}).encode()
    last = None
    for attempt in range(3):
        try:
            request = urllib.request.Request(GAIA, data=data, headers={'User-Agent': 'skyframe-validate/1.0'})
            with urllib.request.urlopen(request, timeout=120) as response:
                rows = json.loads(response.read())['data']
            cached.write_text(json.dumps(rows))
            return rows
        except Exception as error:  # network hiccups are retried
            last = error
            time.sleep(2 + attempt * 3)
    if radius_deg > 0.3:
        # Dense or very large fields can time out. Fall back to fewer, brighter stars from a smaller circle.
        light = ("SELECT TOP 800 ra, dec, phot_g_mean_mag FROM gaiadr3.gaia_source WHERE 1=CONTAINS(POINT('ICRS',ra,dec),"
                 "CIRCLE('ICRS',{ra},{dec},{r})) AND phot_g_mean_mag < 13.5 ORDER BY phot_g_mean_mag").format(
            ra=ra, dec=dec, r=min(radius_deg, 0.8))
        for attempt in range(3):
            try:
                data = urllib.parse.urlencode({'REQUEST': 'doQuery', 'LANG': 'ADQL', 'FORMAT': 'json', 'QUERY': light}).encode()
                request = urllib.request.Request(GAIA, data=data, headers={'User-Agent': 'skyframe-validate/1.0'})
                with urllib.request.urlopen(request, timeout=180) as response:
                    rows = json.loads(response.read())['data']
                cached.write_text(json.dumps(rows))
                return rows
            except Exception as error:
                last = error
                time.sleep(3 + attempt * 5)
    raise RuntimeError('Gaia query failed for {}: {!r}'.format(record['id'], last))


def load_luminance(path, longest=2600):
    image = Image.open(path).convert('L')
    scale = longest / max(image.size)
    if scale < 1:
        image = image.resize((round(image.width * scale), round(image.height * scale)), Image.BOX)
    return np.asarray(image, dtype=np.float32)


VARIANTS = {
    'as shown': (False, False),
    'mirror x': (True, False),
    'mirror y': (False, True),
    'rotate 180': (True, True),
}


def star_map(shape, u, v, weight, flip):
    height, width = shape
    if flip[0]:
        u = 1 - u
    if flip[1]:
        v = 1 - v
    col = np.rint(u * width - 0.5).astype(int)
    row = np.rint((1 - v) * height - 0.5).astype(int)
    keep = (col >= 0) & (col < width) & (row >= 0) & (row < height)
    layer = np.zeros(shape, np.float32)
    np.add.at(layer, (row[keep], col[keep]), weight[keep])
    return ndimage.gaussian_filter(layer, 2.0), int(keep.sum())


def correlate(highpass, layer):
    height, width = highpass.shape
    reach = int(max(30, 0.04 * max(height, width)))
    full = signal.fftconvolve(highpass, layer[::-1, ::-1], mode='same')
    cy, cx = height // 2, width // 2
    window = full[cy - reach:cy + reach + 1, cx - reach:cx + reach + 1]
    peak = np.unravel_index(np.argmax(window), window.shape)
    median = np.median(window)
    spread = 1.4826 * np.median(np.abs(window - median)) or 1e-9
    return float((window[peak] - median) / spread), int(peak[1] - reach), int(peak[0] - reach)


SURVEY = 'http://alasky.cds.unistra.fr/hips-image-services/hips2fits'


def survey_once(record, projection, hips):
    """Third opinion for extended objects: correlate the picture with a north-up DSS cutout through the WCS."""
    wcs = record['wcs']
    center = wcs['sky']
    radius = max(float(separation_arcsec(center[0], center[1], c[0], c[1])) for c in projection['mine']) / 3600
    fov = min(max(radius * 2.4, 0.01), 4.0)
    size = 600
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / 'survey_{}_{}.jpg'.format(record['id'], hips.replace('/', '-'))
    if not path.exists():
        query = urllib.parse.urlencode({'hips': hips, 'width': size, 'height': size, 'fov': fov, 'projection': 'TAN',
                                        'coordsys': 'icrs', 'ra': center[0], 'dec': center[1], 'format': 'jpg'})
        last = None
        for attempt in range(3):
            try:
                request = urllib.request.Request(SURVEY + '?' + query, headers={'User-Agent': 'skyframe-validate/1.0'})
                path.write_bytes(urllib.request.urlopen(request, timeout=120).read())
                break
            except Exception as error:
                last = error
                time.sleep(2 + attempt * 3)
        else:
            raise RuntimeError('survey cutout failed for {}: {!r}'.format(record['id'], last))
    survey = ndimage.gaussian_filter(np.asarray(Image.open(path).convert('L'), np.float32), 4)
    width, height = wcs['dimension']
    picture = Image.open(record['image']).convert('L')
    picture = np.asarray(picture.resize((300, max(1, int(300 * picture.height / picture.width)))), np.float32)
    picture = ndimage.gaussian_filter(picture, 2)
    rows, cols = picture.shape
    a0, d0 = np.radians(center)
    result = {}
    for name, flip in VARIANTS.items():
        grid_u, grid_v = np.meshgrid((np.arange(cols) + 0.5) / cols, 1 - (np.arange(rows) + 0.5) / rows)
        us = 1 - grid_u if flip[0] else grid_u
        vs = 1 - grid_v if flip[1] else grid_v
        ra, dec = tan_to_sky(wcs, us * width + 0.5, vs * height + 0.5)
        a, d = np.radians(ra), np.radians(dec)
        cosc = np.sin(d0) * np.sin(d) + np.cos(d0) * np.cos(d) * np.cos(a - a0)
        xi = np.degrees(np.cos(d) * np.sin(a - a0) / cosc)
        eta = np.degrees((np.cos(d0) * np.sin(d) - np.sin(d0) * np.cos(d) * np.cos(a - a0)) / cosc)
        sampled = ndimage.map_coordinates(survey, [size / 2 - eta / fov * size, size / 2 - xi / fov * size],
                                          order=1, mode='constant', cval=np.nan)
        ok = np.isfinite(sampled)
        best = -1.0
        if ok.sum() > 200:
            for dy in range(-12, 13, 4):
                for dx in range(-12, 13, 4):
                    shifted = np.roll(np.roll(picture, dy, 0), dx, 1)
                    best = max(best, float(np.corrcoef(shifted[ok], sampled[ok])[0, 1]))
        result[name] = best
    shown = result['as shown']
    other_name, other = max(((k, s) for k, s in result.items() if k != 'as shown'), key=lambda i: i[1])
    if shown >= 0.4 and shown >= other + 0.1:
        verdict = 'VALIDATED (survey)'
    elif other >= 0.4 and other >= shown + 0.1:
        verdict = 'REVIEW: survey prefers ' + other_name
    else:
        verdict = 'INCONCLUSIVE'
    return {'verdict': verdict, 'scores': result, 'margin': shown - other, 'hips': hips}


def check_survey(record, projection):
    """Match the survey to the instrument: Webb sees dust-penetrating infrared that optical plates do not show,
    so WISE goes first for Webb and DSS first for everything else. The first decisive comparison wins and the
    other survey is the fallback."""
    order = ['CDS/P/allWISE/color', 'CDS/P/DSS2/color']
    if record['telescope'] != 'webb':
        order.reverse()
    first = survey_once(record, projection, order[0])
    if first['verdict'] != 'INCONCLUSIVE':
        return first
    return survey_once(record, projection, order[1])


def point_source_mask(image):
    """Boolean map of compact bright peaks (stars) after a difference-of-Gaussians band-pass."""
    band = ndimage.gaussian_filter(image, 1.2) - ndimage.gaussian_filter(image, 4.0)
    sigma = 1.4826 * np.median(np.abs(band - np.median(band))) or 1e-9
    peak = (band == ndimage.maximum_filter(band, size=7)) & (band > np.median(band) + 6 * sigma)
    return ndimage.binary_dilation(peak, iterations=4)


def hit_score(mask, u, v, flip, shift):
    """Binomial z of how many predicted star positions fall on a detected point source."""
    height, width = mask.shape
    u = 1 - u if flip[0] else u
    v = 1 - v if flip[1] else v
    col = np.rint(u * width - 0.5).astype(int) + int(shift[0])
    row = np.rint((1 - v) * height - 0.5).astype(int) + int(shift[1])
    keep = (col >= 0) & (col < width) & (row >= 0) & (row < height)
    n = int(keep.sum())
    if n < 8:
        return 0.0
    hits = int(mask[row[keep], col[keep]].sum())
    p = float(mask.mean())
    sd = math.sqrt(n * p * (1 - p)) or 1e-9
    return float((hits - n * p) / sd)


def aperture_mask(path):
    """Boolean map of compact peaks at 1200 px, for sparse fields where a handful of Gaia stars must land on stars."""
    image = load_luminance(path, 1200)
    band = ndimage.gaussian_filter(image, 1.0) - ndimage.gaussian_filter(image, 5.0)
    sigma = 1.4826 * np.median(np.abs(band - np.median(band))) or 1e-9
    peak = (band == ndimage.maximum_filter(band, size=9)) & (band > 5 * sigma)
    return ndimage.binary_dilation(peak, iterations=3)


APERTURE_SHIFTS = [(dx, dy) for dy in range(-6, 7, 2) for dx in range(-6, 7, 2)]


def best_aperture_hits(mask, u, v, flip):
    """Most predicted stars that land on a detected peak, allowing a small registration shift (+-6 px of 1200)."""
    height, width = mask.shape
    a = 1 - u if flip[0] else u
    b = 1 - v if flip[1] else v
    col0 = np.rint(a * width - 0.5).astype(int)
    row0 = np.rint((1 - b) * height - 0.5).astype(int)
    best = 0
    for dx, dy in APERTURE_SHIFTS:
        col, row = col0 + dx, row0 + dy
        keep = (col >= 0) & (col < width) & (row >= 0) & (row < height)
        best = max(best, int(mask[row[keep], col[keep]].sum()))
    return best


def aperture_check(record, u, v, mag):
    """Point-source test for fields with only a few Gaia stars (3 to 9 inside the frame).

    For each orientation, count the brightest Gaia stars that land on a detected point source, with the same
    small shift search for every orientation. Significance is the fraction of equally many random positions
    that do at least as well after the same shift search, so a lucky nebula texture is not mistaken for stars.
    """
    mask = aperture_mask(record['image'])
    order = np.argsort(mag)[:300]
    u, v = u[order], v[order]
    rng = np.random.default_rng(7)
    trials = [best_aperture_hits(mask, rng.uniform(0.02, 0.98, len(u)), rng.uniform(0.02, 0.98, len(u)), (False, False))
              for _ in range(200)]
    scores = {}
    for name, flip in VARIANTS.items():
        hits = best_aperture_hits(mask, u, v, flip)
        scores[name] = {'hits': hits, 'p': (1 + sum(t >= hits for t in trials)) / (1 + len(trials))}
    shown = scores['as shown']
    others = {k: s for k, s in scores.items() if k != 'as shown'}
    best_name, best = min(others.items(), key=lambda item: item[1]['p'])
    if shown['hits'] >= 3 and shown['p'] <= 0.01 and all(s['p'] > 0.05 for s in others.values()):
        verdict = 'VALIDATED (point sources)'
    elif best['hits'] >= 3 and best['p'] <= 0.01 and shown['p'] > 0.05:
        verdict = 'REVIEW: point sources prefer ' + best_name
    else:
        verdict = 'INCONCLUSIVE'
    return {'verdict': verdict, 'stars': len(u), 'scores': scores}


def check_stars(record, projection):
    wcs = record['wcs']
    if not record['image'].exists():
        return {'verdict': 'MISSING IMAGE'}
    mine = projection['mine']
    center_ra, center_dec = wcs['sky']
    radius = max(float(separation_arcsec(center_ra, center_dec, c[0], c[1])) for c in mine) / 3600
    radius = min(max(radius * 1.02, 0.01), 1.2)
    stars = gaia_stars(record, radius, 2500)
    ra, dec, mag = (np.array([s[i] for s in stars], float).reshape(-1) for i in range(3)) if stars else ([], [], [])
    px, py, front = sky_to_tan(wcs, ra, dec) if stars else ([], [], [])
    width, height = wcs['dimension']
    u = (np.asarray(px, float) - 0.5) / width
    v = (np.asarray(py, float) - 0.5) / height
    inside = np.asarray(front, bool) & (u >= 0) & (u <= 1) & (v >= 0) & (v <= 1)
    if len(stars) < 10 or inside.sum() < 10:
        count = int(inside.sum())
        why = 'only {} Gaia stars'.format(len(stars)) if len(stars) < 10 else \
            'only {} Gaia stars inside the frame'.format(count)
        result = {'verdict': 'INCONCLUSIVE', 'why': why, 'stars': count if len(stars) >= 10 else len(stars)}
        if count >= 3:
            sparse = aperture_check(record, u[inside], v[inside], np.asarray(mag, float)[inside])
            result['aperture'] = sparse
            if sparse['verdict'] != 'INCONCLUSIVE':
                result['verdict'] = sparse['verdict']
                result['why'] = '{} Gaia stars, {} of them on point sources'.format(
                    count, sparse['scores']['as shown']['hits'])
        return result
    image = load_luminance(record['image'])
    aspect_error = abs((image.shape[1] / image.shape[0]) / (width / height) - 1)
    weight = np.power(10.0, -0.2 * (mag - mag.min())).astype(np.float32)
    background = ndimage.gaussian_filter(image, 8)
    highpass = image - background
    highpass = np.clip(highpass, None, np.percentile(highpass, 99.8))
    scores = {}
    peaks = point_source_mask(image)
    order = np.argsort(mag[inside])[:400]
    for name, flip in VARIANTS.items():
        layer, used = star_map(image.shape, u[inside], v[inside], weight[inside], flip)
        z, dx, dy = correlate(highpass, layer)
        scores[name] = {'z': z, 'dx': dx, 'dy': dy, 'stars': used,
                        'hits': hit_score(peaks, u[inside][order], v[inside][order], flip, (dx, dy))}
    pixel_scale = math.sqrt(abs(wcs['cd'][0] * wcs['cd'][3] - wcs['cd'][1] * wcs['cd'][2])) * 3600 * width / image.shape[1]
    shown = scores['as shown']
    others = {k: s for k, s in scores.items() if k != 'as shown'}
    best_other_name, best_other = max(others.items(), key=lambda item: item[1]['z'])
    # Two independent statistics: the smooth cross-correlation (good for dense fields) and the count of
    # Gaia stars that land on a detected point source (not fooled by galaxies or diffraction spikes).
    best_hits_name, best_hits = max(((k, s) for k, s in scores.items() if k != 'as shown'), key=lambda i: i[1]['hits'])
    shown_wins = {'corr': shown['z'] >= 6 and shown['z'] >= 1.3 * best_other['z'],
                  'hits': shown['hits'] >= 4 and shown['hits'] >= 1.3 * best_hits['hits']}
    other_wins = {'corr': best_other['z'] >= 6 and best_other['z'] >= 1.3 * shown['z'],
                  'hits': best_hits['hits'] >= 4 and best_hits['hits'] >= 1.3 * shown['hits']}
    if shown_wins['corr'] or shown_wins['hits']:
        verdict = 'VALIDATED'
    elif other_wins['corr'] and other_wins['hits'] and best_other_name == best_hits_name:
        verdict = 'FAIL: looks like ' + best_other_name
    else:
        verdict = 'INCONCLUSIVE'
    aperture = None
    if verdict == 'INCONCLUSIVE':
        aperture = aperture_check(record, u[inside], v[inside], mag[inside])
        # Textured nebulae and galaxies put compact peaks everywhere, so a dense field may only be confirmed here,
        # never contradicted. A "REVIEW" from this test would be noise.
        if aperture['verdict'].startswith('VALIDATED'):
            verdict = aperture['verdict']
    return {
        'aperture': aperture,
        'verdict': verdict, 'stars': int(inside.sum()), 'scores': scores, 'aspect_error': float(aspect_error),
        'offset_arcsec': float(math.hypot(shown['dx'], shown['dy']) * pixel_scale),
        'offset_px': [shown['dx'], shown['dy']], 'pixel_scale': float(pixel_scale),
    }


# --------------------------------------------------------------------------- 4: Milky Way texture

LANDMARKS = [
    # name, ra, dec, kind. Bright stars are single sharp pixels in the texture, so they test position to a
    # few pixels (0.1 degree per pixel). Extended objects use a heavy blur and a wider window.
    ('Sirius', 101.2875, -16.7161, 'star'),
    ('Canopus', 95.9879, -52.6957, 'star'),
    ('Arcturus', 213.9153, 19.1824, 'star'),
    ('Vega', 279.2347, 38.7837, 'star'),
    ('Betelgeuse', 88.7929, 7.4071, 'star'),
    ('Rigel', 78.6345, -8.2016, 'star'),
    ('Antares', 247.3519, -26.4320, 'star'),
    ('Alpha Centauri', 219.9021, -60.8340, 'star'),
    ('Deneb', 310.3580, 45.2803, 'star'),
    ('Pleiades (Alcyone)', 56.8711, 24.1051, 'star'),
    ('Large Magellanic Cloud', 80.894, -69.756, 'extended'),
    ('Small Magellanic Cloud', 13.187, -72.829, 'extended'),
]


def texture_position(ra, dec, width, height):
    """The mapping used by the MilkyWay shader in SpaceView.tsx: u = 0.5 - ra/2pi, v = 0.5 + dec/pi."""
    u = (0.5 - ra / 360.0) % 1.0
    v = 0.5 + dec / 180.0
    return u * width, (1 - v) * height


def galactic_to_equatorial(l, b):
    """IAU 1958 / J2000 galactic to equatorial, degrees. Pole at RA 192.85948, Dec +27.12825."""
    pole_ra, pole_dec, node = np.radians(192.85948), np.radians(27.12825), np.radians(122.93192)
    l, b = np.radians(np.asarray(l, float)), np.radians(np.asarray(b, float))
    sin_dec = math.sin(pole_dec) * np.sin(b) + math.cos(pole_dec) * np.cos(b) * np.cos(node - l)
    y = np.cos(b) * np.sin(node - l)
    x = math.cos(pole_dec) * np.sin(b) - math.sin(pole_dec) * np.cos(b) * np.cos(node - l)
    return np.degrees(pole_ra + np.arctan2(y, x)) % 360.0, np.degrees(np.arcsin(sin_dec))


def check_galactic_plane():
    """The Milky Way band and its bulge: sample the texture along galactic latitude 0 and off the plane."""
    ra0, dec0 = galactic_to_equatorial(0, 0)
    assert abs(ra0 - 266.405) < 0.01 and abs(dec0 + 28.936) < 0.01, (ra0, dec0)
    texture = ndimage.gaussian_filter(np.asarray(Image.open(PUBLIC / 'milky-way-4k.webp').convert('L'), dtype=np.float32), 4,
                                      mode=('nearest', 'wrap'))
    height, width = texture.shape

    def along(b, mirror=False):
        longitudes = np.arange(0, 360, 1.0)
        ra, dec = galactic_to_equatorial(longitudes, np.full_like(longitudes, b))
        u = (0.5 - ra / 360.0) % 1.0
        if mirror:
            u = 1 - u
        v = 0.5 + dec / 180.0
        return ndimage.map_coordinates(texture, [np.clip((1 - v) * height - 0.5, 0, height - 1), u * width - 0.5],
                                       order=1, mode='wrap')

    plane = along(0)
    off = (along(10) + along(-10)) / 2
    mirror_plane = along(0, True)
    mirror_off = (along(10, True) + along(-10, True)) / 2
    smooth = ndimage.uniform_filter1d(plane, 21, mode='wrap')
    peak = int(np.argmax(smooth))
    peak = peak - 360 if peak > 180 else peak
    latitudes = np.arange(-8, 8.01, 0.5)
    best_latitude = float(latitudes[int(np.argmax([along(b).mean() for b in latitudes]))])
    bulge = np.roll(smooth, 40)[:81]
    bulge_peak = int(np.argmax(bulge)) - 40
    return {
        'best_latitude': best_latitude, 'bulge_peak_longitude': bulge_peak,
        'plane_over_off': float(plane.mean() / off.mean()),
        'mirrored_plane_over_off': float(mirror_plane.mean() / mirror_off.mean()),
        'brightest_longitude': peak,
        'center_over_anticenter': float(smooth[0] / smooth[180]),
    }


def check_milky_way():
    texture = np.asarray(Image.open(PUBLIC / 'milky-way-4k.webp').convert('L'), dtype=np.float32)
    height, width = texture.shape
    sharp = ndimage.gaussian_filter(texture, 1.5, mode=('nearest', 'wrap'))
    soft = ndimage.gaussian_filter(texture, 25, mode=('nearest', 'wrap'))
    background = ndimage.gaussian_filter(texture, 80, mode=('nearest', 'wrap'))
    rows = []
    for name, ra, dec, kind in LANDMARKS:
        x, y = texture_position(ra, dec, width, height)
        layer, reach = (sharp, 12) if kind == 'star' else (soft, 60)
        x0, y0 = int(round(x)), int(round(y))
        xs = [(x0 + i) % width for i in range(-reach, reach + 1)]
        ys = list(range(max(0, y0 - reach), min(height, y0 + reach + 1)))
        patch = layer[np.ix_(ys, xs)]
        peak = np.unravel_index(np.argmax(patch), patch.shape)
        found = (xs[peak[1]], ys[peak[0]])
        miss = math.hypot(((found[0] - x + width / 2) % width) - width / 2, found[1] - y)

        def prominence(column, row):
            return float(layer[min(height - 1, row), column % width] / max(background[min(height - 1, row), column % width], 1e-6))
        rows.append({
            'name': name, 'kind': kind, 'x': x, 'y': y, 'miss_px': miss, 'degrees': miss * 360.0 / width,
            'contrast': prominence(found[0], found[1]),
            # Same measurement if the texture were mirrored left to right.
            'mirror_contrast': prominence(int(round(width - x)), y0),
        })
    return rows


# --------------------------------------------------------------------------- reporting


def visit_footprints(records, projection):
    rows = []
    by_id = {p['id']: p for p in projection}
    for record in records:
        if not record['visits']:
            continue
        info = by_id[record['id']]
        wcs = record['wcs']
        outside = []
        for visit in record['visits']:
            px, py, front = sky_to_tan(wcs, visit['ra'], visit['dec'])
            u = (px - 0.5) / wcs['dimension'][0]
            v = (py - 0.5) / wcs['dimension'][1]
            if not (front and 0 <= u <= 1 and 0 <= v <= 1):
                outside.append(visit['id'])
        rows.append({'id': record['id'], 'visits': len(record['visits']), 'outside': outside})
    return rows


def automatic_verdict(item):
    survey = item.get('survey')
    if item['verdict'].startswith(('VALIDATED', 'FAIL')) or not survey or survey['verdict'] in ('INCONCLUSIVE', 'ERROR'):
        return item['verdict']
    return survey['verdict']


def final_verdict(item):
    """The automatic verdict, or a recorded manual review when the tests could not decide."""
    automatic = automatic_verdict(item)
    manual = item.get('manual')
    if manual and not automatic.startswith(('VALIDATED', 'FAIL')) and manual['verdict'].startswith(('VALIDATED', 'ACCEPTED')):
        return manual['verdict']
    return automatic


def load_manual_reviews():
    """Reviews done by eye for images the automatic tests cannot decide (see scripts/sky-registration-manual.json)."""
    path = ROOT / 'scripts' / 'sky-registration-manual.json'
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else {}


def render_report(projection, stars, sky, plane, visits, started):
    lines = ['# Sky registration validation', '',
             'Generated by `scripts/validate-sky-registration.py` on {} UTC. Rerun it after adding or changing any '
             'image WCS. It does not reuse the app projection to judge itself.'.format(started), '']
    worst = max(p['worst_arcsec'] for p in projection)
    mirrored = [p['id'] for p in projection if p['parity'] != 'normal']
    lines += ['## Summary', '',
              '- {} images. App versus independent TAN corners differ by at most {:.4f} arcsec.'.format(len(projection), worst),
              '- Mirrored WCS (positive CD determinant): {}.'.format(', '.join(mirrored) or 'none'),
              '- RA-wrap fields: {}. Near-pole fields: {}.'.format(
                  ', '.join(p['id'] for p in projection if 'RA wrap' in p['flags']) or 'none',
                  ', '.join(p['id'] for p in projection if 'near pole' in p['flags']) or 'none')]
    if stars:
        counts = {}
        for item in stars.values():
            key = final_verdict(item).split(':')[0]
            counts[key] = counts.get(key, 0) + 1
        lines.append('- Orientation (Gaia stars, then a DSS or WISE sky-survey cutout for extended objects): ' + ', '.join(
            '{} {}'.format(v, k.lower()) for k, v in sorted(counts.items())) + '.')
        review = [(i, final_verdict(item)) for i, item in stars.items()
                  if final_verdict(item).startswith(('FAIL', 'REVIEW'))]
        lines.append('- Needs a manual look: ' + ('; '.join('{} ({})'.format(i, v) for i, v in review) or 'none') + '.')
    lines += ['', '## Milky Way backdrop landmarks', '',
              'The backdrop maps RA/Dec to the texture with `u = 0.5 - RA/360`, `v = 0.5 + Dec/180`. "Miss" is the '
              'distance from the predicted pixel to the brightest blurred pixel within 36 px.', '',
              '| Landmark | Miss (px) | Miss (deg) | Brightness vs surroundings | If mirrored |', '| --- | ---: | ---: | ---: | ---: |']
    for row in sky:
        lines.append('| {} | {:.0f} | {:.1f} | {:.2f}x | {:.2f}x |'.format(
            row['name'], row['miss_px'], row['degrees'], row['contrast'], row['mirror_contrast']))
    if stars:
        lines += ['', '## Per-image star check (Gaia DR3)', '',
                  'z is the cross-correlation peak against Gaia positions. A validated image has the as-shown orientation '
                  'clearly ahead of every mirrored or rotated variant. Offset is how far the picture sits from the WCS. '
                  'The survey column is the correlation with a north-up DSS (optical) or WISE (infrared, used first for Webb) cutout, as shown versus the best other '
                  'orientation, and is only run when the stars could not decide.', '',
                  '| Image | Telescope | Verdict | Stars | z as shown | Best other z | Offset | Survey r (shown / other) |',
                  '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |']
        for row in projection:
            item = stars.get(row['id'])
            if not item:
                continue
            survey = item.get('survey', {}).get('scores')
            survey_text = ''
            if survey:
                survey_text = '{:.2f} / {:.2f}'.format(survey['as shown'], max(x for k, x in survey.items() if k != 'as shown'))
            if 'scores' in item:
                others = max(s['z'] for k, s in item['scores'].items() if k != 'as shown')
                lines.append('| {} | {} | {} | {} | {:.1f} | {:.1f} | {:.1f}" | {} |'.format(
                    row['id'], row['telescope'], final_verdict(item), item['stars'],
                    item['scores']['as shown']['z'], others, item['offset_arcsec'], survey_text))
            else:
                lines.append('| {} | {} | {} {} | {} | | | | {} |'.format(
                    row['id'], row['telescope'], final_verdict(item), item.get('why', ''), item.get('stars', ''), survey_text))
    reviewed = [(i, item['manual']) for i, item in stars.items() if item.get('manual')]
    if reviewed:
        lines += ['', '## Manual review', '',
                  'Images the star and survey tests could not settle, looked at by eye. A review only stands in for an '
                  'automatic result when that result is inconclusive. Source: `scripts/sky-registration-manual.json`.', '']
        for identifier, manual in reviewed:
            lines.append('- **{}**: {}. {}'.format(identifier, manual['verdict'], manual['note']))
    if visits:
        lines += ['', '## Roman visit pointings inside each mosaic', '']
        for row in visits:
            lines.append('- {}: {} of {} pointings inside the frame{}'.format(
                row['id'], row['visits'] - len(row['outside']), row['visits'],
                '. Outside: ' + ', '.join(row['outside']) if row['outside'] else ''))
    return '\n'.join(lines) + '\n'


def synthetic_records():
    """Fields that cross RA 0/360 or sit near a pole. No catalog image currently does either."""
    return [
        {
            'id': 'synthetic-ra-wrap', 'telescope': 'synthetic', 'name': 'RA 0/360 wrap',
            'wcs': {'dimension': [400, 400], 'pixel': [200.5, 200.5], 'sky': [0.05, 0.0],
                    'cd': [-0.005, 0.0, 0.0, 0.005]},
        },
        {
            'id': 'synthetic-north-pole', 'telescope': 'synthetic', 'name': 'Near north pole',
            'wcs': {'dimension': [400, 400], 'pixel': [200.5, 200.5], 'sky': [12.0, 85.0],
                    'cd': [-0.01, 0.0, 0.0, 0.01]},
        },
        {
            'id': 'synthetic-south-pole', 'telescope': 'synthetic', 'name': 'Near south pole',
            'wcs': {'dimension': [400, 400], 'pixel': [200.5, 200.5], 'sky': [200.0, -85.0],
                    'cd': [-0.01, 0.0, 0.0, 0.01]},
        },
    ]


def run_self_test():
    records = synthetic_records()
    print('synthetic RA-wrap and pole checks ({} fields)'.format(len(records)))
    rows = check_projection(records)
    failed = False
    for row in rows:
        wrap = 'RA wrap' in row['flags']
        pole = 'near pole' in row['flags']
        expect_wrap = row['id'] == 'synthetic-ra-wrap'
        expect_pole = row['id'] != 'synthetic-ra-wrap'
        # A field near a pole can also span more than 180 degrees of RA.
        ok = row['worst_arcsec'] < 0.05 and pole == expect_pole and (wrap if expect_wrap else True)
        failed = failed or not ok
        print('  {} {:24s} corners differ {:9.4f}"  flags {}'.format(
            'ok ' if ok else 'BAD', row['id'], row['worst_arcsec'], ' '.join(row['flags']) or 'none'))
        # Round-trip a sky position through the independent TAN pair, including RA 0.
        wcs = next(item['wcs'] for item in records if item['id'] == row['id'])
        ra, dec = wcs['sky']
        px, py, in_front = sky_to_tan(wcs, ra, dec)
        back_ra, back_dec = tan_to_sky(wcs, px, py)
        miss = float(separation_arcsec(ra, dec, back_ra, back_dec))
        if not in_front or miss > 0.001:
            failed = True
            print('  BAD {:24s} TAN round-trip {:.6f}"'.format(row['id'], miss))
    if failed:
        raise SystemExit('synthetic registration checks failed')
    print('synthetic registration checks passed')
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--only', help='comma-separated image ids')
    parser.add_argument('--skip-stars', action='store_true')
    parser.add_argument('--self-test', action='store_true', help='check synthetic RA 0/360 and pole fields')
    parser.add_argument('--report', action='store_true', help='write plan-files/SKY-REGISTRATION.md')
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return

    records = load_records()
    if args.only:
        wanted = set(args.only.split(','))
        records = [r for r in records if r['id'] in wanted]
    started = time.strftime('%Y-%m-%d %H:%M', time.gmtime())

    print('1/4 projection and 2/4 parity ({} images)'.format(len(records)))
    projection = check_projection(records)
    by_id = {r['id']: r for r in records}
    for row in projection:
        row['telescope'] = by_id[row['id']]['telescope']
        status = 'ok ' if row['worst_arcsec'] < 0.05 and row['parity'] == 'normal' else 'BAD'
        print('  {} {:34s} corners differ {:9.4f}"  parity {:8s} field {:6.1f} x {:6.1f}\'  {}'.format(
            status, row['id'], row['worst_arcsec'], row['parity'], row['field_arcmin'][0], row['field_arcmin'][1],
            ' '.join(row['flags'])))

    stars = {}
    if not args.skip_stars:
        print('3/4 Gaia star cross-check')
        lookup = {p['id']: p for p in projection}

        def work(record):
            try:
                result = check_stars(record, lookup[record['id']])
            except Exception as error:
                result = {'verdict': 'ERROR', 'why': repr(error)}
            if not result['verdict'].startswith(('VALIDATED', 'FAIL')):
                try:
                    result['survey'] = check_survey(record, lookup[record['id']])
                except Exception as error:
                    result['survey'] = {'verdict': 'ERROR', 'why': repr(error)}
            return record['id'], result
        manual = load_manual_reviews()
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            for identifier, result in pool.map(work, records):
                stars[identifier] = result
                if identifier in manual:
                    result['manual'] = manual[identifier]
                if 'scores' in result:
                    others = max(s['z'] for k, s in result['scores'].items() if k != 'as shown')
                    print('  {:34s} {:26s} stars {:4d}  z {:5.1f} vs {:5.1f}  offset {:6.1f}"'.format(
                        identifier, result['verdict'], result['stars'], result['scores']['as shown']['z'], others,
                        result['offset_arcsec']))
                else:
                    print('  {:34s} {} {}'.format(identifier, result['verdict'], result.get('why', '')))
                if 'survey' in result:
                    print('  {:34s} survey: {} {}'.format(identifier, result['survey']['verdict'], ' '.join(
                        '{}={:.2f}'.format(k, x) for k, x in result['survey'].get('scores', {}).items())))

    print('4/4 Milky Way texture landmarks')
    sky = check_milky_way()
    plane = check_galactic_plane()
    for row in sky:
        print('  {:28s} miss {:4.0f}px ({:4.1f} deg)  brightness {:.2f}x  (mirrored {:.2f}x)'.format(
            row['name'], row['miss_px'], row['degrees'], row['contrast'], row['mirror_contrast']))

    print('  Galactic plane (b=0 vs b=+-10): {plane_over_off:.2f}x brighter, mirrored {mirrored_plane_over_off:.2f}x; brightest latitude b={best_latitude:+.1f} deg; bulge peaks at l={bulge_peak_longitude:+d} deg; band brightest at l={brightest_longitude:+d} deg; center {center_over_anticenter:.2f}x the anticenter'.format(**plane))
    visits = visit_footprints(records, projection)
    for row in visits:
        print('  visits {}: {}/{} inside the frame'.format(row['id'], row['visits'] - len(row['outside']), row['visits']))

    if args.report:
        path = ROOT / 'plan-files' / 'SKY-REGISTRATION.md'
        path.write_text(render_report(projection, stars, sky, plane, visits, started), encoding='utf-8')
        print('wrote', path)


if __name__ == '__main__':
    main()
