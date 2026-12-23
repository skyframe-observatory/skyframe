import urllib.request
from io import BytesIO
from PIL import Image

urls = [
    'https://chandra.harvard.edu/photo/2007/kepler/kepler_scale.jpg',
    'https://chandra.harvard.edu/photo/2007/kepler/kepler_xray_opt.jpg',
    'https://chandra.harvard.edu/photo/2007/kepler/index.html',
]
for url in urls:
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'SkyFrameObservatory/catalog-refresh'})
        with urllib.request.urlopen(req, timeout=60) as response:
            blob = response.read()
            print('ok', response.status, response.getheader('Content-Type'), len(blob), url)
            if 'image' in (response.getheader('Content-Type') or ''):
                image = Image.open(BytesIO(blob))
                print(' size', image.size)
    except Exception as error:
        print('fail', url, type(error).__name__, error)
