"""Probe official NASA pages for candidate planet close-up images."""
from html import unescape
from html.parser import HTMLParser
from io import BytesIO
import json
import re
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from PIL import Image

URLS = [
    "https://science.nasa.gov/photojournal/first-image-ever-obtained-from-mercury-orbit/",
    "https://science.nasa.gov/photojournal/first-color-image-of-mercury-from-orbit/",
    "https://science.nasa.gov/photojournal/colors-of-the-innermost-planet-view-1/",
    "https://science.nasa.gov/photojournal/the-sleepy-hollows-of-mercury/",
    "https://science.nasa.gov/photojournal/global-coverage/",
    "https://science.nasa.gov/photojournal/venus-cloud-tops-viewed-by-hubble/",
    "https://science.nasa.gov/photojournal/venus-global-view-centered-at-180-degrees/",
    "https://science.nasa.gov/photojournal/venus-computer-simulated-global-view-centered-at-90-degrees-east-longitude/",
    "https://science.nasa.gov/photojournal/venus-3-d-perspective-view-of-lavinia-planitia/",
    "https://science.nasa.gov/photojournal/mosaic-of-large-impact-craters/",
    "https://science.nasa.gov/photojournal/improved-mpf-360-degree-color-panorama/",
    "https://science.nasa.gov/photojournal/hubble-captures-a-full-rotation-of-mars/",
    "https://science.nasa.gov/photojournal/first-high-resolution-color-mosaic-of-curiositys-mastcam-images/",
    "https://science.nasa.gov/photojournal/perseverances-first-full-color-look-at-mars/",
    "https://science.nasa.gov/photojournal/north-polar-cap/",
    "https://science.nasa.gov/photojournal/hubble-views-ancient-storm-in-the-atmosphere-of-jupiter-full-disk/",
    "https://science.nasa.gov/photojournal/jupiter-down-under/",
    "https://science.nasa.gov/photojournal/southern-hemisphere-close-up/",
    "https://science.nasa.gov/photojournal/spinning-jupiter-and-global-map/",
    "https://science.nasa.gov/asset/hubble/jupiter-opal-2024/",
    "https://science.nasa.gov/photojournal/jewel-of-the-solar-system/",
    "https://science.nasa.gov/photojournal/the-greatest-saturn-portrait-yet/",
    "https://science.nasa.gov/photojournal/saturn-in-color/",
    "https://science.nasa.gov/photojournal/saturn-and-4-icy-moons-in-natural-color/",
    "https://science.nasa.gov/photojournal/saturn-from-far-and-near/",
    "https://science.nasa.gov/asset/hubble/evolution-of-saturns-ring-tilt-2018-2024/",
    "https://science.nasa.gov/photojournal/hubble-observes-the-planet-uranus/",
    "https://science.nasa.gov/photojournal/blue-orb-on-the-horizon/",
    "https://science.nasa.gov/asset/hubble/uranus-nov-2014-and-nov-2022/",
    "https://science.nasa.gov/photojournal/neptune-full-disk/",
    "https://science.nasa.gov/photojournal/neptune/",
    "https://science.nasa.gov/photojournal/hubble-space-telescope-wide-field-planetary-camera-2-observations-of-neptune/",
    "https://science.nasa.gov/asset/hubble/neptune-dark-spot/",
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
            credit_match = re.search(
                r'<div class="hds-credits[^"]*">\s*<span>Credits:\s*</span>\s*<span>(.*?)</span>',
                html,
                re.S,
            )
            credit = re.sub(r"<[^>]*>", " ", credit_match[1] if credit_match else "")
            credit = " ".join(unescape(credit).split())
            image_url = meta.get("og:image", "")
            size = None
            if image_url:
                path = urlsplit(image_url)
                fetch = image_url
                if path.path.startswith("/dynamicimage/"):
                    fetch = "https://assets.science.nasa.gov" + path.path + "?w=2000&h=2000&fit=clip"
                try:
                    blob = download(fetch)
                    with Image.open(BytesIO(blob)) as image:
                        image.load()
                        size = list(image.size)
                except Exception as error:
                    size = f"image error: {error}"
            results.append({
                "url": url,
                "title": meta.get("og:title"),
                "description": (meta.get("og:description") or "")[:280],
                "credit": credit,
                "image": image_url,
                "size": size,
            })
            print("OK", url, size)
        except Exception as error:
            results.append({"url": url, "error": str(error)})
            print("FAIL", url, error)
    Path = __import__("pathlib").Path
    Path("tmp/probe-planet-closeups.json").write_text(json.dumps(results, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
