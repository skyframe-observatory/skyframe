import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tmp' / 'registration-check'
obs = {row['id']: row for row in json.loads((ROOT / 'src/telescopes/telescope-observations.json').read_text(encoding='utf-8'))}
record = obs['2009-25f']
image = Image.open(ROOT / 'public/telescopes/2009-25f.webp').convert('RGB')
arr = np.asarray(image)
scale = image.size[0] / record['wcs']['dimension'][0]
print('preview', image.size, 'catalog', record['wcs']['dimension'], 'scale', scale)
print('wcs', json.dumps(record['wcs'], indent=2)[:800])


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


import urllib.parse
import urllib.request

query = ("SELECT TOP 20 ra, dec, phot_g_mean_mag FROM gaiadr3.gaia_source WHERE 1=CONTAINS(POINT('ICRS',ra,dec),"
         "CIRCLE('ICRS',258.456751,-37.1161973,0.05)) AND phot_g_mean_mag < 13.5 ORDER BY phot_g_mean_mag")
data = urllib.parse.urlencode({'REQUEST': 'doQuery', 'LANG': 'ADQL', 'FORMAT': 'json', 'QUERY': query}).encode()
request = urllib.request.Request('https://gea.esac.esa.int/tap-server/tap/sync', data=data,
                                 headers={'User-Agent': 'skyframe-validate/1.0'})
with urllib.request.urlopen(request, timeout=120) as response:
    stars = json.loads(response.read())['data']

print('stars', len(stars))
for i, (ra, dec, mag) in enumerate(stars):
    px, py = sky_to_pixel(record['wcs'], ra, dec)
    x = (px - 0.5) * scale
    y = image.size[1] - (py - 0.5) * scale
    print(f'{i} G={mag:.2f} ra={ra:.6f} dec={dec:.6f} pix=({px:.1f},{py:.1f}) preview=({x:.1f},{y:.1f})')
    if 20 <= x < image.size[0] - 20 and 20 <= y < image.size[1] - 20:
        crop = image.crop((int(x) - 40, int(y) - 40, int(x) + 40, int(y) + 40))
        crop = crop.resize((160, 160), Image.NEAREST)
        crop.save(OUT / f'2009-25f-star-{i}.jpg', quality=90)
        patch = arr[max(0, int(y) - 12):int(y) + 13, max(0, int(x) - 12):int(x) + 13]
        print('  local max', patch.max(axis=(0, 1)), 'mean', patch.mean(axis=(0, 1)).round(1))

# Search brightest local peaks near the two G~12 stars.
gray = arr.mean(axis=2)
for i, (ra, dec, mag) in enumerate(stars[:4]):
    px, py = sky_to_pixel(record['wcs'], ra, dec)
    x = int((px - 0.5) * scale)
    y = int(image.size[1] - (py - 0.5) * scale)
    if not (0 <= x < image.size[0] and 0 <= y < image.size[1]):
        continue
    r = 80
    x0, x1 = max(0, x - r), min(image.size[0], x + r)
    y0, y1 = max(0, y - r), min(image.size[1], y + r)
    window = gray[y0:y1, x0:x1]
    yy, xx = np.unravel_index(np.argmax(window), window.shape)
    print(f'star {i} G={mag:.2f} predicted ({x},{y}) brightest nearby ({x0+xx},{y0+yy}) value {window[yy,xx]:.1f} offset px ({x0+xx-x},{y0+yy-y})')
