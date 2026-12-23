import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
obs = {row['id']: row for row in json.loads((ROOT / 'src/telescopes/telescope-observations.json').read_text(encoding='utf-8'))}
ids = [
    '2009-25f', '2023-128a', 'webb-centaurus-a-crop-nircam-and-miri-image',
    'roman-beta-carinae', 'chandra-perseus-obs-3209', 'chandra-cas-a-obs-114',
]
for identifier in ids:
    wcs = obs[identifier]['wcs']
    cd = wcs['cd']
    det = cd[0] * cd[3] - cd[1] * cd[2]
    dx = -cd[1] / det
    dy = cd[0] / det
    ang_cw = math.degrees(math.atan2(dx, dy))
    print(identifier, 'det', det, 'north FITS dx,dy', round(dx, 3), round(dy, 3),
          'N from up CW', round(ang_cw, 1), 'CCW', round(-ang_cw, 1),
          'parity', 'mirror' if det > 0 else 'normal')

comp = json.loads((ROOT / 'src/telescopes/roman-components.json').read_text(encoding='utf-8'))
print('carina releaseFilters', comp['observations']['carina']['releaseFilters'])
print('lmc releaseFilters', comp['observations']['lmc']['releaseFilters'])
visits = json.loads((ROOT / 'src/telescopes/roman-data.json').read_text(encoding='utf-8'))['visits']['carina']
print('carina visit filters', sorted({visit['filters'] for visit in visits}))
unused = [visit_id for visit_id, item in comp['observations']['carina']['visits'].items() if item.get('release') is False]
print('carina unused visits', unused)
lmc_unused = [visit_id for visit_id, item in comp['observations']['lmc']['visits'].items() if item.get('release') is False]
print('lmc unused count', len(lmc_unused), 'of', len(comp['observations']['lmc']['visits']))
