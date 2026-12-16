"""Cache Jupiter-centered ICRF tracks from JPL Horizons for documented flybys and one Juno orbit."""
import csv
from datetime import datetime, timezone
import json
from math import hypot, isfinite
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"
# Windows cover the documented encounter, with samples dense enough to draw the bend.
TRACKS = (
    ("pioneer-10", -23, "Pioneer 10", "1973-12-03 00:00", "1973-12-06 00:00", "15 min"),
    ("pioneer-11", -24, "Pioneer 11", "1974-12-01 00:00", "1974-12-04 00:00", "15 min"),
    ("voyager-1", -31, "Voyager 1", "1979-03-03 00:00", "1979-03-07 00:00", "10 min"),
    ("voyager-2", -32, "Voyager 2", "1979-07-07 00:00", "1979-07-11 00:00", "10 min"),
    ("cassini", -82, "Cassini", "2000-12-28 00:00", "2001-01-01 00:00", "30 min"),
    ("new-horizons", -98, "New Horizons", "2007-02-26 00:00", "2007-03-02 00:00", "10 min"),
    ("juno", -61, "Juno", "2016-08-27 00:00", "2016-10-21 00:00", "1 h"),
    ("galileo", -77, "Galileo", "1995-12-05 00:00", "1995-12-09 00:00", "15 min"),
    ("ulysses", -55, "Ulysses", "1992-02-06 00:00", "1992-02-10 00:00", "15 min"),
)


def fetch(track):
    key, target, target_name, start, stop, step = track
    start_time, stop_time = map(datetime.fromisoformat, (start, stop))
    span_seconds = int((stop_time - start_time).total_seconds())
    cadence, unit = step.split()
    interval_seconds = int(cadence) * {"min": 60, "h": 3600}[unit]
    intervals = span_seconds // interval_seconds
    params = dict(format="json", COMMAND=f"'{target}'", OBJ_DATA="'NO'", CENTER="'500@599'",
                  START_TIME=f"'{start}'", STOP_TIME=f"'{stop}'", STEP_SIZE=f"'{intervals}'",
                  EPHEM_TYPE="'VECTORS'", VEC_TABLE="'2'", REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'",
                  TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_CORR="'NONE'")
    with urlopen(HORIZONS + "?" + urlencode(params), timeout=90) as response:
        data = json.load(response)
    result = data.get("result", "")
    match = re.search(r"Target body name: (.+?)\s+\{source: ([^}]+)\}", result)
    if not match or target_name.lower() not in match[1].lower() or "$$SOE" not in result or "Center body name: Jupiter (599)" not in result:
        raise ValueError(f"{key}: unexpected target or missing ephemeris: {result[-400:]}")
    header, samples = result.split("$$SOE", 1)
    if "ICRF" not in header or "KM-S" not in header:
        raise ValueError(f"{key}: unexpected frame or units")
    rows = []
    epochs = []
    for row in csv.reader(samples.split("$$EOE")[0].strip().splitlines(), skipinitialspace=True):
        epoch = datetime.strptime(row[1].strip().removeprefix("A.D. "), "%Y-%b-%d %H:%M:%S.%f")
        epochs.append(round(epoch.replace(tzinfo=timezone.utc).timestamp() * 1000))
        vector = [float(value) for value in row[2:8]]
        if len(vector) != 6 or not all(isfinite(value) for value in vector):
            raise ValueError(f"{key}: invalid state vector")
        rows.append([round(value, 3) for value in vector])
    step_ms = interval_seconds * 1000
    expected_start = round(datetime.fromisoformat(start).replace(tzinfo=timezone.utc).timestamp() * 1000)
    expected_stop = round(datetime.fromisoformat(stop).replace(tzinfo=timezone.utc).timestamp() * 1000)
    nearest = min(range(len(rows)), key=lambda index: hypot(*rows[index][:3]))
    closest = hypot(*rows[nearest][:3])
    if (len(rows) < 30 or epochs[0] != expected_start or epochs[-1] != expected_stop or
        any(b - a != step_ms for a, b in zip(epochs, epochs[1:]))):
        raise ValueError(f"{key}: unexpected coverage, closest {closest:.0f} km")
    print(key, match[1].strip(), match[2], len(rows),
          datetime.fromtimestamp(epochs[nearest] / 1000, timezone.utc).isoformat(),
          round(closest, 1), "km", flush=True)
    return {"target": target, "solution": match[2], "start": epochs[0], "stepMs": step_ms, "nearest": nearest, "samples": rows}


def main():
    tracks = {}
    for track in TRACKS:
        tracks[track[0]] = fetch(track)
    path = ROOT / "src" / "missions" / "jupiter" / "jupiter-tracks.json"
    path.write_text(json.dumps(tracks, separators=(",", ":")) + "\n", encoding="utf-8")
    print("wrote", path, path.stat().st_size)


if __name__ == "__main__":
    main()
