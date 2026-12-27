"""Inspect ESA Solar Orbiter OBJ orientation and SciFleet download links."""
from pathlib import Path
import re
from urllib.request import Request, urlopen

import numpy as np
import trimesh

ROOT = Path(__file__).resolve().parents[1]
OBJ = ROOT / "tmp" / "solar-orbiter-model" / "solo.obj"
UA = {"User-Agent": "SkyFrameObservatory/1.0"}


def fetch(url: str) -> bytes:
    with urlopen(Request(url, headers=UA), timeout=60) as response:
        return response.read()


def inspect_mesh() -> None:
    scene = trimesh.load(OBJ, force="scene")
    mesh = list(scene.geometry.values())[0]
    v = mesh.vertices
    print("extents", mesh.extents)
    for axis, name in enumerate("xyz"):
        for frac in (0.05, 0.1, 0.2):
            lo = v[:, axis] < v[:, axis].min() + frac * mesh.extents[axis]
            hi = v[:, axis] > v[:, axis].max() - frac * mesh.extents[axis]
            print(f"{name} outer {frac:.2f}: lo {int(lo.sum())} hi {int(hi.sum())}")
    # Largest nearly-planar cluster: heat shield should be a big flat face.
    normals = mesh.face_normals
    areas = mesh.area_faces
    centers = mesh.triangles_center
    print("largest faces:")
    order = np.argsort(-areas)[:12]
    for i in order:
        print(" ", round(float(areas[i]), 5), "n", np.round(normals[i], 3), "c", np.round(centers[i], 3))


def inspect_scifleet() -> None:
    html = fetch("https://scifleet.esa.int/assets/").decode("utf-8", "replace")
    names = re.findall(r'href="([^"]+)"', html)
    downloads = [name for name in names if "ModelDownloads" in name or name.endswith(".js")]
    print("js files", downloads[:30])
    for name in names:
        if "ModelDownloads" in name and name.endswith(".js"):
            text = fetch("https://scifleet.esa.int/assets/" + name).decode("utf-8", "replace")
            print("FILE", name, "len", len(text))
            print(text[:2500])
            print("---")
            for match in re.findall(r".{0,60}(?:solar.?orbiter|download|\.glb|\.obj|\.fbx|/models/).{0,80}", text, re.I):
                print("HIT", match)


if __name__ == "__main__":
    inspect_mesh()
    inspect_scifleet()
