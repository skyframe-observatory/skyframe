"""Cache Sun-centered ICRF state vectors for the comet and asteroid missions from JPL Horizons.

For every mission in MISSIONS this writes src/scene/bodies/small-body/<id>.json:

    { "craft": [[unix ms, x, y, z, vx, vy, vz], ...],          # kilometers and kilometers per second
      "targets": { "<key>": { "rows": [...], "physical": {...}, "closest": {...} } } }

The rows work with the cubic Hermite interpolation in src/telescopes/trajectory.ts, so spacing does not have to be even:
the spacecraft gets short steps in the days around each encounter and long steps in between. Each target body (comet or
asteroid) is sampled over its own window, so the app can draw it only while the data covers it.

"physical" is the target's published size, rotation, and orbit from the JPL Small-Body Database. "closest" is the
closest approach of the spacecraft to the target that the cached rows show, which the mission pages can be checked against.

Run it by hand: python scripts/cache-small-body-ephemeris.py [mission-id ...]
It is not part of the weekly Pages refresh: these are finished missions (or long-range plans) that rarely change.
Spacecraft that are still flying (Lucy, Psyche, Hera, OSIRIS-APEX, Hayabusa2) should be rebuilt after each major maneuver.
"""
import csv
from datetime import datetime, timedelta, timezone
import json
from math import acos, atan2, cos, degrees, hypot, isfinite, pi, radians, sin, sqrt
from pathlib import Path
import re
import sys
import time
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "scene" / "bodies" / "small-body"
HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"
SBDB = "https://ssd-api.jpl.nasa.gov/sbdb.api"
USER_AGENT = "SkyFrameObservatory/1.0 (small-body trajectory cache)"
AU_KM = 149_597_870.7
MINUTE = 60_000


def window(center, days, step_minutes):
    """A fine window around an encounter: (center, half-width in days, step in minutes)."""
    return (center, days, step_minutes)


