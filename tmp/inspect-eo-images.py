from urllib.request import Request, urlopen
import re

url = "https://science.nasa.gov/earth/earth-observatory/purple-haze-aurora/"
html = urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90).read().decode("utf-8", "replace")
urls = sorted(set(re.findall(r"https://[^\"']+\.(?:jpg|jpeg|png|tif|tiff|webp)", html, re.I)))
print("count", len(urls))
for item in urls:
    print(item[:240])
print("---hrefs---")
for item in re.findall(r'href="([^"]+)"', html):
    if any(token in item.lower() for token in (".jpg", ".jpeg", ".png", "download", "assets.science")):
        print(item[:240])
