import sys
from io import BytesIO
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")

PHOTOS = {
    "earth-reunion-lava": [
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/réunion-island-lava-reaches-the-sea/reunioneruption_oli2_20260328_lrg.jpg?w=2000&h=2000&fit=clip",
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/réunion-island-lava-reaches-the-sea/reunioneruption_oli2_20260328.jpg?w=2000&h=2000&fit=clip",
    ],
    "earth-mayon": [
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/eruption-at-mayon/mayonvolcano_oli_20260226_lrg.jpg?w=2000&h=2000&fit=clip",
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/eruption-at-mayon/mayonvolcano_oli_20260226.jpg?w=2000&h=2000&fit=clip",
    ],
    "earth-kilauea": [
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/restless-kīlauea-launches-lava-and-ash/kilauea_oli2_20260311_lrg.jpg?w=2000&h=2000&fit=clip",
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/restless-kīlauea-launches-lava-and-ash/kilauea_oli2_20260311.jpg?w=2000&h=2000&fit=clip",
    ],
    "earth-pasterze": [
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/pasterze-hangs-on-as-austria’s-largest-glacier/pasterzeglacier_oli2_20260815_lrg.jpg?w=2000&h=2000&fit=clip",
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/pasterze-hangs-on-as-austria’s-largest-glacier/pasterzeglacier_compare_lrg.jpg?w=2000&h=2000&fit=clip",
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/pasterze-hangs-on-as-austria’s-largest-glacier/pasterzeglacier_oli2_20260815.jpg?w=2000&h=2000&fit=clip",
    ],
    "earth-tyndall": [
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/tyndall’s-trail-of-bergs/ISS074-E-582898_lrg.jpg?w=2000&h=2000&fit=clip",
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/tyndall’s-trail-of-bergs/ISS074-E-582898.jpg?w=2000&h=2000&fit=clip",
    ],
    "earth-chiricahua": [
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/the-land-of-the-standing-up-rocks/chiricahua_oli2_20260702_lrg.jpg?w=2000&h=2000&fit=clip",
        "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/the-land-of-the-standing-up-rocks/chiricahua_oli2_20260702.jpg?w=2000&h=2000&fit=clip",
    ],
}

ASSETS = Path("public/planet-gallery")
INSPECT = Path("tmp/more-closeup-final")


def fetch(url):
    parts = urlsplit(url)
    safe = urlunsplit((parts.scheme, parts.netloc, quote(parts.path, safe="/%"), parts.query, parts.fragment))
    with urlopen(Request(safe, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90) as response:
        return response.read()


for ident, urls in PHOTOS.items():
    picture = None
    chosen = None
    for url in urls:
        try:
            image = Image.open(BytesIO(fetch(url)))
            image.load()
        except Exception as error:
            print(ident, "miss", url.split("/")[-1][:80], error)
            continue
        picture = image
        chosen = url
        break
    if picture is None:
        print(ident, "FAILED")
        continue
    print(ident, picture.size, chosen.split("/")[-1][:90])
    for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
        preview = picture.convert("RGB")
        preview.thumbnail((size, size), Image.Resampling.LANCZOS)
        preview.save(ASSETS / (ident + suffix), "WEBP", quality=quality)
    inspect = picture.convert("RGB")
    inspect.thumbnail((1000, 1000), Image.Resampling.LANCZOS)
    inspect.save(INSPECT / f"{ident}.jpg", quality=75)
