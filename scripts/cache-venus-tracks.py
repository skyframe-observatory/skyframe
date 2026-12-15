"""Cache Venus-centered tracks: Vega balloons (PDS VLBI), Pioneer probe descents, Venus Express."""
from __future__ import annotations

import csv
import json
import math
import re
import subprocess
from datetime import datetime, timezone
from math import hypot, isfinite
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen, urlretrieve

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "missions" / "venus" / "venus-tracks.json"
CACHE = ROOT / "scripts" / ".spice-cache"
HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"
PDS = "https://atmos.nmsu.edu/PDS/data/vega_5001/data/"
VENUS_KM = 6051.8

NODE = r"""
const A = require('astronomy-engine');
const { MakeTime, RotationAxis, Body } = A;
const EARTH = 6378.137;
function skyDirection(lon, lat) {
  const a = lon * Math.PI / 180, d = lat * Math.PI / 180;
  return { x: Math.cos(d) * Math.cos(a), y: Math.sin(d), z: -Math.cos(d) * Math.sin(a) };
}
function quatMul(q, v) {
  const [x,y,z,w] = q;
  const ix =  w*v.x + y*v.z - z*v.y;
  const iy =  w*v.y + z*v.x - x*v.z;
  const iz =  w*v.z + x*v.y - y*v.x;
  const iw = -x*v.x - y*v.y - z*v.z;
  return {
    x: ix*w + iw*-x + iy*-z - iz*-y,
    y: iy*w + iw*-y + iz*-x - ix*-z,
    z: iz*w + iw*-z + ix*-y - iy*-x,
  };
}
function bodyOrientation(date) {
  const time = MakeTime(new Date(date));
  const rotation = RotationAxis(Body.Venus, time);
  const north = { x: rotation.north.x, y: rotation.north.z, z: -rotation.north.y };
  const spin = ((rotation.spin % 360) + 360) % 360 * Math.PI / 180;
  const base = skyDirection(rotation.ra * 15 + 90, 0);
  const cos = Math.cos(spin), sin = Math.sin(spin);
  const dot = base.x*north.x + base.y*north.y + base.z*north.z;
  const cross = {
    x: north.y*base.z - north.z*base.y,
    y: north.z*base.x - north.x*base.z,
    z: north.x*base.y - north.y*base.x,
  };
  const prime = {
    x: base.x*cos + cross.x*sin + north.x*dot*(1-cos),
    y: base.y*cos + cross.y*sin + north.y*dot*(1-cos),
    z: base.z*cos + cross.z*sin + north.z*dot*(1-cos),
  };
  const bx = prime, by = north;
  const bz = {
    x: bx.y*by.z - bx.z*by.y,
    y: bx.z*by.x - bx.x*by.z,
    z: bx.x*by.y - bx.y*by.x,
  };
  const m00=bx.x,m01=by.x,m02=bz.x, m10=bx.y,m11=by.y,m12=bz.y, m20=bx.z,m21=by.z,m22=bz.z;
  const tr = m00+m11+m22;
  let x,y,z,w;
  if (tr > 0) { const s = Math.sqrt(tr+1)*2; w=0.25*s; x=(m21-m12)/s; y=(m02-m20)/s; z=(m10-m01)/s; }
  else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1+m00-m11-m22)*2; w=(m21-m12)/s; x=0.25*s; y=(m01+m10)/s; z=(m02+m20)/s; }
  else if (m11 > m22) { const s = Math.sqrt(1+m11-m00-m22)*2; w=(m02-m20)/s; x=(m01+m10)/s; y=0.25*s; z=(m12+m21)/s; }
  else { const s = Math.sqrt(1+m22-m00-m11)*2; w=(m10-m01)/s; x=(m02+m20)/s; y=(m12+m21)/s; z=0.25*s; }
  return [x,y,z,w];
}
function bodyFixedToIcrf(lat, lon, radiusKm, iso) {
  const q = bodyOrientation(iso);
  const local = skyDirection(lon, lat);
  const s = { x: local.x * radiusKm / EARTH, y: local.y * radiusKm / EARTH, z: local.z * radiusKm / EARTH };
  const scene = quatMul(q, s);
  return [scene.x * EARTH, -scene.z * EARTH, scene.y * EARTH];
}
const rows = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const out = rows.map(r => bodyFixedToIcrf(r.lat, r.lon, r.radius, r.iso).map(v => +v.toFixed(6)));
process.stdout.write(JSON.stringify(out));
"""


