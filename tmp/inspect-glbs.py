import json, struct
from pathlib import Path

def inspect_glb(path: Path):
    data = path.read_bytes()
    chunk_len, _ = struct.unpack_from("<II", data, 12)
    js = json.loads(data[20 : 20 + chunk_len])
    mats = js.get("materials", [])
    images = js.get("images", [])
    textures = js.get("textures", [])
    meshes = js.get("meshes", [])
    has_color = any(
        "COLOR_0" in (p.get("attributes") or {})
        for m in meshes
        for p in m.get("primitives", [])
    )
    mat_summary = []
    for m in mats[:6]:
        pbr = m.get("pbrMetallicRoughness", {})
        mat_summary.append(
            {
                "name": m.get("name"),
                "base": pbr.get("baseColorFactor"),
                "metal": pbr.get("metallicFactor"),
                "rough": pbr.get("roughnessFactor"),
                "has_tex": "baseColorTexture" in pbr
                or "emissiveTexture" in m
                or "normalTexture" in m,
                "emissive": m.get("emissiveFactor"),
            }
        )
    return {
        "file": str(path.as_posix()),
        "size_kb": round(path.stat().st_size / 1024, 1),
        "materials": len(mats),
        "images": len(images),
        "textures": len(textures),
        "meshes": len(meshes),
        "vertex_color": has_color,
        "mat_sample": mat_summary,
    }


root = Path("public")
files = sorted(root.rglob("probes/*.glb"))
for f in files:
    info = inspect_glb(f)
    print(
        f"{info['file']:50} {info['size_kb']:8}KB mats={info['materials']:3} "
        f"imgs={info['images']:3} tex={info['textures']:3} vcol={info['vertex_color']}"
    )
    for m in info["mat_sample"]:
        print("   ", m)
