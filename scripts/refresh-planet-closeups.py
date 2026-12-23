"""Propose straightforward NASA Photojournal stills for the planet galleries.

Only explicitly tagged single-planet photographs with NASA-only credit are
eligible. These are gallery close-ups, not timed reconstructed photo replays.
"""
import argparse
from datetime import datetime, timedelta, timezone
from html import unescape
from html.parser import HTMLParser
from io import BytesIO
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

from PIL import Image

from importlib import import_module

review = import_module("review-catalog-releases")
ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src/missions/planet-closeups.json"
ASSETS = ROOT / "public/planet-gallery"
# Leave institutional or third-party combinations to manual review.
CREDITS = {"NASA", "NASA/JPL", "NASA/JPL-Caltech", "NASA/GSFC", "NASA Goddard Space Flight Center"}


class Metadata(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.meta = {}
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and attrs.get("property") and attrs.get("content"):
            self.meta[attrs["property"]] = attrs["content"]


def values(html, label):
    match = re.search(r">" + re.escape(label) + r"\s*</span>\s*<ul[^>]*>(.*?)</ul>", html, re.S)
    return [review.clean(unescape(value)) for value in re.findall(r"<a[^>]*>(.*?)</a>", match[1], re.S)] if match else []


def prepare(url, known, ids, planets):
    if url in known or not re.fullmatch(r"https://science\.nasa\.gov/photojournal/[a-z0-9-]+", url):
        return None
    html = review.download(url + "/").decode("utf-8", "replace")
    meta = Metadata(html).meta
    targets, missions = values(html, "Target:"), values(html, "Mission(s):")
    if len(targets) != 1 or targets[0].lower() not in planets or len(missions) != 1:
        return None
    credit_match = re.search(r'<div class="hds-credits[^"]*">\s*<span>Credits:\s*</span>\s*<span>(.*?)</span>', html, re.S)
    credit = review.clean(unescape(credit_match[1])) if credit_match else ""
    if credit not in CREDITS or re.search(r"\bcopyright\b|©", meta.get("og:description", ""), re.I):
        return None
    if re.search(r"artist.?s (concept|impression)|illustration|animation|diagram|simulation|video", meta.get("og:title", ""), re.I):
        return None
    image_url = meta.get("og:image", "")
    image_path = urlsplit(image_url)
    match = re.search(r"/(PIA\d+)\.(?:jpe?g|png)$", image_path.path, re.I)
    if image_path.scheme != "https" or image_path.hostname != "assets.science.nasa.gov" or not match:
        return None
    body = targets[0].lower()
    ident = body + "-" + match[1].lower()
    if ident in ids or any((ASSETS / (ident + suffix)).exists() for suffix in (".webp", "-thumb.webp")):
        return None
    title = review.clean(meta.get("og:title")).removesuffix(" - NASA Science")
    caption = review.clean(meta.get("og:description"))
    if not title or not caption:
        return None
    # Keep the official asset path and ask the NASA image service for a bounded preview.
    image_url = "https://assets.science.nasa.gov" + image_path.path
    if image_path.path.startswith("/dynamicimage/"):
        image_url += "?w=2000&h=2000&fit=clip"
    with Image.open(BytesIO(review.download(image_url))) as image:
        image.load()
        if min(image.size) < 300:
            return None
        assets = {}
        for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
            preview = image.convert("RGB")
            preview.thumbnail((size, size), Image.Resampling.LANCZOS)
            output = BytesIO()
            preview.save(output, "WEBP", quality=quality)
            assets[ASSETS / (ident + suffix)] = output.getvalue()
    photo = dict(id=ident, title=title, mission=missions[0], alt=review.clean(meta.get("og:image:alt")) or title,
                 caption=caption, credit=credit + " (resized)", source=url + "/")
    return body, photo, assets


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--limit", type=int, default=6)
    args = parser.parse_args()
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    known = review.known_links(include_queue=False)
    ids = {photo["id"] for entries in catalog.values() for photo in entries}
    since = datetime.now(timezone.utc) - timedelta(days=45)
    discovered = []
    for topic in (*catalog, "dwarf-planets"):
        if topic == "pluto":
            continue
        try:
            discovered.extend(review.feed_items(review.download(review.PHOTOJOURNAL + topic + "/"), since))
        except (OSError, ValueError, review.ElementTree.ParseError):
            print(f"Photojournal {topic}: unavailable")
    added = 0
    attempted = set()
    for url, _, _ in discovered:
        if added >= args.limit or len(attempted) >= 30:
            break
        if url in known or url in attempted or "/photojournal/" not in url:
            continue
        attempted.add(url)
        try:
            result = prepare(url, known, ids, catalog)
        except (OSError, ValueError, Image.DecompressionBombError):
            print(f"Needs manual review: {url}")
            continue
        if result:
            body, photo, assets = result
            catalog[body].insert(0, photo)
            ids.add(photo["id"])
            added += 1
            if not args.dry_run:
                for path, data in assets.items():
                    path.write_bytes(data)
            print(f"Ready: {body} / {photo['id']} ({url})")
    if added and not args.dry_run:
        CATALOG.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Proposed {added} planet close-up images.")


if __name__ == "__main__":
    main()
