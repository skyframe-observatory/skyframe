"""Count meshes that prepareCraftScene would hide as 1x1x1 placeholder cubes."""
import json, struct
from pathlib import Path

def glb_json(path: Path):
    data = path.read_bytes()
    n, _ = struct.unpack_from("<II", data, 12)
    return json.loads(data[20 : 20 + n]), data

def accessor_size(js, accessor_index, blob, bin_start):
    acc = js["accessors"][accessor_index]
    # Rough: use max-min if present
    if "max" in acc and "min" in acc:
        mx, mn = acc["max"], acc["min"]
        return [mx[i] - mn[i] for i in range(len(mx))]
    return None

root = Path("public")
for path in sorted(root.rglob("probes/*.glb")):
    js, data = glb_json(path)
    # find bin chunk
    chunk_len, _ = struct.unpack_from("<II", data, 12)
    off = 20 + chunk_len
    off += (4 - off % 4) % 4
    bin_len, _ = struct.unpack_from("<II", data, off)
    blob = memoryview(data)[off + 8 : off + 8 + bin_len]
    total = 0
    hidden = 0
    for mesh in js.get("meshes", []):
        for prim in mesh.get("primitives", []):
            total += 1
            pos = prim.get("attributes", {}).get("POSITION")
            if pos is None:
                continue
            size = accessor_size(js, pos, blob, 0)
            if size and all(abs(s - 1) < 0.02 for s in size[:3]):
                hidden += 1
    if hidden:
        print(f"{path.as_posix():50} meshes={total:4} unit_cubes={hidden:4}")
