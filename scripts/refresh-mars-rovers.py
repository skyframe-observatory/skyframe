"""Refresh the static Mars rover surface tracks from NASA/JPL MMGIS."""

import json
import math
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
ROVERS = (("perseverance", "M20", (1218, 1500, 1717, 1797)), ("curiosity", "MSL", (3070, 4142)))


def features(key, layer):
    url = f"https://mars.nasa.gov/mmgis-maps/{key}/Layers/json/{key}_{layer}.json"
    with urlopen(url, timeout=30) as response:
        return json.load(response)["features"]


def point(coordinates):
    return [round(value, 6) for value in coordinates[:2]]


def snapshot(key, photo_sols):
    waypoints = {}
    total_distance = {}
    for feature in features(key, "waypoints"):
        properties = feature["properties"]
        sol = int(properties["sol"])
        waypoints[sol] = point(feature["geometry"]["coordinates"])
        total_distance[sol] = properties.get("dist_total_m")

    route = []
    for feature in features(key, "traverse"):
        geometry = feature["geometry"]
        lines = [geometry["coordinates"]] if geometry["type"] == "LineString" else geometry["coordinates"]
        for line in lines:
            if len(line) < 2:
                continue
            step = max(1, (len(line) + 9) // 10)
            route.append([point(value) for value in line[:-1:step]] + [point(line[-1])])

    if len(route) < 100 or len(waypoints) < 100:
        raise ValueError(f"{key} route or waypoint feed is incomplete")
    latest = max(waypoints)
    distance = total_distance[latest]
    if not isinstance(distance, (int, float)) or not math.isfinite(distance) or distance <= 0:
        raise ValueError(f"{key} latest waypoint has no valid cumulative distance")
    photo_sites = {}
    for sol in photo_sols:
        nearest = min(waypoints, key=lambda day: (abs(day - sol), day))
        if abs(nearest - sol) <= 7:
            photo_sites[str(sol)] = {"sol": nearest, "site": waypoints[nearest]}
    return {
        "latestSol": latest,
        "latestSite": waypoints[latest],
        "distanceMeters": round(distance),
        "photoSites": photo_sites,
        "route": route,
    }


def main():
    output = []
    for rover, key, photo_sols in ROVERS:
        data = snapshot(key, photo_sols)
        path = ROOT / "src" / "missions" / "mars" / f"{rover}-route.json"
        previous = json.loads(path.read_text(encoding="utf-8"))
        if data["latestSol"] < previous["latestSol"]:
            raise ValueError(f"{rover} published waypoint would move backward")
        output.append((path, data))
        print(f"{rover}: Sol {data['latestSol']}, {len(data['route'])} traverse segments")

    for path, data in output:
        path.write_bytes((json.dumps(data, separators=(",", ":")) + "\n").encode())


if __name__ == "__main__":
    main()
