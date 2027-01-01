import sys
from io import BytesIO
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")
urls = {
    "pasterze-2026": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/pasterze-hangs-on-as-austria’s-largest-glacier/pasterzeglacier_oli2_20260815_lrg.jpg?w=2000&h=2000&fit=clip",
    "pasterze-1985": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/pasterze-hangs-on-as-austria’s-largest-glacier/pasterzeglacier_tm5_19850822_lrg.jpg?w=2000&h=2000&fit=clip",
}
out = Path("tmp/more-closeup-final")
for ident, url in urls.items():
    parts = urlsplit(url)
    safe = urlunsplit((parts.scheme, parts.netloc, quote(parts.path, safe="/%"), parts.query, parts.fragment))
    data = urlopen(Request(safe, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90).read()
    image = Image.open(BytesIO(data))
    image.load()
    print(ident, image.size)
    preview = image.convert("RGB")
    preview.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
    preview.save(out / f"{ident}.jpg", quality=80)
