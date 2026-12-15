"""Cache Mercury-centered ICRF tracks for MESSENGER, BepiColombo, and Mariner 10."""
import csv
import json
import re
from datetime import datetime, timezone
from math import hypot, isfinite
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen, urlretrieve

import spiceypy

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "missions" / "mercury" / "mercury-tracks.json"
HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"
CACHE = ROOT / "scripts" / ".spice-cache"
MERCURY_KM = 2439.7

# key, command, name_fragment, start, stop, step, min_range_km, max_range_km
HORIZONS_TRACKS = (
    # MESSENGER Mercury flybys + early orbit + final day
    ("messenger-flyby-1", -236, "MESSENGER", "2008-01-14 18:40", "2008-01-14 19:30", "30 s", 2500, 5000),
    ("messenger-flyby-2", -236, "MESSENGER", "2008-10-06 08:00", "2008-10-06 09:30", "30 s", 2500, 6000),
    ("messenger-flyby-3", -236, "MESSENGER", "2009-09-29 21:00", "2009-09-29 22:30", "30 s", 2500, 6000),
    ("messenger-orbit", -236, "MESSENGER", "2011-03-18 00:00", "2011-03-18 12:00", "2 min", 2500, 20000),
    ("messenger-final-orbit", -236, "MESSENGER", "2015-04-30 10:40", "2015-04-30 11:40", "30 s", 2430, 5000),
    # BepiColombo / MPO six Mercury flybys + orbit insertion window
    ("bepi-flyby-1", -121, "BepiColombo", "2021-10-01 23:10", "2021-10-02 00:00", "20 s", 2500, 5000),
    ("bepi-flyby-2", -121, "BepiColombo", "2022-06-23 09:20", "2022-06-23 10:10", "20 s", 2500, 5000),
    ("bepi-flyby-3", -121, "BepiColombo", "2023-06-19 19:10", "2023-06-19 20:00", "20 s", 2500, 5500),
    ("bepi-flyby-4", -121, "BepiColombo", "2024-09-04 21:25", "2024-09-04 22:15", "20 s", 2500, 5000),
    ("bepi-flyby-5", -121, "BepiColombo", "2024-12-01 13:50", "2024-12-01 15:00", "30 s", 15000, 80000),
    ("bepi-flyby-6", -121, "BepiColombo", "2025-01-08 05:35", "2025-01-08 06:25", "20 s", 2500, 5500),
    ("bepi-orbit-insertion", -121, "BepiColombo", "2026-11-21 17:30", "2026-11-21 20:00", "1 min", 2500, 20000),
)

SPK_URL = "https://naif.jpl.nasa.gov/pub/naif/M10/kernels/spk/M10_archive_1.bsp"
PCK_URL = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00010.tpc"
LSK_URL = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/lsk/naif0012.tls"


def step_seconds(step: str) -> int:
    cadence, unit = step.split()
    return int(cadence) * (60 if unit.startswith("min") else 1)


