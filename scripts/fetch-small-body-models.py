"""Build the 3D shape models for comets and asteroids into public/small-bodies/models/.

Every model comes from a public NASA, ESA or JAXA source (see CREDITS). Each is centred on its bounding box, scaled so
its longest side is 1 and written as a GLB. The real length in km goes into src/scene/bodies/small-body-models.json,
and the scene scales the model back up to that size.

    python scripts/fetch-small-body-models.py            # download (cached) and build everything
    python scripts/fetch-small-body-models.py bennu 67p  # only these
"""
from __future__ import annotations

import io
import json
import re
import sys
from pathlib import Path
from urllib.request import Request, urlopen

import numpy as np
import trimesh
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "scripts" / ".small-body-model-cache"
OUT = ROOT / "public" / "small-bodies" / "models"
MANIFEST = ROOT / "src" / "scene" / "bodies" / "small-body-models.json"

NASA_GLB = "https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/"
STOOKE = "https://sbnarchive.psi.edu/pds4/non_mission/small_bodies.stooke.shape-models/data/"
THOMAS = "https://sbnarchive.psi.edu/pds4/non_mission/ast-sat.thomas.shape-models_V1_0/data/"
SBN = "https://pdssbn.astro.umd.edu/holdings/"

NASA_VTAD = "NASA Visualization Technology Applications and Development"


def fetch(url: str, name: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / name
    if not path.exists():
        print("  download", url)
        request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urlopen(request, timeout=120) as response:
            path.write_bytes(response.read())
    return path


# ---------------------------------------------------------------- loaders that return (vertices, faces) in km

def grid_model(path: Path, lat_first: bool) -> trimesh.Trimesh:
    """Stooke and Thomas models are radius on a latitude/longitude grid, in km."""
    rows = np.loadtxt(path)
    lat = np.radians(rows[:, 0 if lat_first else 1])
    lon = np.radians(rows[:, 1 if lat_first else 0])
    radius = rows[:, 2]
    lats = np.unique(np.round(np.degrees(lat), 4))
    lons = np.unique(np.round(np.degrees(lon), 4))
    grid = {(round(a, 4), round(b, 4)): i for i, (a, b) in enumerate(zip(np.degrees(lat), np.degrees(lon)))}
    vertices = np.stack([radius * np.cos(lat) * np.cos(lon), radius * np.cos(lat) * np.sin(lon), radius * np.sin(lat)], axis=1)
    faces = []
    for i in range(len(lats) - 1):
        for j in range(len(lons) - 1):
            a = grid[(round(lats[i], 4), round(lons[j], 4))]
            b = grid[(round(lats[i], 4), round(lons[j + 1], 4))]
            c = grid[(round(lats[i + 1], 4), round(lons[j], 4))]
            d = grid[(round(lats[i + 1], 4), round(lons[j + 1], 4))]
            faces += [[a, c, b], [b, c, d]]
    mesh = trimesh.Trimesh(vertices, np.array(faces), process=True)
    mesh.update_faces(mesh.nondegenerate_faces())
    mesh.remove_unreferenced_vertices()
    return mesh


def wild2_model(path: Path) -> trimesh.Trimesh:
    lines = path.read_text().splitlines()
    n_vertices, n_plates = (int(x) for x in lines[0].split()[:2])
    vertices = np.array([[float(x) for x in line.split()[:3]] for line in lines[1:1 + n_vertices]]) / 1000.0  # meters
    faces = np.array([[int(x) - 1 for x in line.split()[1:4]] for line in lines[1 + n_vertices:1 + n_vertices + n_plates]])
    return trimesh.Trimesh(vertices, faces, process=True)


def wrl_model(path: Path) -> trimesh.Trimesh:
    text = path.read_text(errors="ignore")
    count = re.search(r"#\s+(\d+)\s+(\d+)\s*\n", text)
    n_vertices = int(count.group(1))
    body = text.split("# Number of vertices and number of facets:", 1)[1].splitlines()[2:]
    vertices = []
    for line in body:
        parts = line.split("#")[0].split()
        if len(parts) != 3:
            break
        vertices.append([float(x) for x in parts])
        if len(vertices) == n_vertices:
            break
    index_text = text.split("coordIndex [", 1)[1].split("]", 1)[0]
    faces = []
    for line in index_text.splitlines():
        numbers = [int(x) for x in re.findall(r"-?\d+", line.split("#")[0])]
        if len(numbers) >= 4 and numbers[3] == -1:
            faces.append(numbers[:3])
    faces = np.array(faces)
    if faces.min() == 1:
        faces = faces - 1
    return trimesh.Trimesh(np.array(vertices), faces, process=True)


def file_model(path: Path) -> trimesh.Trimesh:
    mesh = trimesh.load(path, force="mesh", process=True)
    return mesh


def jpeg_texture(mesh: trimesh.Trimesh, max_side: int) -> None:
    material = mesh.visual.material
    image = getattr(material, "baseColorTexture", None)
    if image is None:
        return
    image = image.convert("RGB")
    if max(image.size) > max_side:
        scale = max_side / max(image.size)
        image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=88)
    buffer.seek(0)
    jpeg = Image.open(buffer)
    jpeg.load()
    material.baseColorTexture = jpeg
    material.baseColorFactor = [255, 255, 255, 255]
    material.metallicFactor = 0.0
    material.roughnessFactor = 1.0