# id, Horizons craft id, first and last sample, coarse step in hours, encounter windows, targets.
# A target is (key, small-body designation, first and last sample, step in hours, encounter label or None).
MISSIONS = [
    dict(id="deep-space-1", craft=-30, start="1998-10-24 18:00", stop="2001-12-18 00:00", step=12,
         fine=[window("1999-07-29 04:46", 1, 10), window("2001-09-22 22:30", 1, 10)],
         targets=[("braille", "9969", "1999-05-01", "1999-10-01", 24), ("borrelly", "19P", "2001-06-01", "2002-01-01", 24, "90000305")]),
    dict(id="stardust", craft=-29, start="1999-02-07 22:00", stop="2011-03-12 20:00", step=48,
         fine=[window("2002-11-02 04:50", 1, 10), window("2004-01-02 19:21", 1, 10), window("2006-01-15 09:00", 2, 20),
               window("2011-02-15 04:39", 1, 10)],
         targets=[("annefrank", "5535", "2002-08-01", "2003-02-01", 24), ("wild2", "81P", "2003-09-01", "2004-06-01", 24, "90000861"),
                  ("tempel1", "9P", "2010-10-01", "2011-06-01", 24, "90000191")]),
    dict(id="deep-impact", craft=-140, start="2005-01-12 19:30", stop="2013-08-08 00:00", step=48,
         fine=[window("2005-07-04 05:45", 1, 10), window("2010-11-04 14:00", 1, 10)],
         targets=[("tempel1", "9P", "2005-03-01", "2005-10-01", 24, "90000191"), ("hartley2", "103P", "2010-08-01", "2011-02-01", 24, "90000959")]),
    dict(id="rosetta", craft=-226, start="2004-03-02 10:00", stop="2016-09-30 10:00", step=48,
         fine=[window("2008-09-05 18:38", 1, 10), window("2010-07-10 15:45", 1, 10), window("2014-11-12 15:34", 1, 10)],
         dense=[("2014-05-01 00:00", "2016-09-30 10:00", 6)],
         targets=[("steins", "2867", "2008-06-01", "2008-12-01", 24), ("lutetia", "21", "2010-04-01", "2010-10-01", 24),
                  ("67p", "67P", "2014-01-01", "2016-10-01", 24, "90000702")]),
    dict(id="galileo", craft=-77, start="1989-10-19 02:00", stop="2003-09-21 18:00", step=72,
         fine=[window("1991-10-29 22:37", 1, 10), window("1993-08-28 16:52", 1, 10)],
         targets=[("gaspra", "951", "1991-07-01", "1992-01-31", 24), ("ida", "243", "1993-05-01", "1993-12-31", 24)]),
    dict(id="near-shoemaker", craft=-93, start="1996-02-19 03:00", stop="2001-02-12 20:00", step=48,
         fine=[window("1997-06-27 12:56", 1, 10), window("1998-12-23 18:00", 1, 10), window("2001-02-12 20:00", 1, 10)],
         dense=[("1999-12-01 00:00", "2001-02-12 20:00", 12)],
         targets=[("mathilde", "253", "1997-03-01", "1997-09-30", 24), ("eros", "433", "1998-10-01", "2001-03-01", 24)]),
    dict(id="hayabusa", craft=-130, start="2009-01-26 05:00", stop="2010-06-13 13:50", step=12, fine=[window("2010-06-13 13:00", 1, 5)],
         targets=[("itokawa", "25143", "2005-07-01", "2005-12-31", 24)]),
    dict(id="dawn", craft=-203, start="2007-09-27 13:00", stop="2018-11-01 00:00", step=48,
         fine=[window("2009-02-17 12:00", 2, 20)],
         dense=[("2011-05-01 00:00", "2012-10-01 00:00", 12), ("2015-01-01 00:00", "2018-11-01 00:00", 12)],
         targets=[("vesta", "4", "2011-03-01", "2012-11-01", 24), ("ceres", "1", "2014-12-01", "2018-11-02", 24)]),
    dict(id="hayabusa2", craft=-37, start="2014-12-03 07:00", stop="2026-12-31 00:00", step=48,
         fine=[window("2015-12-03 10:08", 2, 20), window("2018-06-27 12:00", 1, 20), window("2026-07-05 09:30", 0.5, 2)],
         dense=[("2018-06-01 00:00", "2019-12-01 00:00", 12), ("2020-12-04 00:00", "2020-12-07 00:00", 10)],
         targets=[("ryugu", "162173", "2018-03-01", "2020-01-31", 24), ("torifune", "98943", "2026-05-01", "2026-09-01", 6)]),
    dict(id="osiris-rex", craft=-64, start="2016-09-08 23:30", stop="2029-09-01 00:00", step=48,
         fine=[window("2017-09-22 16:52", 2, 20), window("2023-09-24 14:52", 1, 10)],
         dense=[("2018-11-01 00:00", "2021-06-01 00:00", 12), ("2023-09-10 00:00", "2023-09-30 00:00", 6)],
         targets=[("bennu", "101955", "2018-06-01", "2021-07-01", 24), ("apophis", "99942", "2028-06-01", "2029-09-01", 24)]),
    dict(id="lucy", craft=-49, start="2021-10-16 11:00", stop="2033-03-13 00:00", step=48,
         fine=[window("2023-11-01 17:55", 1, 10), window("2025-04-20 12:51", 1, 10), window("2027-08-12 12:00", 1, 10),
               window("2027-09-15 12:00", 1, 10), window("2028-04-18 12:00", 1, 10), window("2028-11-11 12:00", 1, 10),
               window("2033-03-02 12:00", 1, 10)],
         targets=[("dinkinesh", "152830", "2023-08-01", "2023-12-31", 24), ("donaldjohanson", "52246", "2025-02-01", "2025-07-01", 24),
                  ("eurybates", "3548", "2027-03-01", "2027-12-01", 48), ("polymele", "15094", "2027-06-01", "2028-01-01", 48),
                  ("leucus", "11351", "2028-01-01", "2028-08-01", 48), ("orus", "21900", "2028-08-01", "2029-03-01", 48),
                  ("patroclus", "617", "2032-09-01", "2033-03-13", 48)]),
    dict(id="dart", craft=-135, start="2021-11-24 07:20", stop="2022-09-26 23:14", step=12,
         fine=[window("2022-09-26 21:14", 0.1, 1)], dense=[("2022-09-26 17:14", "2022-09-26 23:14", 5)],
         targets=[("didymos", "65803", "2022-06-01", "2022-10-31", 12)]),
    dict(id="psyche", craft=-255, start="2023-10-13 16:00", stop="2029-02-27 00:00", step=48,
         fine=[window("2026-05-15 12:00", 2, 20)],
         targets=[("psyche", "16", "2023-10-01", "2029-10-01", 72)]),
    dict(id="hera", craft=-91, start="2024-10-07 16:30", stop="2027-01-12 00:00", step=24,
         fine=[window("2025-03-12 12:51", 2, 20)],
         targets=[("didymos", "65803", "2024-10-01", "2027-01-13", 24)]),
    dict(id="new-horizons", craft=-98, start="2018-06-01 00:00", stop="2019-12-31 00:00", step=24,
         fine=[window("2019-01-01 05:33", 1, 5)],
         targets=[("arrokoth", "486958", "2018-06-01", "2019-12-31", 24)]),
]

