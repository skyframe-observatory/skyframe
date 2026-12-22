"""Download official Roman Carina close-ups and print alignment metadata."""
from io import BytesIO
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "tmp" / "roman-closeups"
OUT.mkdir(parents=True, exist_ok=True)

FILES = [
    "Roman Carina Cosmic Cliffs Close-Up.jpg",
    "Carina Little Jewel Box Close-Up.jpg",
    "Roman Carina Star with Active Jet.jpg",
    "Roman Carina Background Galaxy.jpg",
    "Roman Carina Planetary Nebula.jpg",
    "Roman Carina Embedded Stars.jpg",
]
BASES = [
    "https://assets.science.nasa.gov/content/dam/science/missions/rst/science/first-images/carina-nebula-complex/",
    "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/rst/science/first-images/carina-nebula-complex/",
]


def fetch(url, limit=40 * 1024 ** 2):
    request = Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"})
    with urlopen(request, timeout=60) as response:
        blob = response.read(limit + 1)
        return response.geturl(), response.headers.get("Content-Type"), blob


for name in FILES:
    print("\n==", name)
    saved = False
    for base in BASES:
        url = base + quote(name)
        if "dynamicimage" in base:
            url += "?w=4096"
        try:
            final, ctype, blob = fetch(url)
        except Exception as error:
            print(" fail", url, type(error).__name__, error)
            continue
        print(" got", len(blob), ctype, final[:140])
        if len(blob) > 40 * 1024 ** 2:
            print(" too large")
            continue
        path = OUT / name.replace(" ", "-")
        path.write_bytes(blob)
        try:
            image = Image.open(BytesIO(blob))
            print(" size", image.size, image.mode, "format", image.format)
            keys = sorted(image.info)
            print(" info", keys)
            xmp = image.info.get("xmp") or image.info.get("XML:com.adobe.xmp")
            if xmp:
                text = xmp.decode("utf-8", "replace") if isinstance(xmp, bytes) else str(xmp)
                print(" xmp", len(text))
                for needle in ("Spatial", "ReferenceValue", "ReferenceDimension", "Scale", "Rotation", "Credit", "avm"):
                    if needle.lower() in text.lower():
                        print("  has", needle)
            else:
                # Search raw bytes for AVM markers.
                raw = blob[:2_000_000]
                for needle in (b"Spatial.ReferenceValue", b"avm:", b"Credit"):
                    print(" raw", needle, needle in raw)
        except Exception as error:
            print(" not an image", error)
        saved = True
        break
    if not saved:
        print(" missing")
