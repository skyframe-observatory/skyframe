"""Append Galileo and Ulysses Jupiter-centered tracks to jupiter-tracks.json."""
import csv
import json
from datetime import datetime, timezone
from math import hypot, isfinite
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"
PATH = ROOT / "src" / "missions" / "jupiter" / "jupiter-tracks.json"

TRACKS = (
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
    params = dict(
        format="json", COMMAND=f"'{target}'", OBJ_DATA="'NO'", CENTER="'500@599'",
        START_TIME=f"'{start}'", STOP_TIME=f"'{stop}'", STEP_SIZE=f"'{intervals}'",
        EPHEM_TYPE="'VECTORS'", VEC_TABLE="'2'", REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'",
        TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_CORR="'NONE'",
    )
    with urlopen(HORIZONS + "?" + urlencode(params), timeout=90) as response:
        data = json.load(response)
    result = data.get("result", "")
    match = re.search(r"Target body name: (.+?)\s+\{source: ([^}]+)\}", result)
    if not match or target_name.lower() not in match[1].lower() or "$$SOE" not in result:
        raise ValueError(f"{key}: unexpected target or missing ephemeris: {result[-500:]}")
    if "Center body name: Jupiter (599)" not in result:
        raise ValueError(f"{key}: unexpected center")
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
    nearest = min(range(len(rows)), key=lambda index: hypot(*rows[index][:3]))
    print(key, match[1].strip(), match[2], len(rows), round(hypot(*rows[nearest][:3]), 1), "km")
    return {
        "target": target, "solution": match[2], "start": epochs[0], "stepMs": step_ms,
        "nearest": nearest, "samples": rows,
    }


def main():
    tracks = json.loads(PATH.read_text(encoding="utf-8"))
    for track in TRACKS:
        tracks[track[0]] = fetch(track)
    PATH.write_text(json.dumps(tracks, separators=(",", ":")) + "\n", encoding="utf-8")
    print("wrote", PATH, PATH.stat().st_size)


if __name__ == "__main__":
    main()
