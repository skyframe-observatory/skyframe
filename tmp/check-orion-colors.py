import json, struct
from pathlib import Path
import numpy as np

path = Path("public/lunar/probes/orion.glb")
data = path.read_bytes()
chunk_len, chunk_type = struct.unpack_from("<II", data, 12)
assert chunk_type == 0x4E4F534A
js = json.loads(data[20 : 20 + chunk_len])
bin_offset = 20 + chunk_len
# align to 4
pad = (4 - (bin_offset % 4)) % 4
bin_offset += pad
bin_len, bin_type = struct.unpack_from("<II", data, bin_offset)
assert bin_type == 0x004E4942
blob = data[bin_offset + 8 : bin_offset + 8 + bin_len]

# Find COLOR_0 accessor
mesh = js["meshes"][0]
attrs = mesh["primitives"][0]["attributes"]
color_acc = js["accessors"][attrs["COLOR_0"]]
view = js["bufferViews"][color_acc["bufferView"]]
start = view["byteOffset"] + color_acc.get("byteOffset", 0)
count = color_acc["count"]
# UNSIGNED_BYTE normalized VEC4 typically
component = color_acc["componentType"]
typ = color_acc["type"]
print("color accessor", color_acc)
if component == 5121 and typ == "VEC4":  # UNSIGNED_BYTE
    raw = np.frombuffer(blob, dtype=np.uint8, count=count * 4, offset=start).reshape(count, 4)
    uniq = np.unique(raw, axis=0)
    print("unique colors", len(uniq))
    print(uniq[:20])
else:
    print("unexpected format")