# ---------------------------------------------------------------- the catalog
# key: scene target key. length_km is the real length of the longest side when the source file has no units.
MODELS = {
    "bennu": dict(glb=(NASA_GLB + "b/Bennu_1_1.glb", "bennu.glb"), length_km=0.565, texture=1024,
                  credit="NASA / " + NASA_VTAD + " (OSIRIS-REx shape)"),
    "eros": dict(glb=(NASA_GLB + "e/Eros_1_10.glb", "eros.glb"), length_km=34.4, texture=1024,
                 credit="NASA / " + NASA_VTAD + " (NEAR Shoemaker shape)"),
    "itokawa": dict(glb=(NASA_GLB + "i/Itokawa_1_1.glb", "itokawa.glb"), length_km=0.535, texture=1024,
                    credit="NASA / " + NASA_VTAD + " (Hayabusa shape)"),
    "ceres": dict(glb=(NASA_GLB + "c/Ceres_1_1000.glb", "ceres.glb"), length_km=964, texture=2048,
                  credit="NASA / " + NASA_VTAD + " (Dawn shape and color)"),
    "vesta": dict(glb=(NASA_GLB + "v/Vesta_1_100.glb", "vesta.glb"), length_km=573, texture=2048,
                  credit="NASA / " + NASA_VTAD + " (Dawn shape and color)"),
    "arrokoth": dict(glb=(NASA_GLB + "a/Arrokoth.glb", "arrokoth.glb"), length_km=36, texture=1024,
                     credit="NASA / " + NASA_VTAD + " (New Horizons shape)"),
    "halley": dict(grid=(STOOKE + "1682q1halley.tab", "halley-stooke.tab", False),
                   credit="P. Stooke, from Giotto and Vega images, via NASA PDS Small Bodies Node"),
    "gaspra": dict(grid=(THOMAS + "951gaspra.tab", "gaspra-thomas.tab", True),
                   credit="P. Thomas et al., from Galileo images, via NASA PDS Small Bodies Node"),
    "ida": dict(grid=(THOMAS + "243ida.tab", "ida-thomas.tab", True),
                credit="P. Thomas et al., from Galileo images, via NASA PDS Small Bodies Node"),
    "mathilde": dict(grid=(THOMAS + "253mathilde.tab", "mathilde-thomas.tab", True),
                     credit="P. Thomas et al., from NEAR Shoemaker images, via NASA PDS Small Bodies Node"),
    "toutatis": dict(file=("https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Printing/Asteroid%204179%20Toutatis/Asteroid%204179%20Toutatis.stl", "toutatis.stl"),
                     length_km=4.6, credit="NASA 3D Resources, from Goldstone and Arecibo radar images"),
    "apophis": dict(file=("https://sbnarchive.psi.edu/pds4/non_mission/gbo.ast-apophis.jpl.radar.shape_model/data/apophis_v233s7.obj", "apophis.obj"),
                    credit="NASA / JPL radar shape model, via NASA PDS Small Bodies Node"),
    "ryugu": dict(file=("https://data.darts.isas.jaxa.jp/pub/hayabusa2/paper/Watanabe_2019/SHAPE_SFM_49k_v20180804.obj", "ryugu.obj"),
                  credit="JAXA, University of Aizu, Hayabusa2 team (Watanabe et al. 2019)"),
    "67p": dict(wrl=(SBN + "ro-c-multi-5-67p-shape-v2.0/data/triplate/spc_lam_psi/shap5/cg_spc_shap5_024k_cart.wrl", "67p-shap5-024k.wrl"),
                credit="ESA / Rosetta / MPS for the OSIRIS Team (SHAP5 model, Jorda et al. 2016), via NASA PDS Small Bodies Node"),
    "tempel1": dict(wrl=(SBN + "dif-c-hriv_its_mri-5-tempel1-shape-v2.0/data/tempel1_2012_cart.wrl", "tempel1.wrl"),
                    credit="T. Farnham and P. Thomas, from Deep Impact and Stardust-NExT images, via NASA PDS"),
    "hartley2": dict(wrl=(SBN + "dif-c-hriv_mri-5-hartley2-shape-v1.0/data/hartley2_2012_cart.wrl", "hartley2.wrl"),
                     credit="T. Farnham and P. Thomas, from EPOXI images, via NASA PDS"),
    "lutetia": dict(wrl=(SBN + "ro-a-osinac_osiwac-5-lutetia-shape-v1.0/data/lutetia_025k_cart.wrl", "lutetia-025k.wrl"),
                    credit="ESA / Rosetta / MPS for the OSIRIS Team (Preusker et al. 2012), via NASA PDS Small Bodies Node"),
    "steins": dict(wrl=(SBN + "ro-a-osinac_osiwac-5-steins-shape-v1.0/data/steins_cart.wrl", "steins.wrl"),
                   credit="ESA / Rosetta / MPS for the OSIRIS Team (Jorda et al. 2012), via NASA PDS Small Bodies Node"),
    "didymos": dict(file=(SBN + "pds4-dart_shapemodel-v1.0/data_derived_didymos_model_v003/didymos_g_9309mm_spc_obj_0000n00000_v003.obj", "didymos.obj"),
                    credit="NASA / Johns Hopkins APL, DART shape model v003 (Daly et al. 2023), via NASA PDS Small Bodies Node"),
    "wild2": dict(wild2=(SBN + "sdu-c-navcam-5-wild2-shape-model-v2.1/data/wild2_cart_full.tab", "wild2.tab"),
                  credit="T. Farnham, T. Duxbury and J.-Y. Li, from Stardust NavCam images, via NASA PDS"),
}


