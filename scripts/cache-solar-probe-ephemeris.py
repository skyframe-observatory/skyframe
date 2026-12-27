"""Cache Sun-centered ICRF state vectors for Parker Solar Probe and Solar Orbiter from JPL Horizons.

Rows are [Unix ms, x, y, z, vx, vy, vz] in kilometers and kilometers per second, like the Voyager files.
Spacing is not uniform: the app interpolates with cubic Hermite polynomials, which need short steps only where the
orbit bends fast.

* Parker Solar Probe moves at up to about 190 km/s at perihelion, so it gets 6 hour steps, and 1 hour steps within
  3 days of each perihelion (found from a first coarse pass).
* Solar Orbiter is much slower, so 12 hour steps are enough.

The script then checks the interpolation against Horizons itself: it asks for samples halfway between the stored ones
and reports the worst position error. It also prints each spacecraft's closest approaches to Venus and Earth, which
the mission pages quote, so the dates in the app can be checked against the data.

Horizons stops predicting Parker Solar Probe in December 2030 and Solar Orbiter in November 2030.
Run it by hand (python scripts/cache-solar-probe-ephemeris.py), like the Voyager cache. It is not part of the weekly
Pages refresh. Pass --craft solar-orbiter to rebuild only that file after a flyby.
"""
import argparse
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
# key, Horizons id, name, first sample, last sample, coarse step in hours, fine step window (days) or None
CRAFT = (
    ("parker-solar-probe", -96, "Parker Solar Probe", "2018-08-12 09:00", "2030-12-01 00:00", 6, 3),
    ("solar-orbiter", -144, "Solar Orbiter", "2020-02-10 12:00", "2030-11-01 00:00", 12, None),
)
USER_AGENT = "SkyFrameObservatory/1.0 (solar probe trajectory cache)"


def get(url):
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=120) as response:
        return response.read()


