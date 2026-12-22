"""Check the official Webb NGC 1672 image for sky alignment metadata."""
import re
import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
page_url = "https://science.nasa.gov/asset/webb/webb-and-hubbles-views-of-spiral-galaxy-ngc-1672/"
req = urllib.request.Request(page_url, headers={"User-Agent": "Mozilla/5.0"})
html = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
(ROOT / "tmp/webb-ngc1672-page.html").write_text(html, encoding="utf-8")
links = re.findall(r'https://assets\.science\.nasa\.gov/[^"\']+', html)
seen = []
for link in links:
    if any(link.lower().endswith(ext) or ext in link.lower() for ext in (".jpg", ".jpeg", ".png", ".tif", ".tiff")):
        if link not in seen:
            seen.append(link)
print("image links", len(seen))
for link in seen:
    if "1672" in link.lower() or "01HMA" in link or "ngc" in link.lower() or "webb" in link.lower():
        print(link[:220])
