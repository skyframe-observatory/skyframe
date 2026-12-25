"""Try the review-queue Photojournal stills against the planet close-up importer."""
import sys
from importlib import import_module
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
refresh = import_module("refresh-planet-closeups")
review = import_module("review-catalog-releases")

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src/missions/planet-closeups.json"
URLS = [
    "https://science.nasa.gov/photojournal/nasas-perseverance-views-layered-slopes-of-singing-canyon",
    "https://science.nasa.gov/photojournal/nasas-perseverance-views-boulder-strewn-idubi-region",
    "https://science.nasa.gov/photojournal/perseverance-captures-close-up-of-mafotini-impact-breccia",
    "https://science.nasa.gov/photojournal/perseverances-close-up-of-pumbe-abrasion-patch",
    "https://science.nasa.gov/photojournal/technicians-prepare-electra-lite-radio-for-nasas-perseverance",
    "https://science.nasa.gov/photojournal/perseverance-captures-a-record-breaking-drive",
]

catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
known = review.known_links(include_queue=False)
ids = {photo["id"] for entries in catalog.values() for photo in entries}
added = 0
for url in URLS:
    try:
        result = refresh.prepare(url, known, ids, catalog)
    except Exception as error:
        print(f"SKIP {url}: {type(error).__name__}: {error}")
        continue
    if not result:
        print(f"SKIP {url}: not eligible")
        continue
    body, photo, assets = result
    catalog[body].insert(0, photo)
    ids.add(photo["id"])
    for path, data in assets.items():
        path.write_bytes(data)
    added += 1
    print(f"ADDED {body} / {photo['id']} ({url})")
if added:
    CATALOG.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Added {added} planet close-up images.")
