"""Remove the mis-tagged Webb Picture of the Month that the Hubble importer accepted."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src/telescopes/telescope-observations.json"
rows = json.loads(CATALOG.read_text(encoding="utf-8"))
kept = [row for row in rows if row["id"] != "potm2609"]
if len(kept) == len(rows):
    raise SystemExit("potm2609 was not in the catalog")
CATALOG.write_text(json.dumps(kept, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
for suffix in (".webp", "-thumb.webp"):
    path = ROOT / "public/telescopes" / ("potm2609" + suffix)
    path.unlink(missing_ok=True)
print("removed potm2609")
