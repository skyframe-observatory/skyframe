"""Mark Gaia stars predicted by the derived WCS on the Carina galaxy close-up."""
import importlib.util
import json
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("validate", ROOT / "scripts/validate-sky-registration.py")
validate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(validate)

catalog = json.loads((ROOT / "src/telescopes/telescope-observations.json").read_text(encoding="utf-8"))
item = next(row for row in catalog if row["id"] == "roman-carina-background-galaxy")
wcs = item["wcs"]
width, height = wcs["dimension"]
# Image center in FITS pixels, then sky.
ra_c, dec_c = validate.tan_to_sky(wcs, np.array([width / 2 + 0.5]), np.array([height / 2 + 0.5]))
ra_c, dec_c = float(ra_c[0]), float(dec_c[0])
print("center", ra_c, dec_c)

query = (
    "SELECT TOP 200 ra, dec, phot_g_mean_mag FROM gaiadr3.gaia_source WHERE 1=CONTAINS("
    "POINT('ICRS',ra,dec),CIRCLE('ICRS',{ra},{dec},0.03)) AND phot_g_mean_mag < 18 "
    "ORDER BY phot_g_mean_mag"
).format(ra=ra_c, dec=dec_c)
data = urllib.parse.urlencode({"REQUEST": "doQuery", "LANG": "ADQL", "FORMAT": "json", "QUERY": query}).encode()
request = urllib.request.Request(validate.GAIA, data=data, headers={"User-Agent": "skyframe-validate/1.0"})
stars = json.loads(urllib.request.urlopen(request, timeout=120).read())["data"]
print("stars", len(stars))

image = Image.open(ROOT / "public/telescopes/roman-carina-background-galaxy.webp").convert("RGB")
draw = ImageDraw.Draw(image)
ra = np.array([s[0] for s in stars], float)
dec = np.array([s[1] for s in stars], float)
mag = np.array([s[2] for s in stars], float)
px, py, front = validate.sky_to_tan(wcs, ra, dec)
near = []
for i in range(len(stars)):
    u = (px[i] - 0.5) / width
    v = (py[i] - 0.5) / height
    col = u * image.width
    row = (1 - v) * image.height
    if front[i] and -40 <= col <= image.width + 40 and -40 <= row <= image.height + 40:
        near.append((float(mag[i]), float(col), float(row)))
        radius = 16 if mag[i] < 16 else 9
        draw.ellipse((col - radius, row - radius, col + radius, row + radius), outline=(0, 255, 80), width=3)
print("near", len(near))
for row in sorted(near)[:20]:
    print("G {:.2f} col {:.1f} row {:.1f}".format(*row))
image.save(ROOT / "tmp/preview-crops/galaxy-gaia.jpg", quality=90)
