"""Download the official Webb NGC 1672 rendition and print alignment tags."""
import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
url = "https://assets.science.nasa.gov/content/dam/science/missions/webb/science/2024/01/STScI-01HMA41KE9D69QKAR429W13NJE.png/jcr:content/renditions/Webb.png"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
blob = urllib.request.urlopen(req, timeout=120).read()
path = ROOT / "tmp/webb-ngc1672-official.png"
path.write_bytes(blob)
image = Image.open(BytesIO(blob))
print("size", image.size, "mode", image.mode, "bytes", len(blob))
print("info keys", sorted(image.info))
xmp = image.info.get("xmp") or image.info.get("XML:com.adobe.xmp")
if isinstance(xmp, bytes):
    xmp = xmp.decode("utf-8", "replace")
print("xmp", "yes" if xmp else "no", "len", len(xmp or ""))
if xmp:
    for key in ("Credit", "Spatial", "Reference", "CDMatrix", "Projection", "Bandpass"):
        if key.lower() in xmp.lower():
            print(" has", key)
    text = xmp
    start = text.find("Credit")
    print(text[max(0, start - 80): start + 400] if start >= 0 else text[:500])
gallery = Image.open(ROOT / "public/telescopes/webb-ngc1672-comparison.webp")
print("gallery", gallery.size)
