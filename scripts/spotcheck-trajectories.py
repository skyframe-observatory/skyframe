"""Spot-check bundled spacecraft vectors against live Horizons / NASA OEM."""
from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
import csv
import json
import math
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"


def hermite(a, b, t):
    step = (b[0] - a[0]) / 1000
    t2 = t * t
    t3 = t2 * t
    return [
        (2 * t3 - 3 * t2 + 1) * a[axis]
        + (t3 - 2 * t2 + t) * step * a[axis + 3]
        + (-2 * t3 + 3 * t2) * b[axis]
        + (t3 - t2) * step * b[axis + 3]
        for axis in (1, 2, 3)
    ]


def interpolate(samples, now_ms):
    i = 0
    while i < len(samples) and samples[i][0] < now_ms:
        i += 1
    if i == 0 or i >= len(samples):
        return None, "outside coverage"
    a, b = samples[i - 1], samples[i]
    t = (now_ms - a[0]) / (b[0] - a[0])
    if len(a) >= 7 and len(b) >= 7:
        return hermite(a, b, t), None
    return [a[j] + (b[j] - a[j]) * t for j in range(1, 4)], None


def fetch_horizons_rows(command, center, start, stop, step="'1 m'"):
    params = dict(
        format="json",
        COMMAND=f"'{command}'",
        OBJ_DATA="'NO'",
        EPHEM_TYPE="'VECTORS'",
        CENTER=f"'{center}'",
        START_TIME=f"'{start}'",
        STOP_TIME=f"'{stop}'",
        STEP_SIZE=step,
        REF_PLANE="'FRAME'",
        REF_SYSTEM="'ICRF'",
        TIME_TYPE="'UT'",
        OUT_UNITS="'KM-S'",
        CSV_FORMAT="'YES'",
        VEC_TABLE="'2'",
    )
    with urlopen(HORIZONS + "?" + urlencode(params), timeout=60) as response:
        payload = json.load(response)
    result = payload.get("result", "")
    if "$$SOE" not in result:
        raise ValueError(payload.get("error") or "no SOE")
    table = result.split("$$SOE", 1)[1].split("$$EOE", 1)[0].strip().splitlines()
    rows = []
    for fields in csv.reader(table):
        jd = float(fields[0])
        ms = (jd - 2440587.5) * 86400000
        rows.append([ms, *(float(x) for x in fields[2:8])])
    return rows


def coverage(samples):
    start = datetime.fromtimestamp(samples[0][0] / 1000, timezone.utc).date()
    end = datetime.fromtimestamp(samples[-1][0] / 1000, timezone.utc).date()
    return f"{start} → {end}"


def check(
    name,
    samples,
    command,
    center="500@399",
    step="'1 m'",
    window_minutes=2,
    tolerance_km=25,
    epoch=None,
):
    now = epoch or datetime.now(timezone.utc)
    now_ms = now.timestamp() * 1000
    start = (now - timedelta(minutes=window_minutes)).strftime("%Y-%m-%d %H:%M")
    stop = (now + timedelta(minutes=window_minutes)).strftime("%Y-%m-%d %H:%M")
    live_rows = fetch_horizons_rows(command, center, start, stop, step=step)
    if len(live_rows) < 2:
        print(f"{name}: FAIL (live Horizons returned fewer than 2 samples)")
        return False
    # Compare at a live sample epoch so LEO motion does not dominate the residual.
    live = min(live_rows, key=lambda row: abs(row[0] - now_ms))
    epoch_ms = live[0]
    bundled, err = interpolate(samples, epoch_ms)
    if err:
        print(f"{name}: FAIL ({err})")
        return False
    error = math.hypot(*(bundled[i] - live[i + 1] for i in range(3)))
    ok = error <= tolerance_km
    label = "historical" if epoch else "current"
    print(
        f"{name}/{label}: {'OK' if ok else 'FAIL'} error_km={error:.3f} tol_km={tolerance_km} "
        f"epoch_offset_s={(epoch_ms - now_ms) / 1000:.1f} coverage={coverage(samples)} "
        f"frame=ICRF units=km"
    )
    return ok


