"""Inspect SciFleet Solar Orbiter OBJ/FBX for conversion."""
from pathlib import Path
import re
import shutil

import trimesh

ROOT = Path(__file__).resolve().parent / "solar-orbiter-scifleet"
OBJ = ROOT / "solar_orbiter.obj"
FBX = ROOT / "solar_orbiter.fbx"


def main() -> None:
    print("blender", shutil.which("blender"))
    print("assimp", shutil.which("assimp"))
    data = FBX.read_bytes()
    strings = re.findall(rb"[\x20-\x7e]{6,}", data)
    interesting = []
    for raw in strings:
        text = raw.decode("ascii")
        if any(token in text.lower() for token in (".png", ".jpg", "lambert", "panels", "solo", "texture", "map")):
            interesting.append(text)
    print("fbx strings", len(interesting))
    for text in interesting[:80]:
        print(" ", text[:160])

    scene = trimesh.load(OBJ, force="scene")
    print("obj geoms", len(scene.geometry), "bounds", scene.bounds, "extents", scene.extents)
    for name, mesh in list(scene.geometry.items())[:30]:
        material = getattr(mesh.visual, "material", None)
        print(" geom", name, "faces", len(mesh.faces), "mat", getattr(material, "name", None), type(mesh.visual).__name__)


if __name__ == "__main__":
    main()