def fetch_horizons(track):
    key, target, target_name, start, stop, step, min_range, max_range = track
    start_time, stop_time = map(datetime.fromisoformat, (start, stop))
    span_seconds = int((stop_time - start_time).total_seconds())
    interval = step_seconds(step)
    intervals = max(span_seconds // interval, 1)
    params = dict(
        format="json", COMMAND=f"'{target}'", OBJ_DATA="'NO'", CENTER="'500@199'",
        START_TIME=f"'{start}'", STOP_TIME=f"'{stop}'", STEP_SIZE=f"'{intervals}'",
        EPHEM_TYPE="'VECTORS'", VEC_TABLE="'2'", REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'",
        TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_CORR="'NONE'",
    )
    with urlopen(HORIZONS + "?" + urlencode(params), timeout=90) as response:
        data = json.load(response)
    result = data.get("result", "")
    match = re.search(r"Target body name: (.+?)\s+\{source: ([^}]+)\}", result)
    if not match or target_name.lower() not in match[1].lower() or "$$SOE" not in result:
        raise ValueError(f"{key}: unexpected target or missing ephemeris: {result[-400:]}")
    if "Center body name: Mercury (199)" not in result:
        raise ValueError(f"{key}: expected Mercury center")
    rows, epochs = [], []
    for row in csv.reader(result.split("$$SOE", 1)[1].split("$$EOE")[0].strip().splitlines(), skipinitialspace=True):
        epoch = datetime.strptime(row[1].strip().removeprefix("A.D. "), "%Y-%b-%d %H:%M:%S.%f").replace(tzinfo=timezone.utc)
        vector = [float(value) for value in row[2:8]]
        if len(vector) != 6 or not all(isfinite(value) for value in vector):
            raise ValueError(f"{key}: invalid state vector")
        rows.append([round(value, 6) for value in vector])
        epochs.append(round(epoch.timestamp() * 1000))
    step_ms = interval * 1000
    expected_start = round(start_time.replace(tzinfo=timezone.utc).timestamp() * 1000)
    expected_stop = round(stop_time.replace(tzinfo=timezone.utc).timestamp() * 1000)
    nearest = min(range(len(rows)), key=lambda index: hypot(*rows[index][:3]))
    closest = hypot(*rows[nearest][:3])
    if (
        len(rows) < 20
        or epochs[0] != expected_start
        or epochs[-1] != expected_stop
        or any(b - a != step_ms for a, b in zip(epochs, epochs[1:]))
        or not min_range < closest < max_range
    ):
        raise ValueError(f"{key}: unexpected coverage or range {closest:.0f} km (n={len(rows)})")
    print(key, match[2], len(rows), datetime.fromtimestamp(epochs[nearest] / 1000, timezone.utc), round(closest, 2), flush=True)
    return {
        "target": target,
        "solution": match[2],
        "start": epochs[0],
        "stepMs": step_ms,
        "nearest": nearest,
        "samples": rows,
    }


def download(url: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / Path(url).name
    if not path.exists() or path.stat().st_size < 1000:
        print("fetch", url, flush=True)
        urlretrieve(url, path)
    return path


def mariner_track():
    spk, pck, lsk = map(download, (SPK_URL, PCK_URL, LSK_URL))
    spiceypy.kclear()
    spiceypy.furnsh(str(lsk))
    spiceypy.furnsh(str(pck))
    spiceypy.furnsh(str(spk))
    start = datetime(1974, 3, 29, 20, 20, tzinfo=timezone.utc)
    stop = datetime(1974, 3, 29, 21, 15, tzinfo=timezone.utc)
    step_s = 10
    rows, epochs = [], []
    cursor = start
    while cursor <= stop:
        et = spiceypy.utc2et(cursor.strftime("%Y-%m-%dT%H:%M:%S"))
        state, _ = spiceypy.spkez(-76, et, "J2000", "NONE", 1)
        rows.append([round(float(value), 6) for value in state])
        epochs.append(int(cursor.timestamp() * 1000))
        cursor = datetime.fromtimestamp(cursor.timestamp() + step_s, timezone.utc)
    nearest = min(range(len(rows)), key=lambda index: hypot(*rows[index][:3]))
    closest = hypot(*rows[nearest][:3])
    if not 3000 < closest < 4500:
        raise SystemExit(f"mariner-10 unexpected range {closest:.1f} km")
    print(
        "mariner-10-flyby-1",
        "NAIF M10_archive_1.bsp",
        len(rows),
        datetime.fromtimestamp(epochs[nearest] / 1000, timezone.utc),
        round(closest, 2),
        flush=True,
    )
    return {
        "target": -76,
        "solution": "NAIF M10_archive_1.bsp vs Mercury barycenter (1)",
        "start": epochs[0],
        "stepMs": step_s * 1000,
        "nearest": nearest,
        "samples": rows,
    }


def main():
    tracks = {track[0]: fetch_horizons(track) for track in HORIZONS_TRACKS}
    tracks["mariner-10-flyby-1"] = mariner_track()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(tracks, separators=(",", ":")) + "\n", encoding="utf-8")
    print("wrote", OUT, "keys", len(tracks), flush=True)


if __name__ == "__main__":
    main()
