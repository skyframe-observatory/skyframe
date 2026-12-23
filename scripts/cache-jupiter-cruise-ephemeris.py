"""Cache Sun-centered ICRF state vectors for Europa Clipper and JUICE from JPL Horizons.

Rows are [Unix ms, x, y, z, vx, vy, vz] in kilometers and kilometers per second, like the solar probe files.
Both craft are on the way to Jupiter, so the cache runs from launch to the published arrival window:
Europa Clipper through April 11, 2030, and JUICE through July 21, 2031. Later dates are predictions and shift
after each flyby, so rebuild after a gravity assist (python scripts/cache-jupiter-cruise-ephemeris.py).

Spacing is 6 hours, with 1 hour steps for two days on either side of each flyby.
"""
import csv
from datetime import datetime, timedelta, timezone
import json
from math import hypot, isfinite
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"
AU_KM = 149_597_870.7
HOUR = 3_600_000
# key, Horizons id, name, first sample, last sample, flyby centers (UTC)
CRAFT = (
    ("europa-clipper", -159, "Europa Clipper", "2024-10-14 17:00", "2030-04-11 12:00",
     ("2025-03-01 12:00", "2026-12-03 12:00")),
    ("juice", -28, "JUICE", "2023-04-14 13:00", "2031-07-21 00:00",
     ("2024-08-20 22:00", "2025-08-31 05:00", "2026-09-28 12:00", "2029-01-15 12:00")),
)
USER_AGENT = "SkyFrameObservatory/1.0 (Jupiter cruise trajectory cache)"


def get(url):
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=120) as response:
        return response.read()


def horizons(target, name, start, stop, step):
    params = dict(
        format="json", COMMAND=f"'{target}'", OBJ_DATA="'NO'", CENTER="'500@10'",
        START_TIME=f"'{start}'", STOP_TIME=f"'{stop}'", STEP_SIZE=f"'{step}'",
        EPHEM_TYPE="'VECTORS'", VEC_TABLE="'2'", REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'",
        TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_CORR="'NONE'",
    )
    data = json.loads(get(HORIZONS + "?" + urlencode(params)))
    result = data.get("result", "")
    match = re.search(r"Target body name: (.+?)\s+\{source: ([^}]+)\}", result)
    if not match or name.lower() not in match[1].lower() or "$$SOE" not in result:
        raise ValueError(f"{name}: unexpected Horizons reply: {result[-500:]}")
    header, samples = result.split("$$SOE", 1)
    if "ICRF" not in header or "KM-S" not in header or "Sun" not in header:
        raise ValueError(f"{name}: expected Sun-centered ICRF kilometers")
    rows = []
    for row in csv.reader(samples.split("$$EOE")[0].strip().splitlines(), skipinitialspace=True):
        epoch = datetime.strptime(row[1].strip().removeprefix("A.D. "), "%Y-%b-%d %H:%M:%S.%f")
        stamp = round(epoch.replace(tzinfo=timezone.utc).timestamp() * 1000)
        vector = [float(value) for value in row[2:8]]
        if len(vector) != 6 or not all(isfinite(value) for value in vector):
            raise ValueError(f"{name}: invalid state vector")
        rows.append((stamp, vector))
    return match[2], rows


def fetch_span(target, name, start, stop, step_hours):
    cursor = datetime.fromisoformat(start).replace(tzinfo=timezone.utc)
    end = datetime.fromisoformat(stop).replace(tzinfo=timezone.utc)
    chunk = timedelta(hours=step_hours * 8000)
    by_epoch, solution = {}, None
    while cursor < end:
        chunk_end = min(cursor + chunk, end)
        solution, rows = horizons(target, name, cursor.strftime("%Y-%b-%d %H:%M"), chunk_end.strftime("%Y-%b-%d %H:%M"),
                                  f"{step_hours * 60} m")
        for stamp, vector in rows:
            by_epoch[stamp] = vector
        cursor = chunk_end
    return solution, by_epoch


def cache_craft(key, target, name, start, stop, flybys):
    solution, coarse = fetch_span(target, name, start, stop, 6)
    print(key, solution, "coarse rows", len(coarse), flush=True)
    by_epoch = dict(coarse)
    launch = datetime.fromisoformat(start).replace(tzinfo=timezone.utc)
    arrival = datetime.fromisoformat(stop).replace(tzinfo=timezone.utc)
    for flyby in flybys:
        middle = datetime.fromisoformat(flyby).replace(tzinfo=timezone.utc)
        window_start = max(middle - timedelta(days=2), launch)
        window_stop = min(middle + timedelta(days=2), arrival)
        if window_start < window_stop:
            _, rows = fetch_span(target, name, window_start.strftime("%Y-%m-%d %H:%M"),
                                 window_stop.strftime("%Y-%m-%d %H:%M"), 1)
            by_epoch.update(rows)
    stamps = sorted(by_epoch)
    gaps = [b - a for a, b in zip(stamps, stamps[1:])]
    if min(gaps) < HOUR or max(gaps) > 6 * HOUR:
        raise ValueError(f"{key}: unexpected spacing {min(gaps)} to {max(gaps)} ms")
    samples = [[stamp, *[round(value, 3) for value in by_epoch[stamp]]] for stamp in stamps]
    early = hypot(*samples[0][1:4]) / AU_KM
    if not 0.9 < early < 1.2:
        raise ValueError(f"{key}: first sample is {early:.3f} AU from the Sun, expected about 1")
    path = ROOT / "src" / "scene" / "bodies" / f"{key}-ephemeris.json"
    path.write_text(json.dumps(samples, separators=(",", ":")) + "\n", encoding="utf-8")
    print("wrote", path, path.stat().st_size, "bytes", len(samples), "rows", flush=True)
    print(key, "start", datetime.fromtimestamp(samples[0][0] / 1000, timezone.utc),
          "stop", datetime.fromtimestamp(samples[-1][0] / 1000, timezone.utc),
          "sun AU", round(hypot(*samples[-1][1:4]) / AU_KM, 3), flush=True)


def main():
    wanted = set(__import__("sys").argv[1:])
    for craft in CRAFT:
        if wanted and craft[0] not in wanted:
            continue
        cache_craft(*craft)


if __name__ == "__main__":
    main()
