from pathlib import Path
import re

fbx = Path(__file__).resolve().parent.joinpath("solar-orbiter-scifleet", "solar_orbiter.fbx").read_bytes()
materials = [
    "lambert2SG",
    "SOLO_low_poly_export_lambert8SG",
    "SOLO_low_poly_export_panelsSG",
    "front side panels",
    "SOLO_low_poly_export_lambert_y_zSG",
    "SOLO_low_poly_export_lambert_detailsSG",
    "SOLO_low_poly_export_lambert_y_z_topSG",
    "SOLO_low_poly_export_blinn1SG",
    "SOLO_low_poly_export_lambert_ZYSG",
    "SOLO_low_poly_export_lambert6SG",
    "SOLO_low_poly_export_lambert_x_z1SG",
    "SOLO_low_poly_export_lambert_LGASG",
    "SOLO_low_poly_export_lambert2SG",
    "SOLO_low_poly_export_lambert7SG",
    "SOLO_low_poly_export_lambert_y_z_no_botSG",
]
png = re.compile(rb"([A-Za-z0-9_]+(?:_metalness)?\.png)")
for name in materials:
    needle = name.encode("ascii")
    start = 0
    found = []
    hits = 0
    while hits < 6:
        index = fbx.find(needle, start)
        if index < 0:
            break
        window = fbx[max(0, index - 2000): index + 2000]
        for match in png.findall(window):
            item = match.decode("ascii")
            if item not in found:
                found.append(item)
        hits += 1
        start = index + len(needle)
    print(name, "hits", hits, found)
