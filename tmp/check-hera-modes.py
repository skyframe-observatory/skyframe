from io import BytesIO
from urllib.request import Request, urlopen

from PIL import Image

urls = {
    "aligned": "https://media.esa.int/global/public/common/misc/2026/12/b.png?dl",
    "low-phase": "https://media.esa.int/global/public/common/misc/2026/12/ds9-didymos-low-phase-2026-12-14-00-25-afc1-18.png?dl",
    "shadow": "https://media.esa.int/global/public/common/misc/2026/12/afc-par-sc-afc1-1-067753288-1.png?dl",
}
for name, url in urls.items():
    blob = urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=60).read()
    image = Image.open(BytesIO(blob))
    print(name, image.mode, image.size, image.convert("L").getextrema() if image.mode != "I;16" else "16-bit")