# Famous comets and asteroids that no spacecraft of ours visited. There is no craft (craft=None), and each target has a list of
# (first, last, step in hours) segments: a long coarse one, then fine ones over the encounters. "CAP" asks Horizons for the
# comet solution fitted to the apparition closest to now, which is the one that reproduces the famous passes best.
# Shoemaker-Levy 9 fragments: (letter, first, last). Impact times (UTC, at Jupiter; Earth saw them about 41 minutes later) were found
# by following each Horizons orbit until it reached Jupiter's equatorial radius. `last` is about 3 hours after the impact.
SL9_FRAGMENTS = [
    ("A", "1994-07-14 19:00", "1994-07-16 22:30"), ("C", "1994-07-15 06:00", "1994-07-17 09:30"),
    ("E", "1994-07-15 14:00", "1994-07-17 17:30"), ("G", "1994-07-16 07:00", "1994-07-18 10:00"),
    ("H", "1994-07-16 19:00", "1994-07-18 22:00"), ("K", "1994-07-17 09:00", "1994-07-19 12:45"),
    ("L", "1994-07-17 21:00", "1994-07-20 00:30"), ("N", "1994-07-18 10:00", "1994-07-20 12:45"),
    ("P2", "1994-07-18 14:00", "1994-07-20 17:45"), ("Q1", "1994-07-18 19:00", "1994-07-20 22:30"),
    ("Q2", "1994-07-18 19:00", "1994-07-20 22:00"), ("R", "1994-07-19 05:00", "1994-07-21 08:00"),
    ("S", "1994-07-19 14:00", "1994-07-21 17:30"), ("V", "1994-07-20 04:00", "1994-07-22 06:45"),
    ("W", "1994-07-20 07:00", "1994-07-22 10:30"),
]