def check_iss(samples, tolerance_km=25, epoch=None):
    now = epoch or datetime.now(timezone.utc)
    now_ms = now.timestamp() * 1000
    with urlopen(
        "https://nasa-public-data.s3.amazonaws.com/iss-coords/current/ISS_OEM/ISS.OEM_J2K_EPH.txt",
        timeout=45,
    ) as response:
        text = response.read(3_000_000).decode("utf-8")
    live_rows = []
    for line in text.splitlines():
        if line[:4].isdigit() and line[4:5] == "-" and len(line.split()) == 7:
            stamp, *vector = line.split()
            ms = round(datetime.fromisoformat(stamp).replace(tzinfo=timezone.utc).timestamp() * 1000)
            live_rows.append([ms, *(float(v) for v in vector)])
    live, err = interpolate(live_rows, now_ms)
    if err:
        print(f"iss: FAIL (live OEM {err})")
        return False
    bundled, err = interpolate(samples, now_ms)
    if err:
        print(f"iss: FAIL ({err})")
        return False
    error = math.hypot(*(bundled[i] - live[i] for i in range(3)))
    ok = error <= tolerance_km
    label = "historical" if epoch else "current"
    print(
        f"iss/{label}: {'OK' if ok else 'FAIL'} error_km={error:.3f} tol_km={tolerance_km} "
        f"vs=NASA_OEM coverage={coverage(samples)} frame=EME2000/ICRF units=km"
    )
    return ok


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--current-only", action="store_true", help="Use current epochs for scheduled checks")
    args = parser.parse_args()
    tel = json.loads((ROOT / "src/telescopes/telescope-ephemerides.json").read_text())
    roman = json.loads((ROOT / "src/telescopes/roman-data.json").read_text())["current"]
    iss = json.loads((ROOT / "src/telescopes/iss-orbit.json").read_text())
    road = json.loads((ROOT / "src/scene/bodies/roadster-ephemeris.json").read_text())
    v1 = json.loads((ROOT / "src/scene/bodies/voyager-1-ephemeris.json").read_text())

    if args.current_only:
        checks = [
            ("hubble", tel["hubble"], -48, "500@399", "'1 m'", 2, 5),
            ("webb", tel["webb"], -170, "500@399", "'1 m'", 2, 25),
            ("roman", roman, -211, "500@399", "'1 m'", 2, 25),
            ("chandra", tel["chandra"], -151, "500@399", "'5 m'", 30, 50),
            ("euclid", tel["euclid"], -680, "500@399", "'1 m'", 2, 25),
            ("tess", tel["tess"], -95, "500@399", "'1 m'", 2, 25),
            ("spitzer", tel["spitzer"], -79, "500@399", "'1 m'", 2, 50),
            ("gaia", tel["gaia"], -139479, "500@399", "'1 m'", 2, 50),
            ("kepler", tel["kepler"], -227, "500@399", "'1 m'", 2, 50),
            ("roadster", road, -143205, "500@10", "'1 h'", 360, 1000),
            ("voyager-1", v1, -31, "500@10", "'1 d'", 2160, 2000),
        ]
        for name, target in (("voyager-2", -32), ("parker-solar-probe", -96),
                             ("solar-orbiter", -144), ("europa-clipper", -159), ("juice", -28)):
            path = ROOT / "src/scene/bodies" / (name + "-ephemeris.json")
            if path.exists():
                checks.append((name, json.loads(path.read_text()), target, "500@10", "'1 h'", 360, 2000))
        results = []
        for entry in checks:
            try:
                results.append(check(*entry))
            except (OSError, ValueError, KeyError) as error:
                print(f"{entry[0]}: live verification unavailable ({type(error).__name__})")
                results.append(False)
        try:
            results.append(check_iss(iss, tolerance_km=5))
        except (OSError, ValueError, KeyError) as error:
            print(f"ISS: live verification unavailable ({type(error).__name__})")
            results.append(False)
        print(f"{sum(results)}/{len(results)} current checks passed")
        raise SystemExit(0 if all(results) else 1)

    # Mid-coverage historical epochs (UTC) for path/marker alignment checks.
    historical = {
        "hubble": datetime(2026, 12, 16, 12, 0, tzinfo=timezone.utc),
        "webb": datetime(2026, 12, 20, 0, 0, tzinfo=timezone.utc),
        "roman": datetime(2026, 12, 20, 0, 0, tzinfo=timezone.utc),
        "chandra": datetime(2026, 12, 18, 0, 0, tzinfo=timezone.utc),
        "euclid": datetime(2026, 12, 20, 0, 0, tzinfo=timezone.utc),
        "tess": datetime(2026, 12, 20, 0, 0, tzinfo=timezone.utc),
        "spitzer": datetime(2026, 12, 20, 0, 0, tzinfo=timezone.utc),
        "gaia": datetime(2026, 12, 30, 0, 0, tzinfo=timezone.utc),
        "kepler": datetime(2026, 12, 30, 0, 0, tzinfo=timezone.utc),
        "iss": datetime(2026, 12, 16, 12, 0, tzinfo=timezone.utc),
        "roadster": datetime(2020, 1, 1, 0, 0, tzinfo=timezone.utc),
        "voyager-1": datetime(2012, 8, 25, 0, 0, tzinfo=timezone.utc),
    }

    results = [
        check("hubble", tel["hubble"], -48, tolerance_km=5),
        check("hubble", tel["hubble"], -48, tolerance_km=5, epoch=historical["hubble"]),
        check("webb", tel["webb"], -170, tolerance_km=25),
        check("webb", tel["webb"], -170, tolerance_km=25, epoch=historical["webb"]),
        check("roman", roman, -211, tolerance_km=25),
        check("roman", roman, -211, tolerance_km=25, epoch=historical["roman"]),
        check("chandra", tel["chandra"], -151, step="'5 m'", window_minutes=30, tolerance_km=50),
        check(
            "chandra",
            tel["chandra"],
            -151,
            step="'5 m'",
            window_minutes=30,
            tolerance_km=50,
            epoch=historical["chandra"],
        ),
        check("euclid", tel["euclid"], -680, tolerance_km=25),
        check("euclid", tel["euclid"], -680, tolerance_km=25, epoch=historical["euclid"]),
        check("tess", tel["tess"], -95, tolerance_km=25),
        check("tess", tel["tess"], -95, tolerance_km=25, epoch=historical["tess"]),
        check("spitzer", tel["spitzer"], -79, tolerance_km=50),
        check("spitzer", tel["spitzer"], -79, tolerance_km=50, epoch=historical["spitzer"]),
        check("gaia", tel["gaia"], -139479, tolerance_km=50),
        check("gaia", tel["gaia"], -139479, tolerance_km=50, epoch=historical["gaia"]),
        check("kepler", tel["kepler"], -227, tolerance_km=50),
        check("kepler", tel["kepler"], -227, tolerance_km=50, epoch=historical["kepler"]),
        check_iss(iss, tolerance_km=5),
        check_iss(iss, tolerance_km=5, epoch=historical["iss"]),
        check(
            "roadster",
            road,
            -143205,
            "500@10",
            step="'1 h'",
            window_minutes=6 * 60,
            tolerance_km=1000,
        ),
        check(
            "roadster",
            road,
            -143205,
            "500@10",
            step="'1 h'",
            window_minutes=6 * 60,
            tolerance_km=1000,
            epoch=historical["roadster"],
        ),
        check(
            "voyager-1",
            v1,
            -31,
            "500@10",
            step="'1 d'",
            window_minutes=36 * 60,
            tolerance_km=2000,
        ),
        check(
            "voyager-1",
            v1,
            -31,
            "500@10",
            step="'1 d'",
            window_minutes=36 * 60,
            tolerance_km=2000,
            epoch=historical["voyager-1"],
        ),
    ]
    failed = sum(not ok for ok in results)
    print(f"{len(results) - failed}/{len(results)} checks passed")
    raise SystemExit(1 if failed else 0)


if __name__ == "__main__":
    main()
