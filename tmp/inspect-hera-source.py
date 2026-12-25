from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

url = "https://media.esa.int/global/public/common/misc/2026/12/b.png?dl"
blob = urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=60).read()
image = Image.open(BytesIO(blob))
print("source", image.size, image.mode, image.convert("L").getextrema(), len(blob))
preview = image.convert("RGB")
preview.thumbnail((640, 640))
preview.save("tmp/inspect/didymos-aligned-source.jpg", quality=85)