OBJECTS = [
    dict(id="halley", craft=None, targets=[("halley", "1P", [("1909-01-01", "2070-01-01", 720), ("1910-03-01", "1910-07-01", 12),
                                                            ("1985-09-01", "1986-08-01", 12), ("2061-05-01", "2061-09-30", 12)])]),
    dict(id="hale-bopp", craft=None, targets=[("hale-bopp", "C/1995 O1", [("1993-06-01", "2030-01-01", 720), ("1996-10-01", "1997-09-01", 12)])]),
    dict(id="hyakutake", craft=None, targets=[("hyakutake", "C/1996 B2", [("1996-01-01", "1996-09-30", 12)])]),
    dict(id="mcnaught", craft=None, targets=[("mcnaught", "C/2006 P1", [("2006-08-01", "2007-06-30", 12)])]),
    dict(id="neowise", craft=None, targets=[("neowise", "C/2020 F3", [("2020-03-01", "2020-12-31", 12)])]),
    dict(id="tsuchinshan-atlas", craft=None, targets=[("tsuchinshan-atlas", "C/2023 A3", [("2024-01-01", "2025-03-01", 12)])]),
    dict(id="shoemaker-levy-9", craft=None, targets=[
        ("fragment-" + name.lower(), "D/1993 F2-" + name, [("1993-03-01", first, 24), (first, last, 1)], f"DES=D/1993 F2-{name};CAP")
        # The 15 fragments that made clear impacts. Each is cut a few hours after it hits Jupiter (the Horizons orbits end about
        # 5.5 hours after impact). "first" starts the hourly stretch two days before the impact.
        for name, first, last in SL9_FRAGMENTS]),
    dict(id="oumuamua", craft=None, targets=[("oumuamua", "1I", [("2017-08-01", "2030-01-01", 120), ("2017-09-01", "2017-12-31", 6)])]),
    dict(id="borisov", craft=None, targets=[("borisov", "2I", [("2019-08-01", "2030-01-01", 120), ("2019-11-01", "2020-02-28", 6)])]),
    dict(id="atlas-3i", craft=None, targets=[("atlas-3i", "3I", [("2025-06-01", "2030-01-01", 120), ("2025-09-15", "2026-02-28", 6)])]),
    dict(id="apophis", craft=None, targets=[("apophis", "99942", [("2004-06-01", "2036-01-01", 120), ("2029-04-12", "2029-04-14", 0.2)])]),
    dict(id="duende", craft=None, targets=[("duende", "367943", [("2012-06-01", "2014-06-01", 12), ("2013-02-14 12:00", "2013-02-16 12:00", 0.1)])]),
    dict(id="phaethon", craft=None, targets=[("phaethon", "3200", [("2017-09-01", "2018-03-31", 6), ("2017-12-15", "2017-12-18", 1)])]),
    dict(id="toutatis", craft=None, targets=[("toutatis", "4179", [("2012-09-01", "2013-02-01", 6), ("2012-12-11", "2012-12-14", 0.5)])]),
    # More famous comets and asteroids. A sungrazer needs minute-scale steps at perihelion, where it moves hundreds of km/s.
    dict(id="swift-tuttle", craft=None, targets=[("swift-tuttle", "109P", [
        ("1862-01-01", "2200-01-01", 2160), ("1862-04-01", "1863-01-01", 240), ("1992-08-01", "1993-05-01", 240), ("2126-03-01", "2126-12-01", 240),
        ("1862-06-01", "1862-10-01", 48), ("1992-09-01", "1993-01-01", 48), ("2126-05-01", "2126-09-01", 48)])]),
    dict(id="encke", craft=None, targets=[("encke", "2P", [("1995-01-01", "2030-01-01", 96), ("2013-10-20", "2013-12-20", 6)])]),
    dict(id="ikeya-seki", craft=None, targets=[("ikeya-seki", "C/1965 S1-A", [
        ("1965-08-01", "1966-04-01", 12), ("1965-10-10", "1965-11-01", 1), ("1965-10-20", "1965-10-22", 0.1)], "DES=C/1965 S1-A;CAP")]),
    dict(id="ison", craft=None, targets=[("ison", "C/2012 S1", [("2012-09-01", "2014-01-01", 12), ("2013-11-20", "2013-12-05", 0.25)])]),
    dict(id="great-comet-1811", craft=None, targets=[("great-comet-1811", "C/1811 F1", [("1811-03-01", "1812-12-31", 48), ("1811-08-01", "1811-11-01", 12)])]),
    dict(id="great-comet-1882", craft=None, targets=[("great-comet-1882", "C/1882 R1-A", [
        ("1882-06-01", "1883-12-31", 24), ("1882-09-10", "1882-09-25", 1), ("1882-09-16 12:00", "1882-09-17 12:00", 0.1)], "DES=C/1882 R1-A;CAP")]),
    dict(id="eros", craft=None, targets=[("eros", "433", [
        ("1898-08-01", "2060-12-31", 600), ("1931-01-14", "1931-02-15", 6), ("1975-01-08", "1975-02-08", 6), ("2012-01-16", "2012-02-16", 6),
        ("2056-01-08", "2056-02-09", 6)])]),
    dict(id="bennu", craft=None, targets=[("bennu", "101955", [
        ("1999-08-01", "2135-09-29", 480), ("1999-09-10", "1999-10-05", 2), ("2060-09-10", "2060-10-05", 2), ("2135-09-10", "2135-09-29", 2)])]),
    dict(id="vesta", craft=None, targets=[("vesta", "4", [("1807-03-01", "2100-01-01", 720)])]),
    # Dwarf planets. Horizons has the distant ones only for 1600 to 2500, so a few steps cover each of them.
    dict(id="ceres", craft=None, dwarf=True, targets=[("ceres", "1", [("1801-01-01", "2100-01-01", 1080)])]),
    dict(id="eris", craft=None, dwarf=True, targets=[("eris", "136199", [("1600-01-01", "2500-01-01", 17520)])],
         # Dysnomia: Horizons satellite solution, stored as an offset from Eris so the moon stays beside the drawn planet.
         moons=[dict(key="dysnomia", relative_to="eris", start="2000-01-01 00:00", stop="2029-12-31 18:00", step_hours=6,
                     horizons=("120136199", "920136199"),  # Horizons ends this solution on 2029-12-31
                     physical={"name": "Dysnomia", "diameter": "700 km", "albedo": "0.04"})]),
    dict(id="haumea", craft=None, dwarf=True, targets=[("haumea", "136108", [("1600-01-01", "2500-01-01", 8766)])],
         # Horizons no longer serves these IDs. The same JPL solution is the NAIF kernel named below.
         moons=[dict(key="hiiaka", relative_to="haumea", start="2000-01-01 00:00", stop="2029-12-31 18:00", step_hours=6,
                     spice=("120136108", "920136108"),
                     physical={"name": "Hiʻiaka", "diameter": "300 km"}),
                dict(key="namaka", relative_to="haumea", start="2000-01-01 00:00", stop="2029-12-31 18:00", step_hours=6,
                     spice=("220136108", "920136108"),
                     physical={"name": "Namaka", "diameter": "150 km"})]),
    dict(id="makemake", craft=None, dwarf=True, targets=[("makemake", "136472", [("1600-01-01", "2500-01-01", 8766)])]),
    dict(id="sedna", craft=None, dwarf=True, targets=[("sedna", "90377", [("1600-01-01", "2500-01-01", 17520)])]),
]
MISSIONS += OBJECTS


