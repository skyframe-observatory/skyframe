"""Download the ESA JUICE SOC CAD model and write an assembled GLB.

NASA has no JUICE model. ESA SciFleet publishes an older PR mesh that the
JUICE SOC says is out of date and should not be used. The current official
model is the Airbus-derived CAD set in the JUICE SPICE archive:

https://juicesoc.esac.esa.int/help/82_spacecraft_model.html
https://spiftp.esac.esa.int/data/SPICE/JUICE/misc/models/

Parts are in kilometres in their SPICE component frames. This script places
them with juice_struct_v22.bsp and juice_v47.tf, using a deployed cruise pose
from the measured solar-array, MGA, mag-boom, and Langmuir-probe kernels,
converts to metres, and writes public/jupiter/probes/juice.glb.

The PNG beside each OBJ is a preview render. Bus and solar-array OBJs carry
UVs for the shared albedo atlas in misc/models/textures/. Latest MTLs are
missing from the archive; older MTLs point map_Kd at that atlas.
"""
from pathlib import Path
from urllib.request import Request, urlopen

import numpy as np
from PIL import Image
import spiceypy as spice
import trimesh
from trimesh.visual.material import PBRMaterial

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "scripts" / ".juice-model-cache"
OUT = ROOT / "public" / "jupiter" / "probes" / "juice.glb"
MODEL_BASE = "https://spiftp.esac.esa.int/data/SPICE/JUICE/misc/models/"
TEXTURE_BASE = MODEL_BASE + "textures/"
ALBEDO = "juice_alb2.png"
KERNEL_BASE = "https://spiftp.esac.esa.int/data/SPICE/JUICE/kernels/"
LSK = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/lsk/naif0012.tls"
USER_AGENT = "SkyFrameObservatory/1.0 (JUICE model fetch)"
POSE = "2025-06-15T12:00:00"
# Struct SPK positions are relative to JUICE_SPACECRAFT_CHARGING. The SOC
# component table and Cosmographia bus offset put that origin 1.74 m along +Z
# from the launch-adapter origin used by the bus OBJ.
CHARGING_IN_SPACECRAFT_KM = (0.0, 0.0, 0.00174)

