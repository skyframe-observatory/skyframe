from html.parser import HTMLParser
from urllib.parse import urljoin
from urllib.request import Request, urlopen

PAGES = [
    "https://www.esa.int/media/dimorphos-moonlet-in-front-of-didymos-asteroid",
    "https://www.esa.int/media/low-phase-angle-view-of-didymos-and-dimorphos-asteroids",
    "https://www.esa.int/media/still-image-of-dimorphos-casting-shade-on-didymos",
]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a" and attrs.get("href"):
            self.hrefs.append(attrs["href"])


for page in PAGES:
    print("\n==", page)
    html = urlopen(Request(page, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=60).read().decode("utf-8", "replace")
    parser = Links()
    parser.feed(html)
    for href in parser.hrefs:
        full = urljoin(page, href)
        if "?dl" in full or full.lower().endswith((".png", ".jpg", ".jpeg")):
            print(full)
    if "Standard Licence" in html or "CC BY" in html:
        print("licence mention found")
