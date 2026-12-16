"""Download NASA Orion Capsule STL and convert to a painted GLB for Artemis replays.

NASA only publishes Orion as printable STL (no textures). Paint a flight-like
palette from geometry so Inspect / replay aren't a flat white shell.
"""
from pathlib import Path
from urllib.request import urlretrieve

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "lunar" / "probes"
TMP = ROOT / "tmp" / "orion"
OUT.mkdir(parents=True, exist_ok=True)
TMP.mkdir(parents=True, exist_ok=True)

# Flight-configuration capsule (no forward bay cover). NASA 3D Resources / public domain.
STL_URL = (
    "https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/"
    "3D%20Printing/Orion%20Capsule/Orion%20Capsule%20(no%20fbc).stl"
)
STL_PATH = TMP / "orion-no-fbc.stl"
GLB_PATH = OUT / "orion.glb"

# Approximate Orion materials from public NASA renders (Avcoat / TPS / structure).
HEAT_SHIELD = [42, 40, 38, 255]
BACKSHELL = [236, 238, 242, 255]
STRUCTURE = [168, 174, 182, 255]
DARK_TRIM = [58, 62, 68, 255]


def paint_orion(mesh) -> None:
    """Assign face colors from local height and outward normals."""
    import trimesh

    faces = mesh.faces
    vertices = mesh.vertices
    normals = mesh.face_normals
    centers = vertices[faces].mean(axis=1)
    # Capsule long axis is the largest extent.
    axis = int(np.argmax(mesh.extents))
    lo, hi = float(centers[:, axis].min()), float(centers[:, axis].max())
    span = max(hi - lo, 1e-9)
    t = (centers[:, axis] - lo) / span
    # Heat shield is the aft dome (low end of the long axis).
    aft = t < 0.18
    forward = t > 0.78
    radial = np.linalg.norm(np.delete(centers, axis, axis=1), axis=1)
    radial_max = float(np.percentile(radial, 98))
    rim = radial > radial_max * 0.92
    # Faces looking "aft" reinforce heat-shield paint.
    axis_basis = np.zeros(3)
    axis_basis[axis] = 1.0
    aft_facing = normals @ axis_basis < -0.35

    colors = np.tile(BACKSHELL, (len(faces), 1))
    band = (t > 0.35) & (t < 0.62) & ~rim
    colors[band] = BACKSHELL
    colors[forward | rim] = STRUCTURE
    colors[forward & ~rim] = DARK_TRIM
    colors[aft | aft_facing] = HEAT_SHIELD
    mesh.visual = trimesh.visual.ColorVisuals(mesh, face_colors=colors)


def main() -> None:
    import trimesh

    if not STL_PATH.exists() or STL_PATH.stat().st_size < 1000:
        print("download", STL_URL)
        urlretrieve(STL_URL, STL_PATH)
    print("stl", STL_PATH, STL_PATH.stat().st_size)

    mesh = trimesh.load_mesh(STL_PATH)
    if isinstance(mesh, trimesh.Scene):
        mesh = trimesh.util.concatenate(tuple(mesh.geometry.values()))
    # Printable STL is 1:30 in centimetres; normalize so the capsule diameter is ~5 m.
    diameter = float(max(mesh.extents[0], mesh.extents[2]))
    mesh.apply_scale(5.0 / diameter)
    paint_orion(mesh)
    print("extents_m", mesh.extents, "faces", len(mesh.faces))
    GLB_PATH.write_bytes(mesh.export(file_type="glb"))
    print("wrote", GLB_PATH, GLB_PATH.stat().st_size)


if __name__ == "__main__":
    main()
