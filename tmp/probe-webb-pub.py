from io import BytesIO
from urllib.request import Request, urlopen
from PIL import Image
from xml.etree import ElementTree

UA = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
for slug in ("weic2619a", "weic2205a", "potm2410a"):
    url = f"https://cdn.esawebb.org/archives/images/publicationjpg/{slug}.jpg"
    try:
        blob = urlopen(Request(url, headers=UA), timeout=60).read()
    except Exception as error:
        print(slug, "FAIL", error)
        continue
    image = Image.open(BytesIO(blob))
    xmp = image.info.get("xmp") or image.info.get("XML:com.adobe.xmp")
    print(slug, image.size, "bytes", len(blob), "xmp", bool(xmp))
    if not xmp:
        continue
    tags = {}
    for node in ElementTree.fromstring(xmp).iter():
        tags.update((key.split("}")[-1], value) for key, value in node.attrib.items())
        values = [item.text.strip() for item in node.iter() if not len(item) and item.text and item.text.strip()]
        if values:
            tags[node.tag.split("}")[-1]] = " ".join(values)
    for key in ("Credit", "Spatial.ReferenceValue", "Spatial.CDMatrix", "Spatial.ReferencePixel", "Spatial.ReferenceDimension", "Instrument", "Spectral.Bandpass", "Spatial.CoordinateFrame"):
        print(" ", key, tags.get(key))
