from pathlib import Path
from PIL import Image

out = Path('tmp/registration-check')
for name in [
    'chandra-sn1006', 'chandra-kepler', 'chandra-m87',
    'euclid-m78', 'euclid-dorado', 'euclid-abell2764', 'tess-sector-1',
    'chandra-sn1006-thumb', 'chandra-kepler-thumb', 'chandra-m87-thumb',
]:
    src = Path('public/telescopes') / (name + '.webp')
    im = Image.open(src).convert('RGB')
    dest = out / (name + '.jpg')
    im.save(dest, quality=85)
    print(name, im.size, dest)