def get(url):
    for attempt in range(6):
        try:
            with urlopen(Request(url, headers={"User-Agent": USER_AGENT}), timeout=180) as response:
                return response.read()
        except HTTPError as error:
            if error.code not in (429, 503):
                raise
            time.sleep(8 * (attempt + 1))
    raise RuntimeError("rate limited: " + url)


def parse(text):
    return datetime.fromisoformat(text).replace(tzinfo=timezone.utc)


def horizons(target, start, stop, step_minutes):
    params = dict(
        format="json", COMMAND=f"'{target}'", OBJ_DATA="'NO'", CENTER="'500@10'", START_TIME=f"'{start}'", STOP_TIME=f"'{stop}'",
        STEP_SIZE=f"'{step_minutes} m'", EPHEM_TYPE="'VECTORS'", VEC_TABLE="'2'", REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'",
        TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_CORR="'NONE'",
    )
    result = json.loads(get(HORIZONS + "?" + urlencode(params))).get("result", "")
    if "$$SOE" not in result:
        raise ValueError(f"{target} {start}..{stop}: unexpected Horizons reply: {result[-400:]}")
    header, samples = result.split("$$SOE", 1)
    if "ICRF" not in header or "KM-S" not in header or "Sun" not in header:
        raise ValueError(f"{target}: expected Sun-centered ICRF kilometers")
    rows = {}
    for row in csv.reader(samples.split("$$EOE")[0].strip().splitlines(), skipinitialspace=True):
        text = row[1].strip().removeprefix("A.D. ")
        epoch = datetime.strptime(text, "%Y-%b-%d %H:%M:%S.%f")
        vector = [float(value) for value in row[2:8]]
        if len(vector) != 6 or not all(isfinite(value) for value in vector):
            raise ValueError(f"{target}: invalid vector")
        rows[round(epoch.replace(tzinfo=timezone.utc).timestamp() * 1000)] = vector
    return rows


def span(target, start, stop, step_minutes):
    """Fetch in chunks that stay well under the Horizons row limit."""
    cursor, end = parse(start), parse(stop)
    chunk = timedelta(minutes=min(step_minutes * 8000, 60 * 24 * 365 * 400))
    rows = {}
    while cursor < end:
        chunk_end = min(cursor + chunk, end)
        rows.update(horizons(target, cursor.strftime("%Y-%m-%d %H:%M"), chunk_end.strftime("%Y-%m-%d %H:%M"), step_minutes))
        cursor = chunk_end
    return rows


def distance(a, b):
    return hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])


