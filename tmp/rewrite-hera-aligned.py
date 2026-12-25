from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

url = "https://media.esa.int/global/public/common/misc/2026/12/b.png?dl"
blob = urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=60).read()
image = Image.open(BytesIO(blob))
if image.mode in ("I;16", "I;16B", "I;16L", "I"):
    image = image.point(lambda value: value / 256).convert("L")
image = image.convert("RGB")
path = Path("public/small-bodies/hera/didymos-aligned.jpg")
image.save(path, "JPEG", quality=82, optimize=True, progressive=True)
print(path, image.size, image.convert("L").getextrema(), path.stat().st_size)
