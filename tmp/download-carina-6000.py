"""Download a 6000 px official Carina mosaic preview for close-up registration."""
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "tmp" / "carina-6000.jpg"
URLS = [
    "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/rst/releases/2026/12/STScI-01M9127D0NP9VQR3GVYXKY7AYM.jpg?w=6000",
    "https://assets.science.nasa.gov/content/dam/science/missions/rst/releases/2026/12/STScI-01M9127D0NP9VQR3GVYXKY7AYM.jpg",
]

for url in URLS:
    print("try", url)
    request = Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh", "Range": "bytes=0-0"})
    try:
        with urlopen(request, timeout=40) as response:
            print(" status", response.status, response.headers.get("Content-Type"), response.headers.get("Content-Range"), response.geturl()[:120])
    except Exception as error:
        print(" head failed", error)

url = URLS[0]
request = Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"})
with urlopen(request, timeout=120) as response:
    blob = response.read()
    print("downloaded", len(blob), response.geturl()[:140])
OUT.write_bytes(blob)
image = Image.open(OUT)
print("size", image.size, image.mode)
preview = Image.open(ROOT / "public" / "carina.jpg")
print("local preview", preview.size)