def hermite(a, b, t):
    dt = (b[0] - a[0]) / 1000
    t2, t3 = t * t, t * t * t
    h00, h10, h01, h11 = 2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2
    return [h00 * a[1 + i] + h10 * dt * a[4 + i] + h01 * b[1 + i] + h11 * dt * b[4 + i] for i in range(3)]


def position(rows, epoch):
    """Hermite position from rows sorted by time, or None outside them."""
    if epoch < rows[0][0] or epoch > rows[-1][0]:
        return None
    low, high = 0, len(rows) - 1
    while high - low > 1:
        middle = (low + high) // 2
        if rows[middle][0] <= epoch:
            low = middle
        else:
            high = middle
    a, b = rows[low], rows[high]
    return hermite(a, b, (epoch - a[0]) / (b[0] - a[0])) if b[0] > a[0] else a[1:4]


def closest_approach(craft, target):
    """The sampled craft epoch nearest to the target, refined between samples by 60 s steps."""
    best = None
    for row in craft:
        place = position(target, row[0])
        if place is None:
            continue
        separation = distance(row[1:4], place)
        if best is None or separation < best[1]:
            best = (row[0], separation)
    if best is None:
        return None
    for epoch in range(best[0] - 600_000, best[0] + 600_000, 10_000):
        mine, theirs = position(craft, epoch), position(target, epoch)
        if mine is None or theirs is None:
            continue
        separation = distance(mine, theirs)
        if separation < best[1]:
            best = (epoch, separation)
    return {"epoch": best[0], "km": round(best[1], 1)}


def sbdb(designation):
    data = json.loads(get(SBDB + "?" + urlencode({"sstr": designation, "phys-par": 1})))
    if "object" not in data:
        raise ValueError(f"{designation}: {data}")
    physical = {}
    for item in data.get("phys_par", []):
        if item["name"] in ("diameter", "extent", "rot_per", "albedo", "H", "spec_B", "spec_T", "GM", "density"):
            physical[item["name"]] = item["value"] + (" " + item["units"] if item.get("units") else "")
    for item in data.get("orbit", {}).get("elements", []):
        if item["name"] in ("a", "e", "i", "per", "q", "ad", "om", "w", "ma", "n", "tp"):
            physical["orbit_" + item["name"]] = item["value"]
    physical["orbit_epoch"] = data.get("orbit", {}).get("epoch", "")
    physical["name"] = data["object"]["fullname"]
    physical["kind"] = data["object"]["kind"]
    return data["object"]["spkid"], physical


def rounded(by_epoch):
    return [[stamp, *[round(value, 1) for value in by_epoch[stamp][:3]], *[round(value, 6) for value in by_epoch[stamp][3:]]]
            for stamp in sorted(by_epoch)]


KERNELS = ROOT / ".cache" / "naif"
HAUMEA_KERNEL = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/tno/tnosat_v001b_20136108_jpl110_20221014.bsp"
LEAP_SECONDS = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/lsk/naif0012.tls"


def kernel(url):
    KERNELS.mkdir(parents=True, exist_ok=True)
    path = KERNELS / url.rsplit("/", 1)[1]
    if not path.exists():
        print("downloading", path.name, flush=True)
        path.write_bytes(get(url))
    return path


def moon_epochs(moon):
    cursor, end = parse(moon["start"]), parse(moon["stop"])
    step = timedelta(hours=moon["step_hours"])
    while cursor <= end:
        yield cursor
        cursor += step


def cache_moon(moon):
    """Moon state relative to its dwarf planet, in the same ICRF kilometers the other rows use."""
    by_epoch = {}
    if "horizons" in moon:
        moon_id, parent_id = moon["horizons"]
        start, stop = moon["start"], moon["stop"]
        minutes = moon["step_hours"] * 60
        moons, parents = span(moon_id, start, stop, minutes), span(parent_id, start, stop, minutes)
        for stamp, state in moons.items():
            parent = parents.get(stamp)
            if parent is None:
                raise ValueError(f"{moon['key']}: no parent sample at {stamp}")
            by_epoch[stamp] = [value - offset for value, offset in zip(state, parent)]
    else:
        import spiceypy
        spiceypy.furnsh(str(kernel(LEAP_SECONDS)))
        spiceypy.furnsh(str(kernel(HAUMEA_KERNEL)))
        moon_id, parent_id = moon["spice"]
        for moment in moon_epochs(moon):
            et = spiceypy.utc2et(moment.strftime("%Y-%m-%dT%H:%M:%S"))
            state, _ = spiceypy.spkezr(moon_id, et, "J2000", "NONE", parent_id)
            by_epoch[round(moment.timestamp() * 1000)] = list(state)
        spiceypy.kclear()
    rows = rounded(by_epoch)
    separations = [hypot(row[1], row[2], row[3]) for row in rows]
    print("  ", moon["key"], len(rows), "rows", f"{min(separations):,.0f}–{max(separations):,.0f} km from the parent", flush=True)
    return {"rows": rows, "physical": moon["physical"], "relativeTo": moon["relative_to"]}


