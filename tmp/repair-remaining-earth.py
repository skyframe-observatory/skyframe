from io import BytesIO
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from PIL import Image

ASSETS = Path("public/planet-gallery")
PHOTOS = {
    "earth-pine-creek": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/pennsylvania%E2%80%99s-grand-canyon/pinecreekgorge_oli_20261025.jpg?w=2000&h=2000&fit=clip",
    "earth-anak-krakatau": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/anak-krakatau-rumbles-again/krakatau_oli_20260905_lrg.jpg?w=2000&h=2000&fit=clip",
    "earth-pacific-storms": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/powerful-storms-continue-to-prowl-the-pacific/polonolo_vir_20260928_lrg.jpg?w=2000&h=2000&fit=clip",
}

def download(url):
    parts = urlsplit(url)
    safe = urlunsplit((parts.scheme, parts.netloc, quote(parts.path, safe="/%"), parts.query, parts.fragment))
    with urlopen(Request(safe, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90) as response:
        return response.read()

for ident, url in PHOTOS.items():
    picture = Image.open(BytesIO(download(url)))
    picture.load()
    print(ident, picture.size)
    for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
        preview = picture.convert("RGB")
        preview.thumbnail((size, size), Image.Resampling.LANCZOS)
        preview.save(ASSETS / (ident + suffix), "WEBP", quality=quality)