def build(key: str, spec: dict) -> dict:
    print(key)
    if "glb" in spec:
        url, name = spec["glb"]
        scene = trimesh.load(fetch(url, name), process=False)
        mesh = list(scene.geometry.values())[0] if hasattr(scene, "geometry") else scene
        jpeg_texture(mesh, spec["texture"])
        length_km = spec["length_km"]
    else:
        if "grid" in spec:
            url, name, lat_first = spec["grid"]
            mesh = grid_model(fetch(url, name), lat_first)
        elif "wrl" in spec:
            mesh = wrl_model(fetch(*spec["wrl"]))
        elif "wild2" in spec:
            mesh = wild2_model(fetch(*spec["wild2"]))
        else:
            mesh = file_model(fetch(*spec["file"]))
        length_km = spec.get("length_km")
    mesh.apply_translation(-mesh.bounds.mean(axis=0))
    extent = float(mesh.extents.max())
    if length_km is None:
        length_km = extent  # the source is already in km
    mesh.apply_scale(1.0 / extent)
    mesh.fix_normals()
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{key}.glb"
    path.write_bytes(mesh.export(file_type="glb"))
    print(f"  {len(mesh.vertices)} vertices, {len(mesh.faces)} faces, {path.stat().st_size / 1024:.0f} KB, {length_km:.3g} km long")
    return {"file": f"small-bodies/models/{key}.glb", "lengthKm": round(length_km, 4), "credit": spec["credit"]}


def main():
    wanted = sys.argv[1:] or list(MODELS)
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    for key in wanted:
        manifest[key] = build(key, MODELS[key])
    MANIFEST.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + "\n")
    print("wrote", MANIFEST)


if __name__ == "__main__":
    main()