def horizons(target, name, start, stop, step, center="500@10", check_center="Sun"):
    params = dict(
        format="json", COMMAND=f"'{target}'", OBJ_DATA="'NO'", CENTER=f"'{center}'",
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
    if "ICRF" not in header or "KM-S" not in header or check_center not in header:
        raise ValueError(f"{name}: expected {check_center}-centered ICRF kilometers")
    rows = []
    for row in csv.reader(samples.split("$$EOE")[0].strip().splitlines(), skipinitialspace=True):
        epoch = datetime.strptime(row[1].strip().removeprefix("A.D. "), "%Y-%b-%d %H:%M:%S.%f")
        stamp = round(epoch.replace(tzinfo=timezone.utc).timestamp() * 1000)
        vector = [float(value) for value in row[2:8]]
        if len(vector) != 6 or not all(isfinite(value) for value in vector):
            raise ValueError(f"{name}: invalid state vector")
        rows.append((stamp, vector))
    return match[2], rows


def fetch_span(target, name, start, stop, step_hours, center="500@10", check_center="Sun"):
    """Fetch in chunks that stay well under the Horizons row limit."""
    cursor = datetime.fromisoformat(start).replace(tzinfo=timezone.utc)
    end = datetime.fromisoformat(stop).replace(tzinfo=timezone.utc)
    chunk = timedelta(hours=step_hours * 8000)
    by_epoch, solution = {}, None
    while cursor < end:
        chunk_end = min(cursor + chunk, end)
        solution, rows = horizons(target, name, cursor.strftime("%Y-%b-%d %H:%M"), chunk_end.strftime("%Y-%b-%d %H:%M"),
                                  f"{step_hours * 60} m", center, check_center)
        for stamp, vector in rows:
            by_epoch[stamp] = vector
        cursor = chunk_end
    return solution, by_epoch


def distance(vector):
    return hypot(*vector[:3])


def perihelia(by_epoch):
    """Epochs of local minima in Sun distance."""
    stamps = sorted(by_epoch)
    found = []
    for before, here, after in zip(stamps, stamps[1:], stamps[2:]):
        if distance(by_epoch[here]) < distance(by_epoch[before]) and distance(by_epoch[here]) <= distance(by_epoch[after]):
            found.append(here)
    return found


def hermite(a, b, t):
    """Cubic Hermite position between two rows, like src/telescopes/trajectory.ts."""
    dt = (b[0] - a[0]) / 1000
    t2, t3 = t * t, t * t * t
    h00, h10, h01, h11 = 2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2
    return [h00 * a[1 + i] + h10 * dt * a[4 + i] + h01 * b[1 + i] + h11 * dt * b[4 + i] for i in range(3)]


def interpolation_check(key, target, name, samples):
    """Compare Hermite midpoints with Horizons. Midpoints are the worst case for the stored spacing."""
    worst = (0.0, None)
    by_epoch = {row[0]: row for row in samples}
    # Check windows around the five closest perihelia plus a spread of ordinary dates.
    perihelion = perihelia({row[0]: row[1:] for row in samples})
    closest = sorted(perihelion, key=lambda stamp: distance(by_epoch[stamp][1:]))[:5]
    probes = list(closest) + [samples[len(samples) * k // 6][0] for k in range(1, 6)]
    for stamp in probes:
        index = next(i for i, row in enumerate(samples) if row[0] == stamp)
        for i in range(max(1, index - 6), min(len(samples) - 1, index + 6)):
            a, b = samples[i], samples[i + 1]
            middle = (a[0] + b[0]) // 2
            when = datetime.fromtimestamp(middle / 1000, timezone.utc).strftime("%Y-%b-%d %H:%M:%S")
            _, reference = horizons(target, name, when, (datetime.fromtimestamp(middle / 1000 + 60, timezone.utc)
                                                         ).strftime("%Y-%b-%d %H:%M:%S"), "1 m")
            expected = next(vector for stamp, vector in reference if abs(stamp - middle) < 1000)
            error = hypot(*[p - q for p, q in zip(hermite(a, b, (middle - a[0]) / (b[0] - a[0])), expected[:3])])
            if error > worst[0]:
                worst = (error, when)
    print(key, f"worst midpoint error {worst[0]:.1f} km at {worst[1]} UTC", flush=True)
    return worst[0]


# Only real flybys: they pass within about 15,000 km of the planet's center, so this leaves out distant passes.
PLANETS = (("Venus", "500@299", 200_000), ("Earth", "500@399", 200_000))


def encounters(target, name, samples):
    """Closest approaches to Venus and Earth, found in a planet-centered pass and refined to the minute."""
    start = datetime.fromtimestamp(samples[0][0] / 1000, timezone.utc).strftime("%Y-%m-%d %H:%M")
    stop = datetime.fromtimestamp(samples[-1][0] / 1000, timezone.utc).strftime("%Y-%m-%d %H:%M")
    for label, center, threshold in PLANETS:
        _, coarse = fetch_span(target, name, start, stop, 6, center, label)
        stamps = sorted(coarse)
        for before, here, after in zip(stamps, stamps[1:], stamps[2:]):
            if not (distance(coarse[here]) < threshold and distance(coarse[here]) < distance(coarse[before])
                    and distance(coarse[here]) <= distance(coarse[after])):
                continue
            first = datetime.fromtimestamp(here / 1000 - 86_400, timezone.utc).strftime("%Y-%b-%d %H:%M")
            last = datetime.fromtimestamp(here / 1000 + 86_400, timezone.utc).strftime("%Y-%b-%d %H:%M")
            _, fine = horizons(target, name, first, last, "1 m", center, label)
            stamp, vector = min(fine, key=lambda item: distance(item[1]))
            when = datetime.fromtimestamp(stamp / 1000, timezone.utc).strftime("%Y-%m-%d %H:%M")
            print("  ", label, when, f"{distance(vector):,.0f} km from the planet's center", flush=True)


def cache_craft(key, target, name, start, stop, coarse_hours, window_days):
    solution, coarse = fetch_span(target, name, start, stop, coarse_hours)
    print(key, solution, "coarse rows", len(coarse), flush=True)
    by_epoch = dict(coarse)
    if window_days:
        fine_hours = 1
        for stamp in perihelia(coarse):
            lo = datetime.fromtimestamp(stamp / 1000, timezone.utc).replace(minute=0, second=0, microsecond=0)
            span = timedelta(days=window_days)
            window_start = max(lo - span, datetime.fromisoformat(start).replace(tzinfo=timezone.utc))
            window_stop = min(lo + span, datetime.fromisoformat(stop).replace(tzinfo=timezone.utc))
            _, rows = fetch_span(target, name, window_start.strftime("%Y-%m-%d %H:%M"),
                                 window_stop.strftime("%Y-%m-%d %H:%M"), fine_hours)
            by_epoch.update(rows)
        print(key, "with perihelion windows", len(by_epoch), flush=True)
    stamps = sorted(by_epoch)
    gaps = [b - a for a, b in zip(stamps, stamps[1:])]
    if min(gaps) < HOUR or max(gaps) > coarse_hours * HOUR:
        raise ValueError(f"{key}: unexpected spacing {min(gaps)} to {max(gaps)} ms")
    samples = [[stamp, *[round(value, 3) for value in by_epoch[stamp]]] for stamp in stamps]
    early = distance(samples[0][1:]) / AU_KM
    if not 0.9 < early < 1.2:
        raise ValueError(f"{key}: first sample is {early:.3f} AU from the Sun, expected about 1")
    path = ROOT / "src" / "scene" / "bodies" / f"{key}-ephemeris.json"
    path.write_text(json.dumps(samples, separators=(",", ":")) + "\n", encoding="utf-8")
    print("wrote", path, path.stat().st_size, "bytes", len(samples), "rows", flush=True)
    return samples


def main():
    parser = argparse.ArgumentParser(description="Cache Parker Solar Probe and Solar Orbiter Horizons trajectories.")
    parser.add_argument("--craft", choices=[item[0] for item in CRAFT], help="rebuild only this spacecraft")
    parser.add_argument("--skip-check", action="store_true", help="skip the Horizons midpoint interpolation check")
    args = parser.parse_args()
    for craft in CRAFT:
        key, target, name = craft[:3]
        if args.craft and key != args.craft:
            continue
        samples = cache_craft(*craft)
        if not args.skip_check:
            interpolation_check(key, target, name, samples)
        print(key, "planet encounters", flush=True)
        encounters(target, name, samples)
        found = sorted(perihelia({row[0]: row[1:] for row in samples}))
        print(key, "perihelia", len(found))
        for stamp in found:
            when = datetime.fromtimestamp(stamp / 1000, timezone.utc).strftime("%Y-%m-%d %H:%M")
            row = next(r for r in samples if r[0] == stamp)
            print("  ", when, f"{distance(row[1:]) / AU_KM:.4f} AU", f"{hypot(*row[4:7]):.1f} km/s")


if __name__ == "__main__":
    main()
