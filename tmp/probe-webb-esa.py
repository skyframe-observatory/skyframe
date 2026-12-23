from io import BytesIO
from urllib.parse import urljoin
from urllib.request import Request, urlopen
from PIL import Image
import re
from xml.etree import ElementTree

UA = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
url = "https://esawebb.org/images/weic2619a/"
raw = urlopen(Request(url, headers=UA), timeout=60).read().decode("utf-8", "replace")
print("page", len(raw))
for token in ("Release date", "Field of view", "Orientation", "Credit", "publicationjpg", "large"):
    print(token, token.lower() in raw.lower() or token in raw)
links = re.findall(r'href="([^"]+\.(?:jpg|jpeg))"', raw, re.I)
print("jpg links", len(links))
for link in links[:12]:
    print(" ", urljoin(url, link))
# try og:image
og = re.search(r'property="og:image" content="([^"]+)"', raw)
print("og", og.group(1) if og else None)
if og:
    blob = urlopen(Request(og.group(1), headers=UA), timeout=60).read()
    image = Image.open(BytesIO(blob))
    xmp = image.info.get("xmp") or image.info.get("XML:com.adobe.xmp")
    print("size", image.size, "xmp", bool(xmp))
    if xmp:
        tags = {}
        for node in ElementTree.fromstring(xmp).iter():
            tags.update((key.split("}")[-1], value) for key, value in node.attrib.items())
        for key in ("Credit", "Spatial.ReferenceValue", "Spatial.CDMatrix", "Instrument", "Spectral.Bandpass"):
            print(key, tags.get(key))
