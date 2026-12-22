"""Derive display WCS for Carina close-ups from the mosaic AVM and matched boxes."""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
parent = json.loads((ROOT / "src/telescopes/roman-data.json").read_text(encoding="utf-8"))["wcs"]["carina"]
mosaic = Image.open(ROOT / "tmp/carina-original.jpg")
assert mosaic.size == (6000, 3731)

# Boxes on the 6000 px mosaic, PIL top-left, visually checked against each displayed webp.
boxes = {
    "roman-star-formation-comparison": (2668, 2514, 506, 300),
    "roman-carina-jewel-box": (4317, 2723, 789, 444),
    "roman-carina-active-jet": (3557, 1990, 195, 110),
    "roman-carina-background-galaxy": (5618, 3297, 134, 75),
    "roman-carina-planetary-nebula": (1149, 2571, 332, 188),
}


def preview_wcs(parent_wcs, preview_size):
    scale_x = parent_wcs["dimension"][0] / preview_size[0]
    scale_y = parent_wcs["dimension"][1] / preview_size[1]
    pixel = [
        (parent_wcs["pixel"][0] - 0.5) / scale_x + 0.5,
        (parent_wcs["pixel"][1] - 0.5) / scale_y + 0.5,
    ]
    cd = [
        parent_wcs["cd"][0] * scale_x,
        parent_wcs["cd"][1] * scale_y,
        parent_wcs["cd"][2] * scale_x,
        parent_wcs["cd"][3] * scale_y,
    ]
    return {"dimension": list(preview_size), "pixel": pixel, "sky": parent_wcs["sky"], "cd": cd}


def crop_wcs(parent_wcs, parent_size, left, top, width, height, display_size):
    crpix = [
        parent_wcs["pixel"][0] - left,
        parent_wcs["pixel"][1] - (parent_size[1] - top - height),
    ]
    scale_x = width / display_size[0]
    scale_y = height / display_size[1]
    pixel = [
        (crpix[0] - 0.5) / scale_x + 0.5,
        (crpix[1] - 0.5) / scale_y + 0.5,
    ]
    cd = [
        parent_wcs["cd"][0] * scale_x,
        parent_wcs["cd"][1] * scale_y,
        parent_wcs["cd"][2] * scale_x,
        parent_wcs["cd"][3] * scale_y,
    ]
    return {
        "dimension": list(display_size),
        "pixel": pixel,
        "sky": parent_wcs["sky"],
        "cd": cd,
    }


# Control: the stored clouds crop was taken from the 2000x1244 preview.
preview = preview_wcs(parent, (2000, 1244))
control = crop_wcs(preview, (2000, 1244), 440, 385, 1050, 740, (1050, 740))
stored = next(
    item["wcs"]
    for item in json.loads((ROOT / "src/telescopes/telescope-observations.json").read_text(encoding="utf-8"))
    if item["id"] == "roman-carina-clouds"
)
print("control pixel", control["pixel"])
print("stored pixel", stored["pixel"])
print("control cd", control["cd"])
print("stored cd", stored["cd"])

mosaic_wcs = preview_wcs(parent, mosaic.size)
print("mosaic pixel", mosaic_wcs["pixel"])
entries = {}
for gid, (left, top, width, height) in boxes.items():
    display = Image.open(ROOT / f"public/telescopes/{gid}.webp").size
    wcs = crop_wcs(mosaic_wcs, mosaic.size, left, top, width, height, display)
    entries[gid] = wcs
    print(gid, display, "box", left, top, width, height)
    print("  pixel", wcs["pixel"])
    print("  cd", wcs["cd"])

(ROOT / "tmp/carina-closeup-wcs.json").write_text(json.dumps(entries, indent=2), encoding="utf-8")
