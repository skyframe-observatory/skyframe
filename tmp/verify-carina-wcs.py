"""Check crop WCS derived from the Carina preview against the stored crop."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
roman = json.loads((ROOT / "src/telescopes/roman-data.json").read_text(encoding="utf-8"))
parent = roman["wcs"]["carina"]
stored = next(
    item for item in json.loads((ROOT / "src/telescopes/telescope-observations.json").read_text(encoding="utf-8"))
    if item["id"] == "roman-carina-clouds"
)["wcs"]

preview_w, preview_h = 2000, 1244
scale_x = parent["dimension"][0] / preview_w
scale_y = parent["dimension"][1] / preview_h
preview_pixel = [
    (parent["pixel"][0] - 0.5) / scale_x + 0.5,
    (parent["pixel"][1] - 0.5) / scale_y + 0.5,
]
preview_pixel_simple = [parent["pixel"][0] / scale_x, parent["pixel"][1] / scale_y]
print("scale", scale_x, scale_y)
print("preview pixel half", preview_pixel)
print("preview pixel simple", preview_pixel_simple)
print("stored", stored)

left, top, width, height = 440, 385, 1050, 740
# FITS y is up from the bottom. Crop bottom in preview pixels from bottom:
# preview height 1244, crop top 385, crop height 740, so bottom edge from top is 1125.
# One-based FITS y of the crop's bottom pixel center:
# image row from top `top+height-1` maps to FITS y = preview_h - (top+height-1)
crop_bottom_fits = preview_h - (top + height) + 1  # 1-based y of bottom row? 
print("crop_bottom_fits guess", crop_bottom_fits)

for name, pp in [("half", preview_pixel), ("simple", preview_pixel_simple)]:
    # CRPIX relative to crop, FITS bottom-left, one-based
    crpix_x = pp[0] - left
    # preview FITS y of a top-origin row `top` (0-based):
    # FITS y = preview_h - top   for the top edge? 
    # PIL row 0 is FITS y = preview_h
    # crop top row PIL `top` corresponds to FITS y_preview = preview_h - top
    # crop's own FITS y=1 is the bottom row of the crop, PIL row top+height-1
    # preview FITS y of crop bottom row = preview_h - (top + height - 1)
    crop_bottom_preview_fits = preview_h - (top + height - 1)
    crpix_y = pp[1] - (crop_bottom_preview_fits - 1)
    print(name, "crpix", crpix_x, crpix_y)
    print("  stored pixel", stored["pixel"])

# Alternative: keep top-left and shift CRPIX by crop origin in FITS space
print("cd parent", parent["cd"])
print("cd stored", stored["cd"])
print("cd scaled x", [c * (scale_x if i % 2 == 0 else scale_y) for i, c in enumerate(parent["cd"])])