# Latest SOC OBJ for each published component. Internal boxes stay unused.
PARTS = (
    {"obj": "juice_sc_bus_v07.obj", "png": "juice_sc_bus_v07.png", "target": "JUICE", "frame": "JUICE_SPACECRAFT"},
    {"obj": "juice_sc_sapy_v02.obj", "png": "juice_sc_sapy_v02.png", "target": "JUICE_SA+Y", "frame": "JUICE_SA+Y"},
    {"obj": "juice_sc_samy_v02.obj", "png": "juice_sc_samy_v02.png", "target": "JUICE_SA-Y", "frame": "JUICE_SA-Y"},
    {"obj": "juice_sc_mga_apm_v04.obj", "png": "juice_sc_mga_apm_v04.png", "target": "JUICE_MGA_APM", "frame": "JUICE_MGA_AZ"},
    {"obj": "juice_sc_mga_dish_v04.obj", "png": "juice_sc_mga_dish_v04.png", "target": "JUICE_MGA", "frame": "JUICE_MGA"},
    {"obj": "juice_sc_mag_v06.obj", "png": "juice_sc_mag_v06.png", "target": "JUICE_MAG_BOOM", "frame": "JUICE_MAG_BOOM"},
    {"obj": "juice_sc_rwi_v04.obj", "png": "juice_sc_rwi_v04.png", "target": "JUICE_RPWI_RWI", "frame": "JUICE_RPWI_RWI"},
    {"obj": "juice_sc_scm_v03.obj", "png": "juice_sc_scm_v03.png", "target": "JUICE_RPWI_SCM", "frame": "JUICE_RPWI_SCM"},
    {"obj": "juice_sc_lpb1_v02.obj", "png": "juice_sc_lpb1_v02.png", "target": "JUICE_RPWI_LPB1", "frame": "JUICE_RPWI_LPB1"},
    {"obj": "juice_sc_lpb2_v02.obj", "png": "juice_sc_lpb2_v02.png", "target": "JUICE_RPWI_LPB2", "frame": "JUICE_RPWI_LPB2"},
    {"obj": "juice_sc_lpb3_v02.obj", "png": "juice_sc_lpb3_v02.png", "target": "JUICE_RPWI_LPB3", "frame": "JUICE_RPWI_LPB3"},
    {"obj": "juice_sc_lpb4_v02.obj", "png": "juice_sc_lpb4_v02.png", "target": "JUICE_RPWI_LPB4", "frame": "JUICE_RPWI_LPB4"},
    {"obj": "juice_sc_gala_v02.obj", "png": "juice_sc_gala_v02.png", "target": "JUICE_GALA", "frame": "JUICE_GALA_BASE"},
    {"obj": "juice_sc_janus_v02.obj", "png": "juice_sc_janus_v02.png", "target": "JUICE_JANUS", "frame": "JUICE_JANUS"},
    {"obj": "juice_sc_jmc1_v02.obj", "png": "juice_sc_jmc1_v02.png", "target": "JUICE_JMC-1", "frame": "JUICE_JMC-1"},
    {"obj": "juice_sc_jmc2_v02.obj", "png": "juice_sc_jmc2_v02.png", "target": "JUICE_JMC-2", "frame": "JUICE_JMC-2"},
    {"obj": "juice_sc_majis_v02.obj", "png": "juice_sc_majis_v02.png", "target": "JUICE_MAJIS", "frame": "JUICE_MAJIS_BASE"},
    {"obj": "juice_sc_navcam1_v01.obj", "png": "juice_sc_navcam1_v01.png", "target": "JUICE_NAVCAM-1", "frame": "JUICE_NAVCAM-1"},
    {"obj": "juice_sc_navcam2_v01.obj", "png": "juice_sc_navcam2_v01.png", "target": "JUICE_NAVCAM-2", "frame": "JUICE_NAVCAM-2"},
    {"obj": "juice_sc_pep_jdc_v02.obj", "png": "juice_sc_pep_jdc_v02.png", "target": "JUICE_PEP_JDC", "frame": "JUICE_PEP_JDC"},
    {"obj": "juice_sc_pep_jei_v02.obj", "png": "juice_sc_pep_jei_v02.png", "target": "JUICE_PEP_JEI", "frame": "JUICE_PEP_JEI"},
    {"obj": "juice_sc_pep_jeni_v02.obj", "png": "juice_sc_pep_jeni_v02.png", "target": "JUICE_PEP_JENI", "frame": "JUICE_PEP_JENI"},
    {"obj": "juice_sc_pep_jna_v02.obj", "png": "juice_sc_pep_jna_v02.png", "target": "JUICE_PEP_JNA", "frame": "JUICE_PEP_JNA"},
    {"obj": "juice_sc_pep_nim_v02.obj", "png": "juice_sc_pep_nim_v02.png", "target": "JUICE_PEP_NIM", "frame": "JUICE_PEP_NIM"},
    {"obj": "juice_sc_swi_v03.obj", "png": "juice_sc_swi_v03.png", "target": "JUICE_SWI_FULL", "frame": "JUICE_SWI_BASE"},
    {"obj": "juice_sc_uvs_v01.obj", "png": "juice_sc_uvs_v01.png", "target": "JUICE_UVS", "frame": "JUICE_UVS"},
    {"obj": "juice_sc_rimepx_v03.obj", "png": "juice_sc_rimepx_v03.png", "target": "JUICE_RIME+X", "frame": "JUICE_RIME_BASE"},
    {"obj": "juice_sc_rimemx_v03.obj", "png": "juice_sc_rimemx_v03.png", "target": "JUICE_RIME-X", "frame": "JUICE_RIME_BASE"},
    {"obj": "juice_sc_str1_v02.obj", "png": "juice_sc_str1_v02.png", "target": "JUICE_STR-OH1", "frame": "JUICE_STR-OH1"},
    {"obj": "juice_sc_str2_v02.obj", "png": "juice_sc_str2_v02.png", "target": "JUICE_STR-OH2", "frame": "JUICE_STR-OH2"},
    {"obj": "juice_sc_str3_v02.obj", "png": "juice_sc_str3_v02.png", "target": "JUICE_STR-OH3", "frame": "JUICE_STR-OH3"},
)

KERNELS = (
    (LSK, "naif0012.tls"),
    (KERNEL_BASE + "sclk/juice_step_261209_v01.tsc", "juice_step_261209_v01.tsc"),
    (KERNEL_BASE + "fk/juice_v47.tf", "juice_v47.tf"),
    (KERNEL_BASE + "spk/juice_struct_v22.bsp", "juice_struct_v22.bsp"),
    (KERNEL_BASE + "ck/juice_magboom_s230425_v02.bc", "juice_magboom_s230425_v02.bc"),
    (KERNEL_BASE + "ck/juice_lpbooms_s230504_v01.bc", "juice_lpbooms_s230504_v01.bc"),
    (KERNEL_BASE + "ck/juice_sa_meas_250101_260101_s260113_v01.bc", "juice_sa_meas_250101_260101_s260113_v01.bc"),
    (KERNEL_BASE + "ck/juice_mga_meas_250101_260101_s260113_v01.bc", "juice_mga_meas_250101_260101_s260113_v01.bc"),
)


