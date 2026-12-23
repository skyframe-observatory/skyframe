import json
import math
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import maximum_filter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tmp' / 'registration-check'
obs = {row['id']: row for row in json.loads((ROOT / 'src/telescopes/telescope-observations.json').read_text(encoding='utf-8'))}
record = obs['2009-25f']
image = Image.open(ROOT / 'public/telescopes/2009-25f.webp').convert('RGB')
arr = np.asarray(image).astype(float)
gray = arr.mean(axis=2)
scale = image.size[0] / record['wcs']['dimension'][0]


def sky_to_pixel(wcs, ra, dec):
    a0, d0 = np.radians(wcs['sky'])
    a = math.radians(ra)
    d = math.radians(dec)
    cosc = math.sin(d0) * math.sin(d) + math.cos(d0) * math.cos(d) * math.cos(a - a0)
    xi = math.degrees(math.cos(d) * math.sin(a - a0) / cosc)
    eta = math.degrees((math.cos(d0) * math.sin(d) - math.sin(d0) * math.cos(d) * math.cos(a - a0)) / cosc)
    cd = np.array(wcs['cd'], float).reshape(2, 2)
    dx, dy = np.linalg.inv(cd) @ np.array([xi, eta])
    return wcs['pixel'][0] + dx, wcs['pixel'][1] + dy


query = ("SELECT TOP 40 ra, dec, phot_g_mean_mag FROM gaiadr3.gaia_source WHERE 1=CONTAINS(POINT('ICRS',ra,dec),"
         "CIRCLE('ICRS',258.456751,-37.1161973,0.08)) AND phot_g_mean_mag < 15.5 ORDER BY phot_g_mean_mag")
data = urllib.parse.urlencode({'REQUEST': 'doQuery', 'LANG': 'ADQL', 'FORMAT': 'json', 'QUERY': query}).encode()
request = urllib.request.Request('https://gea.esac.esa.int/tap-server/tap/sync', data=data,
                                 headers={'User-Agent': 'skyframe-validate/1.0'})
with urllib.request.urlopen(request, timeout=120) as response:
    stars = json.loads(response.read())['data']

# Detect compact peaks.
blur = gray
peaks = (blur == maximum_filter(blur, size=9)) & (blur > np.percentile(blur, 99.2))
ys, xs = np.where(peaks)
print('peaks', len(xs), 'stars', len(stars))

predicted = []
for ra, dec, mag in stars:
    px, py = sky_to_pixel(record['wcs'], ra, dec)
    x = (px - 0.5) * scale
    y = image.size[1] - (py - 0.5) * scale
    if 8 <= x < image.size[0] - 8 and 8 <= y < image.size[1] - 8:
        predicted.append((x, y, mag, ra, dec))
print('predicted in frame', len(predicted))
for item in predicted:
    print('  pred', tuple(round(v, 1) if isinstance(v, float) else v for v in item[:3]))

best = None
for dx in range(-80, 81, 2):
    for dy in range(-80, 81, 2):
        matches = 0
        for x, y, mag, *_ in predicted:
            xx, yy = x + dx, y + dy
            if 0 <= xx < image.size[0] and 0 <= yy < image.size[1]:
                patch = gray[int(yy) - 3:int(yy) + 4, int(xx) - 3:int(xx) + 4]
                if patch.size and patch.max() > 80 and patch.max() > patch.mean() + 25:
                    matches += 1
        score = (matches, -abs(dx) - abs(dy))
        if best is None or score > best[0]:
            best = (score, dx, dy, matches)
print('best translation', best)

# Also report local brightness at predicted positions.
for x, y, mag, ra, dec in predicted:
    patch = gray[int(y) - 4:int(y) + 5, int(x) - 4:int(x) + 5]
    print(f'G={mag:.2f} at ({x:.1f},{y:.1f}) max {patch.max():.1f} mean {patch.mean():.1f}')

overlay = image.copy()
draw = ImageDraw.Draw(overlay)
for x, y, mag, *_ in predicted:
    r = 7
    draw.ellipse((x - r, y - r, x + r, y + r), outline=(0, 255, 80), width=2)
overlay.thumbnail((900, 1050))
overlay.save(OUT / '2009-25f-gaia-all.jpg', quality=88)

# Perseus side-by-side
ours = Image.open(ROOT / 'public/telescopes/chandra-perseus-obs-3209.webp').convert('RGB')
published = Image.open(OUT / 'perseus_xray_3color.jpg').convert('RGB')
ours_core = ours.crop((300, 250, 740, 690)).resize((420, 420))
pub_core = published.resize((420, 420))
canvas = Image.new('RGB', (860, 450), (8, 8, 8))
canvas.paste(ours_core, (10, 20))
canvas.paste(pub_core, (430, 20))
canvas.save(OUT / 'perseus-side-by-side.jpg', quality=90)
print('wrote overlays')
