"""Prepare replay-ready Chandra, Euclid, and TESS archive images.

The importer downloads one public FITS product, reads its sky alignment and UTC
window, writes the gallery preview sizes, and records the product version plus
the exposure list. Full-size FITS files stay at the agency archives.
"""
from __future__ import annotations

import argparse
import csv
import gzip
import json
import re
from datetime import datetime, timedelta, timezone
from io import BytesIO
from math import hypot, isfinite
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import numpy as np
from astropy.io import fits
from astropy.wcs import WCS
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src" / "telescopes" / "telescope-observations.json"
ASSETS = ROOT / "public" / "telescopes"
TMP = ROOT / "tmp" / "archive-import"
HORIZONS = {"chandra": "-151", "euclid": "-680", "tess": "-95"}
DISTANCE_KM = {
    "chandra": (10_000, 200_000),
    "euclid": (1_200_000, 2_000_000),
    "tess": (50_000, 500_000),
}

# Public archive products that are not already in the catalog.
CANDIDATES = [
    {"telescope": "chandra", "obsid": "1996", "id": "chandra-crab-obs-1996",
     "name": "Crab Nebula · ACIS observation",
     "description": "Chandra’s ACIS camera records X-rays from the Crab Nebula, including the pulsar and the surrounding nebula."},
    {"telescope": "chandra", "obsid": "3837", "id": "chandra-tycho-obs-3837",
     "name": "Tycho · ACIS observation",
     "description": "This Chandra view records X-rays from the expanding debris of Tycho’s supernova remnant."},
    {"telescope": "chandra", "obsid": "352", "id": "chandra-m87-obs-352",
     "name": "M87 · ACIS observation",
     "description": "Chandra records X-rays from the giant elliptical galaxy M87 and the hot gas around it."},
    {"telescope": "chandra", "obsid": "6714", "id": "chandra-kepler-obs-6714",
     "name": "Kepler’s supernova remnant · ACIS observation",
     "description": "This Chandra observation records X-rays from the debris of Kepler’s supernova remnant."},
    {"telescope": "chandra", "obsid": "634", "id": "chandra-orion-a-obs-634",
     "name": "Orion A · ACIS observation",
     "description": "Chandra records X-rays from young stars in the Orion A star-forming cloud."},
    {"telescope": "chandra", "obsid": "7033", "id": "chandra-ic1805-obs-7033",
     "name": "Heart Nebula · ACIS observation",
     "description": "This Chandra observation records X-rays from young stars in the Heart Nebula, IC 1805."},
    {"telescope": "chandra", "obsid": "1893", "id": "chandra-sh2-106-obs-1893",
     "name": "Sharpless 2-106 · ACIS observation",
     "description": "Chandra records X-rays from the massive star driving the bipolar nebula Sharpless 2-106."},
    {"telescope": "chandra", "obsid": "28141", "id": "chandra-mg-b2016-obs-28141",
     "name": "MG B2016+112 · ACIS observation",
     "description": "A deep Chandra exposure of the gravitationally lensed system MG B2016+112, used to separate a close pair of growing black holes."},
    {"telescope": "chandra", "obsid": "13613", "id": "chandra-carina-cliffs-obs-13613",
     "name": "Carina Cosmic Cliffs · ACIS observation",
     "description": "Chandra records X-rays from young stars along the Cosmic Cliffs in the Carina Nebula."},
    {"telescope": "euclid", "observation": "2682", "dither": "00-1", "quadrant": "1-1.E",
     "id": "euclid-q1-vis-2682-00",
     "name": "Euclid Q1 · Observation 2682 VIS exposure",
     "description": "A single calibrated visible-light detector quadrant from Euclid Quick Release Q1. This grayscale preview shows the galaxy field before Euclid combines the dithered exposures."},
    {"telescope": "euclid", "observation": "2688", "dither": "03-1", "quadrant": "1-1.E",
     "id": "euclid-q1-vis-2688-03",
     "name": "Euclid Q1 · Observation 2688 VIS exposure",
     "description": "A single calibrated visible-light detector quadrant from Euclid Quick Release Q1. This grayscale preview shows the galaxy field before Euclid combines the dithered exposures."},
    {"telescope": "tess", "file": "tess2018212145942-s0001-1-2-0120-s_ffic.fits",
     "id": "tess-sector-1-ccd-2", "name": "Sector 1, Camera 1 CCD 2",
     "camera": 1, "ccd": 2},
    {"telescope": "tess", "file": "tess2018212145942-s0001-1-4-0120-s_ffic.fits",
     "id": "tess-sector-1-ccd-4", "name": "Sector 1, Camera 1 CCD 4",
     "camera": 1, "ccd": 4},
    {"telescope": "tess", "file": "tess2018212145942-s0001-2-1-0120-s_ffic.fits",
     "id": "tess-sector-1-cam2-ccd-1", "name": "Sector 1, Camera 2 CCD 1",
     "camera": 2, "ccd": 1},
]


