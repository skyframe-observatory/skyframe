from pathlib import Path
import numpy as np
import trimesh

path = Path(r"g:\Repos\telescope-replay\public\sun\probes\solar-orbiter.glb")
scene = trimesh.load(path, force="scene")
print("extents", scene.extents)
shield = None
for node in scene.graph.nodes_geometry:
    transform, geom_name = scene.graph.get(node)
    if "y_z_top" not in geom_name:
        continue
    mesh = scene.geometry[geom_name].copy()
    mesh.apply_transform(transform)
    shield = mesh
    print("shield node", node, "geom", geom_name)
    print(" centroid", mesh.centroid, "bounds", mesh.bounds)
    print(" mean normal", mesh.face_normals.mean(0))
if shield is None:
    raise SystemExit("no heat shield mesh")
# After orientation, heat shield should sit on the -Z side of the bus.
print("scene z bounds", scene.bounds[:, 2])
