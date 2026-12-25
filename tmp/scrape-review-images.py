"""Collect official image file URLs from review-queue pages."""
from html.parser import HTMLParser
from urllib.parse import urljoin
from urllib.request import Request, urlopen

PAGES = [
    "https://chandra.harvard.edu/photo/2026/winter/more.html",
    "https://chandra.harvard.edu/photo/2026/doubleagn/more.html",
    "https://chandra.harvard.edu/photo/2026/sonify12/more.html",
    "https://www.esa.int/media/low-phase-angle-view-of-didymos-and-dimorphos-asteroids",
    "https://www.esa.int/media/dimorphos-moonlet-in-front-of-didymos-asteroid",
    "https://www.esa.int/media/still-image-of-dimorphos-casting-shade-on-didymos",
]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []
        self.srcs = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a" and attrs.get("href"):
            self.hrefs.append(attrs["href"])
        if tag in {"img", "source"} and attrs.get("src"):
            self.srcs.append(attrs["src"])
        if attrs.get("srcset"):
            self.srcs.append(attrs["srcset"])


def download(url):
    headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    with urlopen(Request(url, headers=headers), timeout=60) as response:
        return response.read().decode("utf-8", "replace")


for page in PAGES:
    print("\n==", page)
    parser = Links()
    parser.feed(download(page))
    seen = []
    for href in parser.hrefs + parser.srcs:
        full = urljoin(page, href)
        if any(token in full.lower() for token in (".jpg", ".jpeg", ".png", ".tif", "download", "media.esa")):
            if full not in seen:
                seen.append(full)
    for item in seen[:40]:
        print(item)
