"""Download the ESA SciFleet Solar Orbiter model and write a textured GLB.

NASA 3D Resources has no Solar Orbiter model. ESA publishes one on SciFleet:
https://scifleet.esa.int/#/model-downloads (solar_orbiter OBJ + textures).
The OBJ ships without its MTL, so this script writes one from the material names,
orients the heat shield to -Z (the viewer points that face at the Sun), converts
centimetres to metres, and writes public/sun/probes/solar-orbiter.glb.
"""
from pathlib import Path
from urllib.request import Request, urlopen
import zipfile

import numpy as np
from PIL import Image
import trimesh

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "scripts" / ".solar-orbiter-model-cache"
OUT = ROOT / "public" / "sun" / "probes" / "solar-orbiter.glb"
BASE = "https://scifleet.esa.int/downloads/solar_orbiter/"
USER_AGENT = "SkyFrameObservatory/1.0 (Solar Orbiter model fetch)"

# Material names in solar_orbiter.obj, matched to SciFleet texture maps.
TEXTURES = {
    "SOLO_low_poly_export_panelsSG": "panels.png",
    "SOLO_low_poly_export_lambert_y_zSG": "y_z2.png",
    "SOLO_low_poly_export_lambert_detailsSG": "details.png",
    "SOLO_low_poly_export_lambert_y_z_topSG": "y_z_top2.png",
    "SOLO_low_poly_export_lambert_ZYSG": "z_y2.png",
    "SOLO_low_poly_export_lambert_x_z1SG": "x_z2.png",
    "SOLO_low_poly_export_lambert_LGASG": "LGA.png",
    "SOLO_low_poly_export_lambert_y_z_no_botSG": "y_z2_no_bot.png",
}
# These three names do not say which bus face they paint. Pick the leftover map
# whose UV samples are least like the empty grey background.
UNNAMED = (
    "SOLO_low_poly_export_lambert8SG",
    "SOLO_low_poly_export_lambert6SG",
    "SOLO_low_poly_export_lambert7SG",
)
SOLID = {
    "lambert2SG": (0, 0, 0),
    "SOLO_low_poly_export_lambert2SG": (248, 240, 240),
    "SOLO_low_poly_export_blinn1SG": (96, 96, 96),
}
HEAT_SHIELD = "SOLO_low_poly_export_lambert_y_z_topSG"


