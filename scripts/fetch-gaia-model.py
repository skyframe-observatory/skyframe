"""Download the ESA SciFleet Gaia model and write a textured GLB.

ESA publishes the spacecraft model at:
https://scifleet.esa.int/downloads/gaia/

The OBJ has UVs and two named objects, but no MTL. trimesh currently keeps
only the bottom-face object, so this script reads both objects, maps the
SciFleet base-color maps onto them, and writes public/telescopes/gaia.glb.
"""
from __future__ import annotations

from pathlib import Path
from urllib.request import Request, urlopen
import zipfile

import numpy as np
from PIL import Image
import trimesh
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "scripts" / ".gaia-model-cache"
OUT = ROOT / "public" / "telescopes" / "gaia.glb"
BASE = "https://scifleet.esa.int/downloads/gaia/"
USER_AGENT = "SkyFrameObservatory/1.0 (Gaia model fetch)"
TEXTURES = {
    "SM_Gaia_low": "gaia_textures/Body/4K/T_SM_Gaia_low_Final_BaseColor.png",
    "SM_Gaia_BottomFace": "gaia_textures/Bot_face/4k/T_Gaia_BotFace_BaseColor.png",
}


def download(name: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / name
    if path.exists() and path.stat().st_size > 1000:
        print("skip", name)
        return path
    print("get", name)
    part = CACHE / (name + ".part")
    request = Request(BASE + name, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=180) as response:
        part.write_bytes(response.read())
    part.replace(path)
    if path.stat().st_size < 1000:
        path.unlink(missing_ok=True)
        raise RuntimeError(f"too small: {name}")
    return path


def unpack_textures(archive: Path) -> Path:
    folder = CACHE / "unpacked"
    marker = folder / "gaia_textures" / "Body" / "4K" / "T_SM_Gaia_low_Final_BaseColor.png"
    if not marker.exists():
        folder.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(archive) as zipped:
            zipped.extractall(folder)
    if not marker.exists():
        raise RuntimeError("SciFleet Gaia texture zip is missing the body base-color map")
    return folder


def parse_obj(path: Path):
    vertices, uvs = [], []
    faces = {name: [] for name in TEXTURES}
    current = None
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        if line.startswith("v "):
            vertices.append([float(value) for value in line.split()[1:4]])
        elif line.startswith("vt "):
            uvs.append([float(value) for value in line.split()[1:3]])
        elif line.startswith("o ") or line.startswith("g "):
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


def mesh_from_faces(vertices, uvs, triangles, image_path: Path) -> trimesh.Trimesh:
    used = {}
    positions, texcoords, faces = [], [], []
    for triangle in triangles:
        face = []
        for vi, ti in triangle:
            key = (vi, ti)
            if key not in used:
                used[key] = len(positions)
                positions.append(vertices[vi])
                if ti is None or ti >= len(uvs):
                    texcoords.append([0.0, 0.0])
                else:
                    texcoords.append(uvs[ti])
            face.append(used[key])
        faces.append(face)
    mesh = trimesh.Trimesh(vertices=np.array(positions), faces=np.array(faces), process=False)
    image = Image.open(image_path).convert("RGB")
    material = PBRMaterial(baseColorTexture=image, metallicFactor=0.15, roughnessFactor=0.7)
    mesh.visual = TextureVisuals(uv=np.array(texcoords), material=material)
    return mesh


def main() -> None:
    obj = download("gaia.obj")
    textures = unpack_textures(download("gaia_textures.zip"))
    vertices, uvs, faces = parse_obj(obj)
    scene = trimesh.Scene()
    for name, texture in TEXTURES.items():
        triangles = faces.get(name) or []
        if not triangles:
            raise RuntimeError(f"Gaia OBJ is missing {name}")
        scene.add_geometry(mesh_from_faces(vertices, uvs, triangles, textures / texture), geom_name=name)
        print("textured", name, "triangles", len(triangles))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(scene.export(file_type="glb"))
    print("wrote", OUT, OUT.stat().st_size, "bytes", "extents", scene.extents)


if __name__ == "__main__":
    main()
