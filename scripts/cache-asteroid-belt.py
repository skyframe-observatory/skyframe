"""Cache real orbital elements for the brightest asteroids, for the Asteroid belt and Kuiper belt toggles.

Writes src/scene/bodies/asteroid-belt.json:

    { "source": ..., "groups": { "belt": [[a, e, i, om, w, ma, epochJD], ...], "trojans": ..., "kuiper": ... } }

a is in AU, the angles are degrees (ecliptic J2000), and epochJD is the Julian date of the mean anomaly ma. The app moves each
object along its own Kepler orbit to the scene clock, so the belt is where those asteroids really are on any date.
The lists are the intrinsically brightest (largest) objects, not every known asteroid: there are over a million. The
"belt" group is the main belt (inner, middle, outer, and Mars-crossers),
"trojans" Jupiter's Trojans, "kuiper" the classical Kuiper belt between 30 and 50 AU, and "scattered" the scattered disc and
detached objects with orbits wider than 50 AU. The Oort cloud has no data: nothing in it has been seen (see OortCloud.tsx).

Run it by hand: python scripts/cache-asteroid-belt.py
"""
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "scene" / "bodies" / "asteroid-belt.json"
SBDB = "https://ssd-api.jpl.nasa.gov/sbdb_query.api"

GROUPS = {
    "belt": ("MBA,IMB,OMB,MCA", ["a|RG|1.5|3.6"], 3700),
    "trojans": ("TJN", ["a|RG|4.8|5.6"], 1500),
    "kuiper": ("TNO", ["a|RG|30|50"], 1400),
    # The scattered disc and the detached objects such as Sedna: far beyond Neptune on stretched orbits (up to 1,500 AU wide).
    "scattered": ("TNO", ["a|RG|50|1500", "e|RG|0.2|0.95"], 900),
}


def fetch(sb_class, constraints, limit):
    params = {
        "fields": "a,e,i,om,w,ma,epoch,H",
        "sb-class": sb_class,
        "sb-cdata": json.dumps({"AND": constraints}),
        "sort": "H",
        "limit": limit,
    }
    request = Request(SBDB + "?" + urlencode(params), headers={"User-Agent": "SkyFrameObservatory/1.0 (asteroid belt cache)"})
    with urlopen(request, timeout=180) as response:
        return json.loads(response.read())


def main():
    result = {"source": "NASA/JPL Small-Body Database query API", "groups": {}}
    for name, (sb_class, constraints, limit) in GROUPS.items():
        data = fetch(sb_class, constraints, limit)
        rows = []
        for a, e, i, om, w, ma, epoch, h in data["data"]:
            if None in (a, e, i, om, w, ma, epoch, h) or float(e) >= 0.95:
                continue
            rows.append([round(float(a), 4), round(float(e), 4), round(float(i), 3), round(float(om), 3), round(float(w), 3),
                         round(float(ma), 3), round(float(epoch), 1)])
        result["groups"][name] = rows
        print(name, len(rows), "of", data.get("count"), "matching; brightest H", data["data"][0][7], "faintest H", data["data"][-1][7])
    OUT.write_text(json.dumps(result, separators=(",", ":")) + "\n", encoding="utf-8")
    print("wrote", OUT, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()


