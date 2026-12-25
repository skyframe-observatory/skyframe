from urllib.request import Request, urlopen
import re

html = urlopen(
    Request(
        "https://chandra.harvard.edu/photo/2026/doubleagn/more.html",
        headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"},
    ),
    timeout=60,
).read().decode("utf-8", "replace")
print("\n".join(re.findall(r'href="([^"]+)"', html)))
print("---IMG---")
print("\n".join(re.findall(r'src="([^"]+)"', html)))
