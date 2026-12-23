import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
obs = {row['id']: row for row in json.loads((ROOT / 'src/telescopes/telescope-observations.json').read_text(encoding='utf-8'))}
out = ROOT / 'tmp' / 'registration-check'
ids = ['2009-25f', '2023-128a', 'webb-centaurus-a-crop-nircam-and-miri-image', 'roman-beta-carinae', 'chandra-perseus-obs-3209']
for identifier in ids:
    image = Image.open(ROOT / 'public' / 'telescopes' / (identifier + '.webp')).convert('RGB')
    image.thumbnail((900, 900))
    draw = ImageDraw.Draw(image)
    wcs = obs[identifier]['wcs']
    cd = wcs['cd']
    det = cd[0] * cd[3] - cd[1] * cd[2]
    # North and east pixel steps in FITS coordinates (x right, y up).
    nx, ny = -cd[1] / det, cd[0] / det
    ex, ey = cd[3] / det, -cd[2] / det
    scale = 80 / math.hypot(nx, ny)
    cx, cy = image.size[0] / 2, image.size[1] / 2
    # Display y grows downward.
    def tip(dx, dy):
        return cx + dx * scale, cy - dy * scale
    draw.line((cx, cy, *tip(nx, ny)), fill=(0, 255, 80), width=4)
    draw.line((cx, cy, *tip(ex, ey)), fill=(80, 180, 255), width=4)
    draw.text((tip(nx, ny)[0] + 4, tip(nx, ny)[1] - 8), 'N', fill=(0, 255, 80))
    draw.text((tip(ex, ey)[0] + 4, tip(ex, ey)[1] - 8), 'E', fill=(80, 180, 255))
    image.save(out / (identifier + '-arrows.jpg'), quality=88)
    print(identifier, 'N display', tuple(round(v, 1) for v in tip(nx, ny)), 'E display', tuple(round(v, 1) for v in tip(ex, ey)))

# Recrop Centaurus compass from the lower-left of the science frame, above the color key.
cena = Image.open(out / 'cena-compass-page.jpg').convert('RGB')
w, h = cena.size
cena.crop((0, int(h * 0.70), int(w * 0.28), int(h * 0.86))).save(out / 'cena-compass-corner.jpg', quality=90)