def cache(mission):
    if mission["craft"] is None:
        craft = []
    else:
        rows = span(mission["craft"], mission["start"], mission["stop"], mission["step"] * 60)
        print(mission["id"], "coarse", len(rows), flush=True)
        start, stop = parse(mission["start"]), parse(mission["stop"])
        for first, last, step in mission.get("dense", []):
            rows.update(span(mission["craft"], first, last, step * 60))
        for center, days, minutes in mission["fine"]:
            middle = parse(center)
            first, last = max(middle - timedelta(days=days), start), min(middle + timedelta(days=days), stop)
            if first < last:
                rows.update(span(mission["craft"], first.strftime("%Y-%m-%d %H:%M"), last.strftime("%Y-%m-%d %H:%M"), minutes))
        craft = rounded(rows)
    result = {"craft": craft, "targets": {}}
    for key, designation, *rest in mission["targets"]:
        # Either (first, last, hours, [command]) for one stretch, or ([(first, last, hours), ...], [command]).
        if isinstance(rest[0], list):
            segments, override = rest[0], rest[1:]
        else:
            segments, override = [(rest[0], rest[1], rest[2])], rest[3:]
        try:
            spkid, physical = sbdb(designation)
        except Exception as error:
            if not override:
                raise
            print("   no Small-Body Database entry for", designation, str(error)[:60], flush=True)
            spkid, physical = "", {"name": designation, "kind": "cu"}
        command = override[0] if override else (f"DES={spkid};" if len(spkid) == 8 and spkid[0] in "25"
                                                else f"DES={designation};CAP" if physical.get("kind", "").startswith("c") else spkid)
        by_epoch = {}
        for first, last, hours in segments:
            by_epoch.update(span(command, first, last, max(1, round(hours * 60))))
        target_rows = rounded(by_epoch)
        print("  ", key, len(target_rows), "rows", flush=True)
        entry = {"rows": target_rows, "physical": physical}
        close = closest_approach(craft, target_rows)
        if close:
            entry["closest"] = close
            when = datetime.fromtimestamp(close["epoch"] / 1000, timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
            print("  ", key, physical["name"], "spk", spkid, "closest", when, f"{close['km']:,.0f} km", flush=True)
        result["targets"][key] = entry
        time.sleep(1)
    for moon in mission.get("moons", []):
        result["targets"][moon["key"]] = cache_moon(moon)
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / (mission["id"] + ".json")
    path.write_text(json.dumps(result, separators=(",", ":")) + "\n", encoding="utf-8")
    print("wrote", path.name, path.stat().st_size, "bytes", len(craft), "craft rows", flush=True)


REFERENCE_EPOCH = datetime(2026, 1, 1, tzinfo=timezone.utc).timestamp() * 1000
SUN_GM = 132_712_440_041.939  # km^3/s^2
OBLIQUITY = radians(84381.448 / 3600)


PLANET_GM = 167_279_000  # km^3/s^2: the planets' share of the mass the distant bodies orbit, with the Sun, around the system's barycenter


def sun_barycentric(epoch_ms):
    """The Sun's state relative to the solar system's barycenter in the same frame, as [x, y, z, vx, vy, vz] in km and km/s."""
    moment = datetime.fromtimestamp(epoch_ms / 1000, timezone.utc)
    params = dict(
        format="json", COMMAND="'10'", OBJ_DATA="'NO'", CENTER="'500@0'", START_TIME=f"'{moment:%Y-%m-%d %H:%M}'",
        STOP_TIME=f"'{moment + timedelta(minutes=2):%Y-%m-%d %H:%M}'", STEP_SIZE="'1 m'", EPHEM_TYPE="'VECTORS'", VEC_TABLE="'2'",
        REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'", TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_CORR="'NONE'")
    result = json.loads(get(HORIZONS + "?" + urlencode(params)))["result"]
    first = next(csv.reader(result.split("$$SOE", 1)[1].strip().splitlines()[:1], skipinitialspace=True))
    return [float(value) for value in first[2:8]]


def osculating(row, barycentric=False):
    """Classical orbital elements in the J2000 ecliptic (angles in degrees, a in AU) from a Sun-centered ICRF state vector.

    The distant bodies need the barycentric version: measured from the Sun, whose own motion about the barycenter is a few
    hundred meters per second, a body at hundreds of AU gets an orbit that is visibly too wide.
    """
    cos_e, sin_e = cos(OBLIQUITY), sin(OBLIQUITY)
    gm = SUN_GM
    if barycentric:
        sun = sun_barycentric(row[0])
        row = [row[0], *[value + offset for value, offset in zip(row[1:7], sun)]]
        gm = SUN_GM + PLANET_GM

    def ecliptic(vector):
        return [vector[0], vector[1] * cos_e + vector[2] * sin_e, -vector[1] * sin_e + vector[2] * cos_e]

    def cross(a, b):
        return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

    r, v = ecliptic(row[1:4]), ecliptic(row[4:7])
    distance_km, speed2 = hypot(*r), sum(x * x for x in v)
    h = cross(r, v)
    h_length = hypot(*h)
    e_vector = [c / gm - x / distance_km for c, x in zip(cross(v, h), r)]
    e = hypot(*e_vector)
    a = 1 / (2 / distance_km - speed2 / gm)
    inclination = acos(h[2] / h_length)
    node = atan2(h[0], -h[1]) % (2 * pi)
    n_vector = [-h[1], h[0], 0]
    perihelion = acos(max(-1, min(1, sum(x * y for x, y in zip(n_vector, e_vector)) / (hypot(*n_vector) * e))))
    if e_vector[2] < 0:
        perihelion = 2 * pi - perihelion
    true = acos(max(-1, min(1, sum(x * y for x, y in zip(e_vector, r)) / (e * distance_km))))
    if sum(x * y for x, y in zip(r, v)) < 0:
        true = 2 * pi - true
    eccentric = 2 * atan2(sqrt(1 - e) * sin(true / 2), sqrt(1 + e) * cos(true / 2))
    mean = (eccentric - e * sin(eccentric)) % (2 * pi)
    return dict(a=round(a / AU_KM, 4), e=round(e, 5), i=round(degrees(inclination), 4), om=round(degrees(node), 4), w=round(degrees(perihelion), 4),
                ma=round(degrees(mean), 4), epoch=round(row[0] / 86_400_000 + 2_440_587.5, 3))


def write_dwarf_orbits():
    """The Kepler elements of every dwarf planet, small enough to load with the app: they draw the Orbits panel's dwarf planet orbits."""
    elements = {}
    for mission in MISSIONS:
        if not mission.get("dwarf"):
            continue
        path = OUT / (mission["id"] + ".json")
        if not path.exists():
            continue
        rows = json.loads(path.read_text(encoding="utf-8"))["targets"][mission["targets"][0][0]]["rows"]
        # The Small-Body Database rounds these elements, so they come from the Horizons state vector nearest the start of 2026.
        row = min(rows, key=lambda item: abs(item[0] - REFERENCE_EPOCH))
        elements[mission["id"]] = osculating(row, barycentric=mission["id"] != "ceres")
    target = ROOT / "src" / "scene" / "bodies" / "dwarf-orbits.json"
    target.write_text(json.dumps(elements, indent=1) + "\n", encoding="utf-8")
    print("wrote", target.name, list(elements), flush=True)


def main():
    wanted = set(sys.argv[1:])
    for mission in MISSIONS:
        if wanted and mission["id"] not in wanted:
            continue
        try:
            cache(mission)
        except Exception as error:  # keep going so one bad id does not lose the others
            print("FAILED", mission["id"], error, flush=True)
    write_dwarf_orbits()


if __name__ == "__main__":
    main()