def download(name: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / name
    if path.exists() and path.stat().st_size > 1000:
        print("skip", name)
        return path
    print("get", name)
    request_path = CACHE / (name + ".part")
    request = Request(BASE + name, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=120) as response:
        request_path.write_bytes(response.read())
    request_path.replace(path)
    if path.stat().st_size < 1000:
        path.unlink(missing_ok=True)
        raise RuntimeError(f"too small: {name}")
    return path


def unpack_textures(archive: Path) -> Path:
    folder = CACHE / "textures"
    if not (folder / "panels.png").exists():
        folder.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(archive) as zipped:
            zipped.extractall(folder)
    found = list(folder.rglob("panels.png"))
    if not found:
        raise RuntimeError("SciFleet texture zip has no panels.png")
    return found[0].parent


def parse_obj(path: Path):
    vertices, uvs, faces = [], [], {name: [] for name in list(TEXTURES) + list(UNNAMED) + list(SOLID)}
    current = None
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        if line.startswith("v "):
            vertices.append([float(value) for value in line.split()[1:4]])
        elif line.startswith("vt "):
            uvs.append([float(value) for value in line.split()[1:3]])
        elif line.startswith("usemtl "):
            current = line.split(" ", 1)[1].strip()
            faces.setdefault(current, [])
        elif line.startswith("f ") and current:
            corners = []
            for token in line.split()[1:]:
                parts = token.split("/")
                vi = int(parts[0]) - 1
                ti = int(parts[1]) - 1 if len(parts) > 1 and parts[1] else None
                corners.append((vi, ti))
            for i in range(1, len(corners) - 1):
                faces[current].append((corners[0], corners[i], corners[i + 1]))
    return np.array(vertices), np.array(uvs) if uvs else np.zeros((0, 2)), faces


def texture_score(uvs, triangles, image: Image.Image) -> float:
    if not triangles:
        return -1.0
    pixels = np.asarray(image.convert("RGB"), dtype=np.float32)
    height, width = pixels.shape[:2]
    samples = []
    for triangle in triangles[:: max(1, len(triangles) // 80)]:
        pts = []
        for _, ti in triangle:
            if ti is None or ti >= len(uvs):
                continue
            u, v = uvs[ti]
            x = int(np.clip(u, 0, 1) * (width - 1))
            y = int(np.clip(1 - v, 0, 1) * (height - 1))
            pts.append(pixels[y, x])
        if pts:
            samples.append(np.mean(pts, axis=0))
    if not samples:
        return -1.0
    mean = np.mean(samples, axis=0)
    # Empty atlas background is light grey; painted parts are darker or coloured.
    return float(np.linalg.norm(mean - 180) + np.std(samples))


def assign_unnamed(uvs, faces, texture_dir: Path) -> dict[str, str]:
    leftover = ["x_y2.png", "y_x2.png", "z_x2.png", "instruments.png"]
    assigned = dict(TEXTURES)
    images = {name: Image.open(texture_dir / name) for name in leftover}
    remaining = list(UNNAMED)
    used = set()
    scores = []
    for material in remaining:
        for texture in leftover:
            scores.append((texture_score(uvs, faces.get(material, []), images[texture]), material, texture))
    scores.sort(reverse=True)
    taken_materials = set()
    for score, material, texture in scores:
        if material in taken_materials or texture in used or score < 0:
            continue
        assigned[material] = texture
        taken_materials.add(material)
        used.add(texture)
        print("map", material, "->", texture, f"score {score:.1f}")
    missing = [name for name in remaining if name not in assigned]
    if missing:
        raise RuntimeError("could not match textures for " + ", ".join(missing))
    return assigned


def write_mtl(path: Path, assigned: dict[str, str], texture_dir: Path) -> None:
    lines = ["# ESA SciFleet Solar Orbiter materials, written for GLB conversion.", ""]
    for name, rgb in SOLID.items():
        kd = " ".join(f"{channel / 255:.4f}" for channel in rgb)
        lines += [f"newmtl {name}", f"Kd {kd}", "d 1.0", "illum 1", ""]
    for name, texture in assigned.items():
        source = texture_dir / texture
        dest = path.parent / texture
        if not dest.exists():
            dest.write_bytes(source.read_bytes())
        lines += [f"newmtl {name}", "Kd 1 1 1", f"map_Kd {texture}", "d 1.0", "illum 2", ""]
    path.write_text("\n".join(lines), encoding="utf-8")


def orient_heat_shield(scene: trimesh.Scene) -> None:
    normals = []
    for mesh in scene.geometry.values():
        material = getattr(getattr(mesh, "visual", None), "material", None)
        if getattr(material, "name", None) != HEAT_SHIELD:
            continue
        normals.append(mesh.face_normals.mean(axis=0) * mesh.area)
    if not normals:
        raise RuntimeError("heat shield material missing after load")
    direction = np.sum(normals, axis=0)
    direction = direction / np.linalg.norm(direction)
    target = np.array([0.0, 0.0, -1.0])
    axis = np.cross(direction, target)
    cosine = float(np.clip(np.dot(direction, target), -1, 1))
    if np.linalg.norm(axis) < 1e-8:
        if cosine < 0:
            scene.apply_transform(trimesh.transformations.rotation_matrix(np.pi, [1, 0, 0]))
        return
    axis = axis / np.linalg.norm(axis)
    angle = float(np.arccos(cosine))
    scene.apply_transform(trimesh.transformations.rotation_matrix(angle, axis))


def main() -> None:
    obj = download("solar_orbiter.obj")
    textures = unpack_textures(download("solar_orbiter_textures.zip"))
    vertices, uvs, faces = parse_obj(obj)
    assigned = assign_unnamed(uvs, faces, textures)
    work = CACHE / "convert"
    work.mkdir(parents=True, exist_ok=True)
    work_obj = work / "solar_orbiter.obj"
    work_obj.write_text(obj.read_text(encoding="utf-8", errors="replace").replace(
        "mtllib SOLO_LowPolygonModel.mtl", "mtllib solar_orbiter.mtl"
    ), encoding="utf-8")
    write_mtl(work / "solar_orbiter.mtl", assigned, textures)
    scene = trimesh.load(work_obj, force="scene")
    # SciFleet OBJ units are centimetres.
    scene.apply_scale(0.01)
    orient_heat_shield(scene)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(scene.export(file_type="glb"))
    print("wrote", OUT, OUT.stat().st_size, "bytes", "extents_m", scene.extents)


if __name__ == "__main__":
    main()
