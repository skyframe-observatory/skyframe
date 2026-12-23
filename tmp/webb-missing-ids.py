import json, re
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
catalog = json.loads((ROOT / "src/telescopes/telescope-observations.json").read_text(encoding="utf-8"))
existing = {row["id"] for row in catalog}
sources = {row["source"].rstrip("/") for row in catalog}
UA = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}

class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.hrefs = []
    def handle_starttag(self, tag, attributes):
        href = dict(attributes).get("href")
        if href: self.hrefs.append(href)

url = "https://esawebb.org/images/archive/top100/"
raw = urlopen(Request(url, headers=UA), timeout=60).read().decode("utf-8", "replace")
page = Links(); page.feed(raw)
ids = []
for href in page.hrefs:
    match = re.fullmatch(r"/images/((?:weic|potm)[a-z0-9-]+)/?", urlsplit(urljoin(url, href)).path)
    if match:
        ids.append(match.group(1))
ids = list(dict.fromkeys(ids))
missing = [slug for slug in ids if slug not in existing and f"https://esawebb.org/images/{slug}" not in sources]
print(len(ids), "top ids,", len(missing), "missing")
print("\n".join(missing))
Path(ROOT / "tmp/webb-missing.txt").write_text("\n".join(missing) + "\n", encoding="utf-8")
