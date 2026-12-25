"""Print why review-queue Photojournal stills fail the close-up importer."""
import sys
from html import unescape
from html.parser import HTMLParser
from importlib import import_module
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
refresh = import_module("refresh-planet-closeups")
review = import_module("review-catalog-releases")

URLS = [
    "https://science.nasa.gov/photojournal/nasas-perseverance-views-layered-slopes-of-singing-canyon",
    "https://science.nasa.gov/photojournal/nasas-perseverance-views-boulder-strewn-idubi-region",
    "https://science.nasa.gov/photojournal/perseverance-captures-close-up-of-mafotini-impact-breccia",
    "https://science.nasa.gov/photojournal/perseverances-close-up-of-pumbe-abrasion-patch",
    "https://science.nasa.gov/photojournal/technicians-prepare-electra-lite-radio-for-nasas-perseverance",
    "https://science.nasa.gov/photojournal/perseverance-captures-a-record-breaking-drive",
]
planets = {"mars", "mercury", "venus", "earth", "jupiter", "saturn", "uranus", "neptune", "pluto"}
known = review.known_links(include_queue=False)

for url in URLS:
    print("\n==", url)
    if url in known:
        print("known link")
        continue
    html = review.download(url + "/").decode("utf-8", "replace")
    meta = refresh.Metadata(html).meta
    targets, missions = refresh.values(html, "Target:"), refresh.values(html, "Mission(s):")
    credit_match = re.search(r'<div class="hds-credits[^"]*">\s*<span>Credits:\s*</span>\s*<span>(.*?)</span>', html, re.S)
    credit = review.clean(unescape(credit_match[1])) if credit_match else ""
    image_url = meta.get("og:image", "")
    print("title:", meta.get("og:title"))
    print("targets:", targets, "missions:", missions)
    print("credit:", repr(credit), "allowed:", credit in refresh.CREDITS)
    print("og:image:", image_url)
    print("copyright:", bool(re.search(r"\bcopyright\b|©", meta.get("og:description", ""), re.I)))
    print("blocked title:", bool(re.search(r"artist.?s (concept|impression)|illustration|animation|diagram|simulation|video", meta.get("og:title", ""), re.I)))
    path = urlsplit(image_url)
    print("pia:", bool(re.search(r"/(PIA\d+)\.(?:jpe?g|png)$", path.path, re.I)), "host:", path.hostname)
    print("html bytes:", len(html), "has Target:", "Target:" in html)
