import json
import math
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tmp' / 'registration-check'
obs = {row['id']: row for row in json.loads((ROOT / 'src/telescopes/telescope-observations.json').read_text(encoding='utf-8'))}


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


def gaia(ra, dec, radius, limit=40):
    query = ("SELECT TOP {n} ra, dec, phot_g_mean_mag FROM gaiadr3.gaia_source WHERE 1=CONTAINS(POINT('ICRS',ra,dec),"
             "CIRCLE('ICRS',{ra},{dec},{r})) AND phot_g_mean_mag < 14 ORDER BY phot_g_mean_mag").format(
        n=limit, ra=ra, dec=dec, r=radius)
    data = urllib.parse.urlencode({'REQUEST': 'doQuery', 'LANG': 'ADQL', 'FORMAT': 'json', 'QUERY': query}).encode()
    request = urllib.request.Request('https://gea.esac.esa.int/tap-server/tap/sync', data=data,
                                     headers={'User-Agent': 'skyframe-validate/1.0'})
    with urllib.request.urlopen(request, timeout=120) as response:
        return json.loads(response.read())['data']


# Butterfly offset: mark Gaia stars on the preview.
record = obs['2009-25f']
image = Image.open(ROOT / 'public/telescopes/2009-25f.webp').convert('RGB')
scale = image.size[0] / record['wcs']['dimension'][0]
draw = ImageDraw.Draw(image)
stars = gaia(*record['wcs']['sky'], 0.04, 25)
inside = 0
for ra, dec, mag in stars:
    px, py = sky_to_pixel(record['wcs'], ra, dec)
    x = (px - 0.5) * scale
    y = image.size[1] - (py - 0.5) * scale
    if 0 <= x < image.size[0] and 0 <= y < image.size[1]:
        inside += 1
        r = 8 if mag < 12 else 5
        draw.ellipse((x - r, y - r, x + r, y + r), outline=(0, 255, 80), width=2)
image.thumbnail((900, 1050))
image.save(OUT / '2009-25f-gaia.jpg', quality=88)
print('butterfly gaia stars in frame', inside, 'of', len(stars))

# Perseus core comparison: catalog preview versus the published north-up Chandra image.
ours = Image.open(ROOT / 'public/telescopes/chandra-perseus-obs-3209.webp').convert('RGB')
published = Image.open(OUT / 'perseus_xray_3color.jpg').convert('RGB')
ours.crop((280, 220, 760, 700)).resize((360, 360)).save(OUT / 'perseus-ours-core.jpg', quality=90)
published.resize((360, 360)).save(OUT / 'perseus-published-core.jpg', quality=90)
print('perseus published', published.size, 'ours', ours.size)
