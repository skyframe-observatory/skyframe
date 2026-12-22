"""Download ESA/Hubble publication previews and compare them with the gallery photos."""
from io import BytesIO
from pathlib import Path
import urllib.request

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
pairs = {
    "hubble-arp273-rose": "heic1107a",
    "hubble-ngc1672": "potw2445a",
}


def download(url):
    request = urllib.request.Request(url, headers=UA)
    return urllib.request.urlopen(request, timeout=120).read()


for gid, slug in pairs.items():
    page = download(f"https://esahubble.org/images/{slug}/").decode("utf-8", "replace")
    print(slug, "page", len(page))
    urls = []
    for token in ("publicationjpg", "screen", "large"):
        pass
    # Collect jpeg links from the page.
    import re
    links = re.findall(r'https://cdn.esahubble.org/archives/images/[^"\']+\.jpg', page)
    links += ["https://esahubble.org" + link for link in re.findall(r'(/archives/images/[^"\']+\.jpg)', page)]
    links = list(dict.fromkeys(links))
    print(" links", len(links))
    for link in links[:8]:
        print(" ", link)
    chosen = next((link for link in links if "/publicationjpg/" in link), None) or next((link for link in links if "/screen/" in link), None)
    if not chosen:
        print(" no jpeg")
        continue
    image = Image.open(BytesIO(download(chosen))).convert("RGB")
    gallery = Image.open(ROOT / f"public/telescopes/{gid}.webp").convert("RGB")
    print(gid, "gallery", gallery.size, "esa", image.size, chosen)
    resized = image.resize(gallery.size, Image.Resampling.LANCZOS)
    diff = float(np.mean(np.abs(np.asarray(gallery, np.float32) - np.asarray(resized, np.float32))))
    print(" mean abs", diff)
    pair = Image.new("RGB", (gallery.size[0] * 2 + 8, gallery.size[1]), (255, 255, 255))
    pair.paste(gallery, (0, 0))
    pair.paste(resized, (gallery.size[0] + 8, 0))
    pair.thumbnail((1400, 800))
    pair.save(ROOT / f"tmp/preview-crops/compare-{gid}.jpg", quality=86)
    image.thumbnail((900, 900))
    image.save(ROOT / f"tmp/preview-crops/esa-{slug}.jpg", quality=86)
