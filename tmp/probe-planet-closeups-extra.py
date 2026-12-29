from html import unescape
from html.parser import HTMLParser
from io import BytesIO
import json
import re
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from PIL import Image

URLS = [
    "https://science.nasa.gov/photojournal/uranus/",
    "https://science.nasa.gov/photojournal/uranus-toward-the-planets-pole-of-rotation/",
    "https://science.nasa.gov/photojournal/neptunes-southern-hemisphere/",
    "https://photojournal.jpl.nasa.gov/catalog/PIA05389",
    "https://science.nasa.gov/asset/hubble/multiwavelength-opal-saturn/",
    "https://science.nasa.gov/asset/hubble/opal-jupiter-observations/",
]


class Metadata(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.meta = {}
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and attrs.get("property") and attrs.get("content"):
            self.meta[attrs["property"]] = attrs["content"]


def download(url, limit=20 * 1024 * 1024):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=40) as response:
        content = response.read(limit + 1)
    if len(content) > limit:
        raise ValueError("too large")
    return content


def main():
    results = []
    for url in URLS:
        try:
            html = download(url).decode("utf-8", "replace")
            meta = Metadata(html).meta
            credit_match = re.search(r"Credits?:\s*</[^>]+>\s*<[^>]+>(.*?)</", html, re.S | re.I)
            credit = " ".join(unescape(re.sub(r"<[^>]*>", " ", credit_match[1] if credit_match else "")).split())
            if not credit:
                credit_match = re.search(r"Credit\s*</[^>]+>\s*<[^>]+>(.*?)</", html, re.S)
                credit = " ".join(unescape(re.sub(r"<[^>]*>", " ", credit_match[1] if credit_match else "")).split())
            image_url = meta.get("og:image", "")
            size = None
            if image_url:
                path = urlsplit(image_url)
                fetch = image_url
                if path.path.startswith("/dynamicimage/"):
                    fetch = "https://assets.science.nasa.gov" + path.path + "?w=2000&h=2000&fit=clip"
                blob = download(fetch)
                with Image.open(BytesIO(blob)) as image:
                    image.load()
                    size = list(image.size)
            results.append({"url": url, "title": meta.get("og:title"), "description": (meta.get("og:description") or "")[:240], "credit": credit, "image": image_url, "size": size})
            print("OK", url, size, credit)
        except Exception as error:
            results.append({"url": url, "error": str(error)})
            print("FAIL", url, error)
    open("tmp/probe-planet-closeups-extra.json", "w", encoding="utf-8").write(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
