from html.parser import HTMLParser
from io import BytesIO
import re
from urllib.request import Request, urlopen
from PIL import Image

PAGES = [
    "https://science.nasa.gov/asset/hubble/venus-cloud-tops/",
    "https://science.nasa.gov/photojournal/first-high-resolution-color-mosaic-of-curiositys-mastcam-images/",
    "https://science.nasa.gov/asset/hubble/neptune-4/",
    "https://science.nasa.gov/asset/hubble/neptune-cloud-cover-over-three-decades/",
    "https://science.nasa.gov/photojournal/spinning-jupiter-and-global-map/",
    "https://science.nasa.gov/photojournal/venus-hemispherical-globes/",
]


class Metadata(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.meta = {}
        self.hrefs = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and attrs.get("property") and attrs.get("content"):
            self.meta[attrs["property"]] = attrs["content"]
        if tag == "a" and attrs.get("href"):
            self.hrefs.append(attrs["href"])


def download(url, limit=25 * 1024 * 1024):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=60) as response:
        content = response.read(limit + 1)
    if len(content) > limit:
        raise ValueError("too large")
    return content


for page in PAGES:
    html = download(page).decode("utf-8", "replace")
    meta = Metadata(html)
    print("PAGE", page)
    print(" og", meta.meta.get("og:image"))
    downloads = [href for href in meta.hrefs if re.search(r"\.(jpg|jpeg|png|tif|tiff)(?:$|\?)", href, re.I)]
    for href in downloads[:6]:
        url = href if href.startswith("http") else "https://science.nasa.gov" + href
        try:
            blob = download(url)
            with Image.open(BytesIO(blob)) as image:
                image.load()
                print(" ", image.size, len(blob), url)
        except Exception as error:
            print("  FAIL", url, error)
    og = meta.meta.get("og:image")
    if og:
        try:
            blob = download(og)
            with Image.open(BytesIO(blob)) as image:
                image.load()
                print(" ogsize", image.size, len(blob))
        except Exception as error:
            print(" og FAIL", error)
