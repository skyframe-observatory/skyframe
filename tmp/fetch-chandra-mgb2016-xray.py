from pathlib import Path
from urllib.request import Request, urlopen

out = Path(__file__).resolve().parent / "doubleagn_xray.jpg"
url = "https://chandra.harvard.edu/photo/2026/doubleagn/doubleagn_xray.jpg"
blob = urlopen(
    Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}),
    timeout=60,
).read()
out.write_bytes(blob)
print(out, len(blob))