class ReviewRequired(ValueError):
    pass


def download(url, dest=None, limit=8 * 1024 ** 3):
    headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    with urlopen(Request(url, headers=headers), timeout=300) as response:
        if dest is None:
            blob = response.read(limit + 1)
            if len(blob) > limit:
                raise ReviewRequired("Source exceeded the download size limit")
            return blob
        dest.parent.mkdir(parents=True, exist_ok=True)
        written = 0
        with dest.open("wb") as handle:
            while True:
                chunk = response.read(1024 * 1024)
                if not chunk:
                    break
                written += len(chunk)
                if written > limit:
                    raise ReviewRequired("Source exceeded the download size limit")
                handle.write(chunk)
        return dest


def listing(url):
    html = download(url, limit=2 * 1024 ** 2).decode("utf-8", "replace")
    return re.findall(r'href="([^"]+)"', html)


def utc_stamp(value):
    text = str(value).strip().replace("Z", "")
    for pattern in ("%Y-%m-%dT%H:%M:%S.%f", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d %H:%M:%S"):
        try:
            return datetime.strptime(text[:26], pattern).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    raise ReviewRequired("Archive UTC time could not be read")


def format_window(start, end):
    if start.date() == end.date():
        return start.strftime("%Y-%m-%d %H:%M:%S") + " to " + end.strftime("%H:%M:%S") + " UTC"
    return start.strftime("%Y-%m-%d %H:%M:%S") + " to " + end.strftime("%Y-%m-%d %H:%M:%S") + " UTC"


def image_wcs(header, shape):
    wcs = WCS(header)
    if wcs.naxis < 2 or not wcs.has_celestial:
        raise ReviewRequired("FITS header has no celestial WCS")
    celestial = wcs.celestial
    height, width = shape
    pixel = [(width + 1) / 2, (height + 1) / 2]
    sky = celestial.all_pix2world([[pixel[0] - 1, pixel[1] - 1]], 0)[0]
    cd = celestial.pixel_scale_matrix
    return {
        "dimension": [int(width), int(height)],
        "pixel": [float(pixel[0]), float(pixel[1])],
        "sky": [float(sky[0] % 360), float(sky[1])],
        "cd": [float(cd[0, 0]), float(cd[0, 1]), float(cd[1, 0]), float(cd[1, 1])],
    }


def stretch(data):
    finite = data[np.isfinite(data)]
    if finite.size == 0:
        raise ReviewRequired("FITS image has no finite pixels")
    lo, hi = np.percentile(finite, (1.0, 99.7))
    if hi <= lo:
        hi = lo + 1
    scaled = np.clip((data - lo) / (hi - lo), 0, 1)
    scaled = np.arcsinh(8 * scaled) / np.arcsinh(8)
    return (scaled * 255).astype(np.uint8)


def preview_assets(key, array):
    image = Image.fromarray(np.flipud(array), mode="L").convert("RGB")
    assets = {}
    for suffix, size, quality in ((".webp", 2200, 88), ("-thumb.webp", 420, 81)):
        output = BytesIO()
        copy = image.copy()
        copy.thumbnail((size, size), Image.Resampling.LANCZOS)
        copy.save(output, "WEBP", quality=quality)
        assets[ASSETS / (key + suffix)] = output.getvalue()
    return assets


def telescope_vector(telescope, time):
    target = HORIZONS[telescope]
    jd = time.timestamp() / 86400 + 2440587.5
    params = dict(format="json", COMMAND=f"'{target}'", CENTER="'500@399'", TLIST=f"'{jd:.10f}'",
                  TLIST_TYPE="'JD'", EPHEM_TYPE="'VECTORS'", OBJ_DATA="'NO'", VEC_TABLE="'2'",
                  REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'", TIME_TYPE="'UT'", OUT_UNITS="'KM-S'",
                  CSV_FORMAT="'YES'", VEC_CORR="'NONE'")
    result = json.loads(download("https://ssd.jpl.nasa.gov/api/horizons.api?" + urlencode(params),
                                 limit=2 * 1024 ** 2)).get("result", "")
    header, marker, table = result.partition("$$SOE")
    if not marker or "$$EOE" not in table:
        raise ReviewRequired("JPL Horizons does not have the expected position at the reference time")
    row = next(csv.reader(table.partition("$$EOE")[0].strip().splitlines()))
    position = [round(float(value), 7) for value in row[2:5]]
    low, high = DISTANCE_KM[telescope]
    if (len(position) != 3 or not all(map(isfinite, position)) or
            abs(float(row[0]) - jd) * 86400 > .1 or not low < hypot(*position) < high):
        raise ReviewRequired("JPL position did not pass time and distance checks")
    return position


def first_image(hdul, prefer=None):
    if prefer:
        for hdu in hdul:
            name = (hdu.name or "") + str(hdu.header.get("EXTNAME", ""))
            if prefer in name and getattr(hdu, "data", None) is not None and hdu.data.ndim >= 2:
                return hdu
    for hdu in hdul:
        data = getattr(hdu, "data", None)
        if data is not None and getattr(data, "ndim", 0) >= 2:
            return hdu
    raise ReviewRequired("FITS file has no image extension")


def prepare_chandra(candidate):
    obsid = candidate["obsid"]
    folder = f"https://cxc.cfa.harvard.edu/cdaftp/byobsid/{obsid[-1]}/{obsid}/primary/"
    names = listing(folder)
    product = next((name for name in names if name.endswith("_cntr_img2.fits.gz")), None)
    if not product:
        raise ReviewRequired("No public Chandra counts image is listed for this ObsID")
    blob = download(folder + product, limit=80 * 1024 ** 2)
    with fits.open(BytesIO(gzip.decompress(blob))) as hdul:
        hdu = first_image(hdul)
        data = np.array(hdu.data, dtype=float)
        header = hdu.header
        start = utc_stamp(header.get("DATE-OBS") or header.get("DATE_OBS"))
        end = utc_stamp(header.get("DATE-END") or header.get("DATE_END") or start)
        wcs = image_wcs(header, data.shape)
        instrument = str(header.get("INSTRUME") or "ACIS")
        ontime = header.get("ONTIME") or header.get("EXPTIME")
    version = re.search(r"N\d{3}", product)
    product_id = product.replace(".fits.gz", "")
    row = dict(
        id=candidate["id"], telescope="chandra", name=candidate["name"],
        window=format_window(start, end), program=f"Chandra Data Archive · ObsID {obsid}",
        description=candidate["description"], source=folder, wcs=wcs,
        instrument=instrument, filters="Broadband X-ray counts",
        credit="NASA / Chandra X-ray Center / Smithsonian Astrophysical Observatory",
        detectorPreview=False, linearizedFrame=False,
        productVersion=version.group(0) if version else product_id,
        exposures=[{"id": product_id, "start": start.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                    "end": end.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                    "instrument": instrument}],
        reference=dict(id=product_id, start=start.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                       end=end.isoformat(timespec="milliseconds").replace("+00:00", "Z")),
    )
    if ontime not in (None, ""):
        row["exposures"][0]["duration"] = float(ontime)
    return row, preview_assets(candidate["id"], stretch(data))


def euclid_file(observation, dither):
    folder = f"https://irsa.ipac.caltech.edu/ibe/data/euclid/q1/VIS/{int(observation)}/"
    names = listing(folder)
    match = [name for name in names if name.startswith("EUC_VIS_SWL-DET-") and f"-{int(observation):06d}-{dither}-" in name]
    if not match:
        raise ReviewRequired("No public Euclid VIS detector file matches this observation")
    return folder + match[0], match[0]


def prepare_euclid(candidate):
    url, filename = euclid_file(candidate["observation"], candidate["dither"])
    path = TMP / filename
    download(url, path)
    try:
        with fits.open(path, memmap=True) as hdul:
            hdu = first_image(hdul, candidate["quadrant"] + ".SCI")
            data = np.array(hdu.data, dtype=float)
            header = hdu.header
            start = utc_stamp(header.get("DATE-OBS") or hdul[0].header.get("DATE-OBS"))
            end_value = header.get("DATE-END") or hdul[0].header.get("DATE-END")
            end = utc_stamp(end_value) if end_value else start + timedelta(seconds=float(header.get("EXPTIME") or 560))
            wcs = image_wcs(header, data.shape)
            stamp = re.search(r"__([0-9T.Z]+)\.fits$", filename)
            product_id = filename.replace(".fits", "") + f":{candidate['quadrant']}.SCI"
            version = stamp.group(1) if stamp else filename
            exptime = header.get("EXPTIME")
    finally:
        if path.exists():
            path.unlink()
    row = dict(
        id=candidate["id"], telescope="euclid", name=candidate["name"],
        window=format_window(start, end),
        program=f"Euclid Q1 · Observation {int(candidate['observation'])}",
        description=candidate["description"], source="https://doi.org/10.26131/IRSA599",
        wcs=wcs, instrument=f"VIS · quadrant {candidate['quadrant']}",
        filters="VIS broad optical band (Iₑ)",
        credit="ESA / Euclid / Euclid Consortium / NASA/IPAC IRSA · Euclid Q1 (doi:10.26131/IRSA599)",
        detectorPreview=True, linearizedFrame=True,
        productVersion=version, exposures=[{
            "id": product_id, "start": start.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
            "end": end.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
            "instrument": "VIS", "filter": "VIS",
        }],
        reference=dict(id=product_id, start=start.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                       end=end.isoformat(timespec="milliseconds").replace("+00:00", "Z")),
    )
    if exptime not in (None, ""):
        row["exposures"][0]["duration"] = float(exptime)
    return row, preview_assets(candidate["id"], stretch(data))


def prepare_tess(candidate):
    filename = candidate["file"]
    url = "https://mast.stsci.edu/api/v0.1/Download/file/?uri=mast:TESS/product/" + filename
    path = TMP / filename
    download(url, path, limit=200 * 1024 ** 2)
    try:
        with fits.open(path, memmap=True) as hdul:
            hdu = first_image(hdul)
            data = np.array(hdu.data, dtype=float)
            header = hdu.header
            start = utc_stamp(header.get("DATE-OBS") or hdul[0].header.get("DATE-OBS") or header.get("TSTART"))
            end_value = header.get("DATE-END") or hdul[0].header.get("DATE-END")
            end = utc_stamp(end_value) if end_value else start + timedelta(minutes=30)
            exptime = header.get("EXPTIME") or hdul[0].header.get("EXPTIME")
            wcs = image_wcs(header, data.shape)
    finally:
        if path.exists():
            path.unlink()
    product_id = filename.replace(".fits", "")
    release = re.search(r"-(\d{4})-s_ffic$", product_id)
    row = dict(
        id=candidate["id"], telescope="tess", name=candidate["name"],
        window=format_window(start, end), program="Prime mission · Sector 1",
        description="A calibrated 30-minute full-frame exposure from the first southern survey sector. The detector records a wide field of stars whose changing brightness helps reveal transiting planets.",
        source=url, wcs=wcs, instrument=f"Camera {candidate['camera']} · CCD {candidate['ccd']}",
        filters="TESS broadband (600–1000 nm)",
        credit="NASA / MIT / TESS Science Office / STScI MAST",
        detectorPreview=True, linearizedFrame=True, variedDistance=True,
        productVersion=release.group(1) if release else product_id,
        exposures=[{
            "id": product_id, "start": start.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
            "end": end.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
            "instrument": f"Camera {candidate['camera']} CCD {candidate['ccd']}",
        }],
        reference=dict(id=product_id, start=start.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                       end=end.isoformat(timespec="milliseconds").replace("+00:00", "Z")),
    )
    if exptime not in (None, ""):
        row["exposures"][0]["duration"] = float(exptime)
    return row, preview_assets(candidate["id"], stretch(data))


PREPARE = {"chandra": prepare_chandra, "euclid": prepare_euclid, "tess": prepare_tess}


def duplicate(candidate, current):
    for row in current:
        if row["id"] == candidate["id"] or (row.get("reference") or {}).get("id") == candidate["reference"]["id"]:
            return True
    return False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--limit", type=int, default=9)
    parser.add_argument("--only", help="comma-separated catalog ids")
    parser.add_argument("--missions", help="comma-separated missions: chandra,euclid,tess")
    args = parser.parse_args()
    current = json.loads(CATALOG.read_text(encoding="utf-8"))
    wanted = set(args.only.split(",")) if args.only else None
    additions, staged, review = [], {}, []
    TMP.mkdir(parents=True, exist_ok=True)
    for candidate in CANDIDATES:
        if wanted and candidate["id"] not in wanted:
            continue
        if args.missions and candidate["telescope"] not in {item.strip() for item in args.missions.split(",")}:
            continue
        if len(additions) >= args.limit:
            break
        if any(row["id"] == candidate["id"] for row in current):
            continue
        try:
            row, assets = PREPARE[candidate["telescope"]](candidate)
            if duplicate(row, [*current, *additions]):
                raise ReviewRequired("An entry with this archive ID already exists")
            try:
                row["reference"]["position"] = telescope_vector(row["telescope"], utc_stamp(row["reference"]["start"]))
            except ReviewRequired:
                pass
            if any(path.exists() for path in assets) and not args.dry_run:
                raise ReviewRequired("An asset already exists without a matching catalog entry")
            additions.append(row)
            staged.update(assets)
            print(f"READY {row['id']}: {row['name']} · {row['reference']['id']}")
        except (ReviewRequired, OSError, ValueError, KeyError, TypeError) as error:
            reason = str(error) if isinstance(error, ReviewRequired) else f"{type(error).__name__}: {error}"
            review.append(f"- {candidate['id']}: {reason}")
            print(f"SKIP {candidate['id']}: {reason}")
    if additions and not args.dry_run:
        for path, content in staged.items():
            path.write_bytes(content)
        CATALOG.write_text(json.dumps([*current, *additions], indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nAdded {len(additions)} archive images" + (" (dry-run)" if args.dry_run else ""))
    if review:
        print("\nNeeds review:")
        print("\n".join(review))


if __name__ == "__main__":
    main()
