from html.parser import HTMLParser
from io import BytesIO
import re
from urllib.parse import urljoin
from urllib.request import Request, urlopen
from PIL import Image

PAGES = [
    "https://science.nasa.gov/photojournal/venus-cloud-tops-viewed-by-hubble/",
    "https://science.nasa.gov/photojournal/hubble-views-ancient-storm-in-the-atmosphere-of-jupiter-full-disk/",
    "https://science.nasa.gov/photojournal/uranus/",
    "https://science.nasa.gov/photojournal/neptune-full-disk/",
    "https://science.nasa.gov/photojournal/hubble-observes-the-planet-uranus/",
    "https://science.nasa.gov/photojournal/saturn-from-far-and-near/",
    "https://science.nasa.gov/photojournal/neptunes-southern-hemisphere/",
]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            href = dict(attrs).get("href")
            if href:
                self.hrefs.append(href)


def download(url, limit=25 * 1024 * 1024):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=60) as response:
        content = response.read(limit + 1)
        final = response.geturl()
    if len(content) > limit:
        raise ValueError("too large")
    return content, final


for page in PAGES:
    html, _ = download(page)
    parser = Links()
    parser.feed(html.decode("utf-8", "replace"))
    tiffs = [urljoin(page, href) for href in parser.hrefs if re.search(r"\.(tif|tiff)(?:$|\?)", href, re.I)]
    print("PAGE", page)
    for href in tiffs[:4]:
        try:
            blob, final = download(href)
            with Image.open(BytesIO(blob)) as image:
                image.load()
                print(" ", image.size, len(blob), final)
        except Exception as error:
            print("  FAIL", href, error)
