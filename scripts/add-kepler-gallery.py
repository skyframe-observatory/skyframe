"""Prepare replay-ready Kepler and K2 full-frame images from MAST.

Each full-frame image holds 84 CCD channels. The importer reads only the
headers and the one channel that covers a target, using HTTP range requests,
and writes a grayscale preview with that channel's sky alignment.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import re
import warnings
from concurrent.futures import ThreadPoolExecutor
from math import cos, radians
from pathlib import Path
from urllib.request import Request, urlopen

import numpy as np
from astropy.io import fits
from astropy.wcs import WCS, FITSFixedWarning

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("archive", ROOT / "scripts" / "add-archive-gallery.py")
archive = importlib.util.module_from_spec(spec)
spec.loader.exec_module(archive)
archive.HORIZONS["kepler"] = "-227"
archive.DISTANCE_KM["kepler"] = (100_000, 450_000_000)
ReviewRequired = archive.ReviewRequired

KEPLER = "https://archive.stsci.edu/pub/kepler/ffi/"
K2 = "https://archive.stsci.edu/missions/k2/ffi/"
BLOCK = 2880
# Science pixels inside each 1132 x 1070 channel.
ROW0, ROW1, COL0, COL1 = 20, 1044, 12, 1112

KEPLER_FILES = [
    "kplr2009231194831_ffi-cal.fits",
    "kplr2009322233047_ffi-cal.fits",
    "kplr2010049182302_ffi-cal.fits",
    "kplr2010140101631_ffi-cal.fits",
]
K2_FILES = [
    "ktwo2014157010055-c01_ffi-cal.fits", "ktwo2014240042843-c02_ffi-cal.fits",
    "ktwo2014331202630-c03_ffi-cal.fits", "ktwo2015051131033-c04_ffi-cal.fits",
    "ktwo2015127093352-c05_ffi-cal.fits", "ktwo2015207050529-c06_ffi-cal.fits",
    "ktwo2015290001304-c07_ffi-cal.fits", "ktwo2016014203204-c08_ffi-cal.fits",
    "ktwo2016119231109-c91_ffi-cal.fits", "ktwo2016199030108-c102_ffi-cal.fits",
    "ktwo2016279022810-c111_ffi-cal.fits", "ktwo2016361035629-c12_ffi-cal.fits",
    "ktwo2017079075530-c13_ffi-cal.fits", "ktwo2017162122209-c14_ffi-cal.fits",
    "ktwo2017246053350-c15_ffi-cal.fits", "ktwo2017344214411-c16_ffi-cal.fits",
    "ktwo2018073065336-c17_ffi-cal.fits", "ktwo2018143080022-c18_ffi-cal.fits",
]

# Star clusters and fields inside the survey areas: (name, ra, dec, mission, description)
FIELDS = [
    ("NGC 6791", 290.221, 37.778, "kepler", "NGC 6791 is one of the oldest open star clusters in the Milky Way."),
    ("NGC 6819", 295.327, 40.190, "kepler", "NGC 6819 is an open star cluster about 2.5 billion years old."),
    ("NGC 6811", 294.321, 46.378, "kepler", "NGC 6811 is an open star cluster where Kepler found two planets."),
    ("NGC 6866", 300.979, 44.158, "kepler", "NGC 6866 is a young open star cluster in Cygnus."),
    ("Pleiades", 56.75, 24.12, "k2", "The Pleiades is a young open star cluster in Taurus."),
    ("Praesepe", 130.10, 19.67, "k2", "Praesepe, the Beehive Cluster, is an open star cluster in Cancer."),
    ("Messier 4", 245.897, -26.526, "k2", "Messier 4 is one of the closest globular star clusters to Earth."),
    ("Messier 35", 92.27, 24.33, "k2", "Messier 35 is an open star cluster in Gemini."),
    ("NGC 2158", 91.862, 24.097, "k2", "NGC 2158 is a distant, compact open star cluster in Gemini."),
    ("Messier 67", 132.846, 11.814, "k2", "Messier 67 is an old open star cluster in Cancer."),
    ("Messier 80", 244.260, -22.976, "k2", "Messier 80 is a dense globular star cluster in Scorpius."),
    ("Messier 19", 255.657, -26.268, "k2", "Messier 19 is a globular star cluster in Ophiuchus."),
    ("NGC 1647", 71.475, 19.117, "k2", "NGC 1647 is an open star cluster in Taurus."),
]


def read_range(url, start, length):
    request = Request(url, headers={"Range": f"bytes={start}-{start + length - 1}",
                                    "User-Agent": "SkyFrameObservatory/catalog-refresh"})
    with urlopen(request, timeout=180) as response:
        if response.status != 206:
            raise ReviewRequired("MAST did not return the requested part of the file")
        return response.read()


def read_header(url, offset):
    blob = read_range(url, offset, BLOCK * 8)
    for index in range(0, len(blob), 80):
        if blob[index:index + 8] == b"END     ":
            end = (index // BLOCK + 1) * BLOCK
            return fits.Header.fromstring(blob[:end].decode("ascii")), offset + end
    raise ReviewRequired("FITS header could not be read")


def data_size(header):
    size = abs(header["BITPIX"]) // 8 * header["NAXIS1"] * header["NAXIS2"]
    return size, (size + BLOCK - 1) // BLOCK * BLOCK


def scan(url):
    primary, offset = read_header(url, 0)
    channels = []
    for _ in range(primary["NEXTEND"]):
        header, start = read_header(url, offset)
        size, padded = data_size(header)
        if "CRVAL1" in header and header.get("CTYPE1", "").startswith("RA"):
            channels.append((header, start, size))
        offset = start + padded
    return primary, channels


def separation(ra1, dec1, ra2, dec2):
    dra = (ra1 - ra2 + 180) % 360 - 180
    return ((dra * cos(radians((dec1 + dec2) / 2))) ** 2 + (dec1 - dec2) ** 2) ** 0.5


def channel_for(channels, ra, dec):
    for header, start, size in channels:
        if separation(header["CRVAL1"], header["CRVAL2"], ra, dec) > 1.0:
            continue
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", FITSFixedWarning)
            x, y = WCS(header).celestial.all_world2pix([[ra, dec]], 0)[0]
        if COL0 + 20 <= x < COL1 - 20 and ROW0 + 20 <= y < ROW1 - 20:
            return header, start, size
    return None


def catalog_id(name):
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return slug if slug.startswith("kepler-") else "kepler-" + slug


def prepare(target, url, primary, channel):
    header, offset, size = channel
    if header["BITPIX"] != -32:
        raise ReviewRequired("Unexpected pixel format")
    blob = read_range(url, offset, size)
    data = np.frombuffer(blob, dtype=">f4").reshape(header["NAXIS2"], header["NAXIS1"])
    data = np.array(data[ROW0:ROW1, COL0:COL1], dtype=float)
    finite = np.isfinite(data)
    if finite.mean() < 0.9 or np.nanstd(data) == 0:
        raise ReviewRequired("Channel has no usable pixels")
    data[~finite] = np.nanmedian(data)
    cropped = header.copy()
    cropped["CRPIX1"] = header["CRPIX1"] - COL0
    cropped["CRPIX2"] = header["CRPIX2"] - ROW0
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", FITSFixedWarning)
        wcs = archive.image_wcs(cropped, data.shape)
    start = archive.utc_stamp(header["DATE-OBS"])
    end = archive.utc_stamp(header["DATE-END"])
    stamp = lambda value: value.isoformat(timespec="milliseconds").replace("+00:00", "Z")
    module, output = header["MODULE"], header["OUTPUT"]
    product = url.rsplit("/", 1)[1].removesuffix(".fits") + f":{module}.{output}"
    instrument = f"Kepler Photometer · Module {module} output {output}"
    if "CAMPAIGN" in primary:
        campaign = int(primary["CAMPAIGN"])
        # Split campaigns are numbered 91, 102, 111 and so on.
        label = f"{campaign // 10}{'ab'[campaign % 10 - 1]}" if campaign > 90 else str(campaign)
        program = f"K2 · Campaign {label}"
    else:
        program = f"Prime mission · Quarter {primary['QUARTER']}"
    key = catalog_id(target["name"])
    row = dict(
        id=key, telescope="kepler", name=target["name"],
        window=archive.format_window(start, end), program=program,
        description=target["description"] + " This is one detector channel from a 30-minute full-frame image.",
        source=url, wcs=wcs, instrument=instrument,
        filters="Kepler broadband (420–900 nm)",
        credit="NASA Ames / Kepler Science Office / STScI MAST",
        detectorPreview=True, linearizedFrame=True,
        productVersion=f"Data Release {primary['DATA_REL']}",
        exposures=[{"id": product, "start": stamp(start), "end": stamp(end),
                    "duration": round(float(header["EXPOSURE"]) * 86400, 2), "instrument": instrument}],
        reference=dict(id=product, start=stamp(start), end=stamp(end)),
    )
    if target.get("ly"):
        row["distanceLy"] = round(target["ly"])
    else:
        row["variedDistance"] = True
    return row, archive.preview_assets(key, archive.stretch(data))


def targets():
    featured = json.loads((ROOT / "src" / "scene" / "exoplanets-featured.json").read_text(encoding="utf-8"))
    result = [dict(name=name, ra=ra, dec=dec, mission=mission, description=text)
              for name, ra, dec, mission, text in FIELDS]
    for system in featured["systems"]:
        if system["group"] in ("kepler", "k2"):
            result.append(dict(name=system["name"], ra=system["ra"], dec=system["dec"], mission=system["group"],
                               description=system["note"], ly=system.get("ly")))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    current = json.loads(archive.CATALOG.read_text(encoding="utf-8"))
    present = {row["id"] for row in current}
    used = {(row.get("reference") or {}).get("id") for row in current}
    wanted = [target for target in targets() if catalog_id(target["name"]) not in present]

    files = [("kepler", KEPLER + name) for name in KEPLER_FILES] + [("k2", K2 + name) for name in K2_FILES]
    with ThreadPoolExecutor(8) as pool:
        scans = list(pool.map(lambda item: scan(item[1]), files))

    jobs = []
    for target in wanted:
        for (mission, url), (primary, channels) in zip(files, scans):
            if mission != target["mission"]:
                continue
            if separation(primary["RA_NOM"], primary["DEC_NOM"], target["ra"], target["dec"]) > 9:
                continue
            channel = channel_for(channels, target["ra"], target["dec"])
            if not channel:
                continue
            product = url.rsplit("/", 1)[1].removesuffix(".fits") + f":{channel[0]['MODULE']}.{channel[0]['OUTPUT']}"
            if product in used:
                continue
            used.add(product)
            jobs.append((target, url, primary, channel))
            break
        else:
            print(f"SKIP {target['name']}: no unused detector channel covers it")

    def run(job):
        try:
            row, assets = prepare(*job)
        except (ReviewRequired, OSError, ValueError, KeyError) as error:
            print(f"SKIP {job[0]['name']}: {error}")
            return None
        try:
            row["reference"]["position"] = archive.telescope_vector("kepler", archive.utc_stamp(row["reference"]["start"]))
        except (ReviewRequired, OSError):
            pass
        print(f"READY {row['id']}: {row['program']} · {row['reference']['id']}")
        return row, assets

    with ThreadPoolExecutor(4) as pool:
        results = [result for result in pool.map(run, jobs) if result]
    if results and not args.dry_run:
        for _, assets in results:
            for path, content in assets.items():
                path.write_bytes(content)
        archive.CATALOG.write_text(json.dumps([*current, *(row for row, _ in results)], indent=2, ensure_ascii=False) + "\n",
                                   encoding="utf-8")
    print(f"\nAdded {len(results)} Kepler images" + (" (dry-run)" if args.dry_run else ""))


if __name__ == "__main__":
    main()
