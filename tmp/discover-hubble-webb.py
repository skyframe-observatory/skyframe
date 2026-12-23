"""List official Hubble and Webb release IDs that are not already in the catalog."""
from __future__ import annotations

import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads((ROOT / "src" / "telescopes" / "telescope-observations.json").read_text(encoding="utf-8"))
UA = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []

    def handle_starttag(self, tag, attributes):
        href = dict(attributes).get("href")
        if href:
            self.hrefs.append(href)


def get(url):
    with urlopen(Request(url, headers=UA), timeout=60) as response:
        return response.read().decode("utf-8", "replace")


def ids_from(url, pattern):
    raw = get(url)
    page = Links()
    page.feed(raw)
    found = []
    for href in page.hrefs + re.findall(r"""(?:url|href):\s*['"]([^'"]+)['"]""", raw):
        full = urljoin(url, href)
        match = pattern.search(urlsplit(full).path)
        if match:
            found.append(match.group(1))
    return list(dict.fromkeys(found))


existing_ids = {row["id"] for row in CATALOG}
existing_sources = {row["source"].rstrip("/") for row in CATALOG}
hubble = [row for row in CATALOG if row["telescope"] == "hubble"]
webb = [row for row in CATALOG if row["telescope"] == "webb"]

print("catalog hubble", len(hubble), "webb", len(webb))

hubble_top = ids_from("https://esahubble.org/images/archive/top100/", re.compile(r"/images/([a-z0-9-]+)/?$"))
print("hubble top100", len(hubble_top))
missing_hubble = [slug for slug in hubble_top if slug not in existing_ids and f"https://esahubble.org/images/{slug}" not in existing_sources]
print("missing hubble top100", len(missing_hubble))
print(" ".join(missing_hubble))

webb_top = ids_from("https://esawebb.org/images/archive/top100/", re.compile(r"/images/([a-z0-9-]+)/?$"))
print("webb top100", len(webb_top))
missing_webb = [slug for slug in webb_top if slug not in existing_ids and f"https://esawebb.org/images/{slug}" not in existing_sources]
print("missing webb top100", len(missing_webb))
print(" ".join(missing_webb))

nasa = ids_from("https://science.nasa.gov/mission/webb/multimedia/images/", re.compile(r"/asset/webb/([a-z0-9-]+)/?$"))
print("nasa webb gallery links", len(nasa))
missing_nasa = [slug for slug in nasa if f"webb-{slug}" not in existing_ids and f"https://science.nasa.gov/asset/webb/{slug}" not in existing_sources]
print("missing nasa webb", len(missing_nasa))
print(" ".join(missing_nasa[:80]))
