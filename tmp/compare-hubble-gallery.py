"""Compare gallery Hubble photos with the ESA release images."""
from io import BytesIO
from pathlib import Path
import urllib.request

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
pairs = {
    "hubble-arp273-rose": "https://esahubble.org/media/archives/images/screen/heic1107a.jpg",
    "hubble-ngc1672": "https://esahubble.org/media/archives/images/screen/potw2445a.jpg",
}


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    data = urllib.request.urlopen(req, timeout=90).read()
    return Image.open(BytesIO(data)).convert("RGB")


for gid, url in pairs.items():
    gallery = Image.open(ROOT / f"public/telescopes/{gid}.webp").convert("RGB")
    try:
        esa = fetch(url)
    except Exception as error:
        print(gid, "fetch failed", error)
        continue
    print(gid, "gallery", gallery.size, "esa", esa.size, url)
    resized = esa.resize(gallery.size, Image.Resampling.LANCZOS)
    diff = np.mean(np.abs(np.asarray(gallery, np.float32) - np.asarray(resized, np.float32)))
    print("  mean abs after resize", float(diff))
    pair = Image.new("RGB", (gallery.size[0] * 2 + 8, gallery.size[1]), (255, 255, 255))
    pair.paste(gallery, (0, 0))
    pair.paste(resized, (gallery.size[0] + 8, 0))
    pair.resize((1200, int(1200 * pair.size[1] / pair.size[0]))).save(
        ROOT / f"tmp/preview-crops/compare-{gid}.jpg", quality=86
    )
