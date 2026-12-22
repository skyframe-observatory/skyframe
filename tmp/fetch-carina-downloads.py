"""Find official Carina mosaic download URLs on the NASA asset page."""
from html.parser import HTMLParser
from urllib.request import Request, urlopen

URL = "https://science.nasa.gov/asset/roman/carina-nebula-complex/"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        href = attrs.get("href") or attrs.get("src")
        if href:
            self.links.append(href)


html = urlopen(Request(URL, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=40).read().decode("utf-8", "replace")
page = Page()
page.feed(html)
for href in dict.fromkeys(page.links):
    if any(token in href.lower() for token in ("jpg", "jpeg", "tif", "download", "assets.science", "stsci")):
        print(href)