def download(url: str, name: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / name
    if path.exists() and path.stat().st_size > 200:
        print("skip", name)
        return path
    print("get", name)
    partial = CACHE / (name + ".part")
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=180) as response:
        partial.write_bytes(response.read())
    partial.replace(path)
    if path.stat().st_size < 200:
        path.unlink(missing_ok=True)
        raise RuntimeError(f"too small: {name}")
    return path


def parse_obj(path: Path):
    positions, uvs, faces = [], [], []
    has_uv = False
    for raw in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split()
        kind = parts[0]
        if kind == "v":
            positions.append((float(parts[1]), float(parts[2]), float(parts[3])))
        elif kind == "vt":
            uvs.append((float(parts[1]), float(parts[2])))
            has_uv = True
        elif kind == "f":
            corners = []
            for token in parts[1:]:
                bits = token.split("/")
                vertex = int(bits[0])
                uv = int(bits[1]) if len(bits) > 1 and bits[1] else 0
                corners.append((vertex, uv))
            for index in range(1, len(corners) - 1):
                faces.append((corners[0], corners[index], corners[index + 1]))
    if not positions or not faces:
        raise RuntimeError(f"empty OBJ: {path.name}")
    return positions, uvs, faces, has_uv


def mesh_from_obj(path: Path, preview_path: Path, albedo: Image.Image) -> trimesh.Trimesh:
    positions, uvs, faces, has_uv = parse_obj(path)
    if has_uv and uvs:
        vertices, texcoords, triangles = [], [], []
        lookup = {}
        for face in faces:
            triangle = []
            for vertex, uv in face:
                key = (vertex, uv)
                if key not in lookup:
                    lookup[key] = len(vertices)
                    vertices.append(positions[vertex - 1])
                    if uv:
                        texcoords.append(uvs[uv - 1])
                    else:
                        texcoords.append((0.0, 0.0))
                triangle.append(lookup[key])
            triangles.append(triangle)
        mesh = trimesh.Trimesh(vertices=np.asarray(vertices), faces=np.asarray(triangles), process=False)
        # glTF defaults metallicFactor to 1. A fully metal craft has no diffuse
        # light, so the cruise fill lights cannot show it without an environment map.
        material = PBRMaterial(baseColorTexture=albedo, metallicFactor=0.0, roughnessFactor=0.85)
        mesh.visual = trimesh.visual.TextureVisuals(uv=np.asarray(texcoords), material=material)
        return mesh
    preview = Image.open(preview_path).convert("RGB")
    color = np.asarray(preview.resize((1, 1))).reshape(3)
    mesh = trimesh.Trimesh(vertices=np.asarray(positions), faces=np.asarray([
        [corner[0] - 1 for corner in face] for face in faces
    ]), process=False)
    material = PBRMaterial(
        baseColorFactor=[int(color[0]), int(color[1]), int(color[2]), 255],
        metallicFactor=0.0,
        roughnessFactor=0.85,
    )
    mesh.visual = trimesh.visual.TextureVisuals(material=material)
    return mesh


def place_mesh(mesh: trimesh.Trimesh, target: str, frame: str, et: float) -> None:
    if target == "JUICE":
        position = np.zeros(3)
    else:
        position, _ = spice.spkpos(target, et, "JUICE_SPACECRAFT", "NONE", "JUICE_SPACECRAFT_CHARGING")
        position = np.asarray(position) + np.asarray(CHARGING_IN_SPACECRAFT_KM)
    rotation = np.asarray(spice.pxform(frame, "JUICE_SPACECRAFT", et))
    transform = np.eye(4)
    transform[:3, :3] = rotation
    transform[:3, 3] = position
    mesh.apply_transform(transform)
    mesh.apply_scale(1000.0)


def main() -> None:
    for part in PARTS:
        download(MODEL_BASE + part["obj"], part["obj"])
        download(MODEL_BASE + part["png"], part["png"])
    download(TEXTURE_BASE + ALBEDO, ALBEDO)
    kernel_paths = [download(url, name) for url, name in KERNELS]
    spice.kclear()
    for path in kernel_paths:
        spice.furnsh(str(path))
    et = spice.str2et(POSE)
    albedo = Image.open(CACHE / ALBEDO).convert("RGB")
    scene = trimesh.Scene()
    for part in PARTS:
        print("place", part["obj"])
        mesh = mesh_from_obj(CACHE / part["obj"], CACHE / part["png"], albedo)
        place_mesh(mesh, part["target"], part["frame"], et)
        scene.add_geometry(mesh, geom_name=part["obj"])
    spice.kclear()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(scene.export(file_type="glb"))
    print("wrote", OUT, OUT.stat().st_size, "bytes", "extents_m", scene.extents)


if __name__ == "__main__":
    main()