def download(name: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / name
    if not path.exists() or path.stat().st_size < 1000:
        print("fetch", PDS + name, flush=True)
        urlretrieve(PDS + name, path)
    return path


def body_fixed_to_icrf(samples: list[dict]) -> list[list[float]]:
    payload = json.dumps(samples).encode()
    result = subprocess.run(["node", "-e", NODE], input=payload, capture_output=True)
    if result.returncode != 0:
        raise RuntimeError(result.stderr.decode() or "node conversion failed")
    return json.loads(result.stdout.decode())


def hermite_velocities(positions: list[list[float]], step_s: float) -> list[list[float]]:
    n = len(positions)
    out = []
    for i, pos in enumerate(positions):
        if i == 0:
            vel = [(positions[1][a] - pos[a]) / step_s for a in range(3)]
        elif i == n - 1:
            vel = [(pos[a] - positions[i - 1][a]) / step_s for a in range(3)]
        else:
            vel = [(positions[i + 1][a] - positions[i - 1][a]) / (2 * step_s) for a in range(3)]
        out.append([round(pos[a], 6) for a in range(3)] + [round(vel[a], 6) for a in range(3)])
    return out


def parse_vega_balloon(craft: int) -> dict:
    path = download(f"vg{craft}bl_rdr.dat")
    day0 = datetime(1985, 6, 11 if craft == 1 else 15, tzinfo=timezone.utc)
    records = []
    for raw in path.read_bytes().splitlines():
        parts = raw.decode("ascii", errors="replace").split()
        if len(parts) < 15:
            continue
        try:
            t_s = float(parts[0])
            radius = float(parts[9])
            radius_flag = int(parts[10])
            lat_rad = float(parts[11])
            lat_flag = int(parts[12])
            lon_rad = float(parts[13])
            lon_flag = int(parts[14])
        except ValueError:
            continue
        if lat_flag != 4 or lon_flag != 4 or radius_flag != 4:
            continue
        if not (VENUS_KM < radius < VENUS_KM + 80):
            continue
        epoch = day0.timestamp() + t_s
        records.append({
            "epoch_ms": round(epoch * 1000),
            "iso": datetime.fromtimestamp(epoch, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "lat": math.degrees(lat_rad),
            "lon": math.degrees(lon_rad) % 360,
            "radius": radius,
        })
    if len(records) < 20:
        raise ValueError(f"vega-{craft}: too few VLBI fixes ({len(records)})")

    step_ms = 30 * 60 * 1000
    start_ms = records[0]["epoch_ms"]
    stop_ms = records[-1]["epoch_ms"]
    grid = []
    cursor = start_ms
    while cursor <= stop_ms:
        nearest = min(records, key=lambda row: abs(row["epoch_ms"] - cursor))
        if abs(nearest["epoch_ms"] - cursor) <= step_ms:
            grid.append({
                **nearest,
                "epoch_ms": cursor,
                "iso": datetime.fromtimestamp(cursor / 1000, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            })
        cursor += step_ms
    if len(grid) < 20:
        raise ValueError(f"vega-{craft}: sparse grid ({len(grid)}) from {len(records)} fixes")

    positions = body_fixed_to_icrf(grid)
    samples = hermite_velocities(positions, step_ms / 1000)
    nearest = min(range(len(samples)), key=lambda index: hypot(*samples[index][:3]))
    print(f"vega-balloon-{craft}", len(samples), grid[0]["iso"], round(hypot(*samples[nearest][:3]), 1), flush=True)
    return {
        "target": f"vega-{craft}-balloon",
        "solution": "PDS VEGA1/VEGA2-V-2/3-VENUS-V1.0 VLBI Level-3 (Lorenz/Crisp/Huber)",
        "start": grid[0]["epoch_ms"],
        "stepMs": step_ms,
        "nearest": nearest,
        "samples": samples,
    }


def pioneer_descent(name: str, lat: float, lon: float, entry: str, impact: str) -> dict:
    start = datetime.fromisoformat(entry.replace("Z", "+00:00"))
    stop = datetime.fromisoformat(impact.replace("Z", "+00:00"))
    step_s = 30
    span = int((stop - start).total_seconds())
    count = span // step_s + 1
    meta = []
    for index in range(count):
        epoch = start.timestamp() + index * step_s
        frac = index / (count - 1)
        radius = (VENUS_KM + 200) * (1 - frac) + VENUS_KM * frac
        meta.append({
            "epoch_ms": round(epoch * 1000),
            "iso": datetime.fromtimestamp(epoch, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "lat": lat,
            "lon": lon,
            "radius": radius,
        })
    positions = body_fixed_to_icrf(meta)
    samples = hermite_velocities(positions, step_s)
    nearest = len(samples) - 1
    print(name, len(samples), meta[0]["iso"], round(hypot(*samples[nearest][:3]), 1), flush=True)
    return {
        "target": name,
        "solution": "NSSDC Pioneer Venus Probes entry/impact times + site coords; vertical descent model",
        "start": meta[0]["epoch_ms"],
        "stepMs": step_s * 1000,
        "nearest": nearest,
        "samples": samples,
    }


def fetch_horizons(key: str, target: int, target_name: str, start: str, stop: str, step: str, min_range: float, max_range: float) -> dict:
    start_time, stop_time = map(datetime.fromisoformat, (start, stop))
    span_seconds = int((stop_time - start_time).total_seconds())
    cadence, unit = step.split()
    interval = int(cadence) * (60 if unit.startswith("min") else 1)
    intervals = max(span_seconds // interval, 1)
    params = dict(
        format="json", COMMAND=f"'{target}'", OBJ_DATA="'NO'", CENTER="'500@299'",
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
    if "Center body name: Venus (299)" not in result:
        raise ValueError(f"{key}: expected Venus center")
    rows, epochs = [], []
    for row in csv.reader(result.split("$$SOE", 1)[1].split("$$EOE")[0].strip().splitlines(), skipinitialspace=True):
        epoch = datetime.strptime(row[1].strip().removeprefix("A.D. "), "%Y-%b-%d %H:%M:%S.%f").replace(tzinfo=timezone.utc)
        vector = [float(value) for value in row[2:8]]
        if len(vector) != 6 or not all(isfinite(value) for value in vector):
            raise ValueError(f"{key}: invalid state vector")
        rows.append([round(value, 6) for value in vector])
        epochs.append(round(epoch.timestamp() * 1000))
    step_ms = interval * 1000
    nearest = min(range(len(rows)), key=lambda index: hypot(*rows[index][:3]))
    closest = hypot(*rows[nearest][:3])
    if len(rows) < 20 or not min_range < closest < max_range:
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


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    archive = {
        "vega-1-balloon": parse_vega_balloon(1),
        "vega-2-balloon": parse_vega_balloon(2),
    }
    for name, lat, lon, entry, impact in (
        ("pioneer-large-probe", 4.4, 304.0, "1978-12-09T18:45:32Z", "1978-12-09T19:39:53Z"),
        ("pioneer-north-probe", 59.3, 4.8, "1978-12-09T18:49:40Z", "1978-12-09T19:42:40Z"),
        ("pioneer-day-probe", -31.3, 317.0, "1978-12-09T18:52:18Z", "1978-12-09T19:47:59Z"),
        ("pioneer-night-probe", -28.7, 56.7, "1978-12-09T18:56:13Z", "1978-12-09T19:52:05Z"),
    ):
        archive[name] = pioneer_descent(name, lat, lon, entry, impact)

    archive["venus-express-orbit"] = fetch_horizons(
        "venus-express-orbit", -248, "Venus Express",
        "2007-07-23 00:00", "2007-07-23 12:00", "2 min", 6050, 70000,
    )

    OUT.write_text(json.dumps(archive, separators=(",", ":")))
    print("wrote", OUT, "keys", list(archive), flush=True)


if __name__ == "__main__":
    main()
