"""List extra official Hubble and Webb archive IDs missing from the catalog."""
from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
import json
import re

ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads((ROOT / "src" / "telescopes" / "telescope-observations.json").read_text(encoding="utf-8"))
UA = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
existing = {row["id"] for row in CATALOG}


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []

    def handle_starttag(self, tag, attributes):
        href = dict(attributes).get("href")
        if href:
            self.hrefs.append(href)


def ids_from(url, pattern):
    raw = urlopen(Request(url, headers=UA), timeout=60).read().decode("utf-8", "replace")
    page = Links()
    page.feed(raw)
    found = []
    for href in page.hrefs + re.findall(r"""(?:url|href):\s*['"]([^'"]+)['"]""", raw):
        full = urljoin(url, href)
        match = pattern.search(urlsplit(full).path)
        if match:
            found.append(match.group(1))
    return list(dict.fromkeys(found))


hubble_pat = re.compile(r"/images/((?:heic|opo|potw)[a-z0-9-]+)/?$")
webb_pat = re.compile(r"/images/((?:weic|potm)[a-z0-9-]+)/?$")

for label, url, pat in [
    ("hubble viewall", "https://esahubble.org/images/viewall/?sort=-release_date", hubble_pat),
    ("hubble potw", "https://esahubble.org/images/archive/category/potw/", hubble_pat),
    ("webb viewall", "https://esawebb.org/images/viewall/?sort=-release_date", webb_pat),
    ("webb potm", "https://esawebb.org/images/archive/category/potm/", webb_pat),
]:
    try:
        found = ids_from(url, pat)
        missing = [slug for slug in found if slug not in existing]
        print(label, "found", len(found), "missing", len(missing))
        print(" ".join(missing[:50]))
    except Exception as error:
        print(label, "ERROR", type(error).__name__, error)
