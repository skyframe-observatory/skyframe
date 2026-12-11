"""Cache selected historical Mars-centered ICRF tracks using JPL Horizons."""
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
# Stable historical windows, rather than the latest planning predictions.
TRACKS = (
    ("mro", -74, "Mars Reconnaissance Orbiter", "2020-01-01 10:00", "2020-01-01 14:00", "1 min", 3400, 4500),
    ("maven", -202, "MAVEN", "2020-01-01 10:00", "2020-01-01 20:00", "1 min", 3400, 5000),
    ("odyssey", -53, "Mars Odyssey", "2020-01-01 10:00", "2020-01-01 14:00", "1 min", 3400, 4500),
    ("mars-express", -41, "Mars Express", "2020-01-01 00:00", "2020-01-01 12:00", "1 min", 3400, 5000),
    ("tgo", -143, "ExoMars16 TGO", "2020-01-01 10:00", "2020-01-01 14:00", "1 min", 3400, 4500),
    ("psyche-flyby", -255, "Psyche", "2026-05-15 18:45", "2026-05-15 20:15", "10 s", 7900, 8150),
    ("hera-flyby", -91, "Hera", "2025-03-12 11:50", "2025-03-12 13:25", "10 s", 8900, 9300),
    ("europa-clipper", -159, "Europa Clipper", "2025-03-01 17:25", "2025-03-01 18:30", "10 s", 4200, 4350),
    ("dawn", -203, "Dawn", "2009-02-18 00:00", "2009-02-18 00:55", "10 s", 3850, 4050),
    ("rosetta", -226, "Rosetta", "2007-02-25 01:32", "2007-02-25 02:23", "10 s", 3550, 3750),
    ("curiosity-arrival", -76, "Mars Science Laboratory", "2012-08-06 04:55", "2012-08-06 05:15", "5 s", 3300, 4300),
    ("perseverance-arrival", -168, "Mars2020", "2021-02-18 20:30", "2021-02-18 20:43", "5 s", 3300, 4500),
)


def fetch(track):
    key, target, target_name, start, stop, step, min_range, max_range = track
    start_time, stop_time = map(datetime.fromisoformat, (start, stop))
    span_seconds = int((stop_time - start_time).total_seconds())
    cadence, unit = step.split()
    interval_seconds = int(cadence) * (60 if unit == "min" else 1)
    # Numeric STEP_SIZE divides the requested span into equal intervals.
    intervals = span_seconds // interval_seconds
    params = dict(format="json", COMMAND=f"'{target}'", OBJ_DATA="'NO'", CENTER="'500@499'",
                  START_TIME=f"'{start}'", STOP_TIME=f"'{stop}'", STEP_SIZE=f"'{intervals}'",
                  EPHEM_TYPE="'VECTORS'", VEC_TABLE="'2'", REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'",
                  TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_CORR="'NONE'")
    with urlopen(HORIZONS + "?" + urlencode(params), timeout=45) as response:
        data = json.load(response)
    result = data.get("result", "")
    match = re.search(r"Target body name: (.+?)\s+\{source: ([^}]+)\}", result)
    if not match or target_name.lower() not in match[1].lower() or "$$SOE" not in result or "Center body name: Mars (499)" not in result:
        raise ValueError(f"{key}: unexpected target or missing ephemeris: {result[-350:]}")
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
        rows.append([round(value, 6) for value in vector])
    step_ms = interval_seconds * 1000
    expected_start = round(datetime.fromisoformat(start).replace(tzinfo=timezone.utc).timestamp() * 1000)
    expected_stop = round(datetime.fromisoformat(stop).replace(tzinfo=timezone.utc).timestamp() * 1000)
    nearest = min(range(len(rows)), key=lambda index: hypot(*rows[index][:3]))
    closest = hypot(*rows[nearest][:3])
    if (len(rows) < 30 or epochs[0] != expected_start or epochs[-1] != expected_stop or
        any(b - a != step_ms for a, b in zip(epochs, epochs[1:])) or not min_range < closest < max_range):
        raise ValueError(f"{key}: unexpected coverage or range {closest:.0f} km")
    print(key, match[2], len(rows), datetime.fromtimestamp(epochs[nearest] / 1000, timezone.utc), round(closest, 2), flush=True)
    return {"target": target, "solution": match[2], "start": epochs[0], "stepMs": step_ms, "nearest": nearest, "samples": rows}


def main():
    tracks = {track[0]: fetch(track) for track in TRACKS}
    path = ROOT / "src" / "missions" / "mars" / "mars-tracks.json"
    path.write_text(json.dumps(tracks, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
