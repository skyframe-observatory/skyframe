import re
import sys
from urllib.request import Request, urlopen

sys.stdout.reconfigure(encoding="utf-8")
page = "https://science.nasa.gov/earth/earth-observatory/pasterze-hangs-on-as-austrias-largest-glacier/"
html = urlopen(Request(page, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90).read().decode("utf-8", "replace")
urls = sorted(set(u.replace("&amp;", "&") for u in re.findall(r"https://assets\.science\.nasa\.gov/[^\"'\s]+", html)))
for url in urls:
    lower = url.lower()
    if "pasterze" in lower or "1985" in lower or "compare" in lower or "_lrg" in lower:
        print(url[:260])
