import re
import urllib.request
from PIL import Image

html = urllib.request.urlopen(
    urllib.request.Request(
        "https://chandra.harvard.edu/photo/2004/m87/more.html",
        headers={"User-Agent": "Mozilla/5.0"},
    ),
    timeout=30,
).read().decode("utf-8", "replace")
print("html", len(html))
for match in re.findall(r'href=["\']([^"\']+\.(?:jpg|jpeg|tif))', html, re.I):
    print(match)

im = Image.open("tmp/registration-check/chandra-m87-obs-352.jpg")
w, h = im.size
crop = im.crop((w // 2 - 180, h // 2 - 180, w // 2 + 180, h // 2 + 180)).resize((540, 540))
crop.save("tmp/registration-check/chandra-m87-crop.jpg", quality=90)
print("crop", crop.size)
