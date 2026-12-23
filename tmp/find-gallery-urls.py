import re
from html.parser import HTMLParser
from urllib.parse import urljoin
from urllib.request import Request, urlopen

UA = {'User-Agent': 'SkyFrameObservatory/catalog-refresh'}
PAGES = [
    'https://www.chandra.harvard.edu/photo/2026/tycho/',
    'https://chandra.harvard.edu/photo/2008/sn1006c/',
    'https://chandra.harvard.edu/photo/2007/kepler/index.html',
    'https://chandra.harvard.edu/photo/2026/m87/',
    'https://www.esa.int/media/euclid-s-new-image-of-star-forming-region-messier-78-en-378152',
    'https://www.esa.int/media/euclid-s-new-image-of-the-dorado-group-of-galaxies-en-378161',
    'https://www.esa.int/media/euclid-s-new-view-of-galaxy-cluster-abell-2764-en-378176',
    'https://svs.gsfc.nasa.gov/13069/',
    'https://science.nasa.gov/missions/tess/first-light-tess-shares-first-science-image-in-hunt-to-find-new-worlds/',
]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []
        self.srcs = []

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get('href'):
            self.hrefs.append(attrs['href'])
        if attrs.get('src'):
            self.srcs.append(attrs['src'])


for url in PAGES:
    print('\n===', url)
    try:
        with urlopen(Request(url, headers=UA), timeout=40) as response:
            html = response.read().decode('utf-8', 'replace')
            final = response.geturl()
    except Exception as error:
        print('FAIL', error)
        continue
    parser = Links()
    parser.feed(html)
    candidates = []
    for item in parser.hrefs + parser.srcs:
        full = urljoin(final, item)
        if re.search(r'\.(jpe?g|png|tif{1,2}|webp)(?:$|\?)', full, re.I) or 'download' in full.lower() or 'jpg' in full.lower():
            candidates.append(full)
    for item in list(dict.fromkeys(candidates))[:25]:
        print(item)
