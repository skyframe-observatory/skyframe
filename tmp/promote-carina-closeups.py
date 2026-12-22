"""Promote visually registered Carina close-ups into the observation catalog."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
catalog_path = ROOT / "src/telescopes/telescope-observations.json"
gallery_path = ROOT / "src/telescopes/additional-telescope-photos.json"
wcs = json.loads((ROOT / "tmp/carina-closeup-wcs.json").read_text(encoding="utf-8"))

CREDIT = (
    "Image: NASA, STScI, Caltech/IPAC; Image Processing: Joseph DePasquale (STScI), "
    "Alyssa Pagan (STScI), Robert Hurt (Caltech/IPAC), Dario Fadda (STScI), Maxime Rizzo (NASA-GSFC)"
)
SOURCE = "https://science.nasa.gov/asset/roman/expanding-our-view-of-star-forming-regions/"
REFERENCE = {
    "id": "0105901001001001001",
    "start": "2026-10-23T06:07:41.099Z",
    "position": [1488116.356, -41102.719, -118679.841],
}

entries = [
    (
        "roman-star-formation-comparison",
        "Carina Cosmic Cliffs · Gum 31",
        "The lower rim of the Gum 31 bubble shows where radiation from young stars has sculpted the surrounding cloud.",
    ),
    (
        "roman-carina-jewel-box",
        "Little Jewel Box · NGC 3293",
        "Bright young stars form an open cluster in the lower-right region of the Carina mosaic.",
    ),
    (
        "roman-carina-active-jet",
        "Carina · Young stellar jet",
        "A young star embedded in a dark band of dust drives a narrow jet through the surrounding cloud.",
    ),
    (
        "roman-carina-background-galaxy",
        "Galaxy behind the Carina Nebula",
        "A distant galaxy shines through a foreground cloud in our own Milky Way.",
    ),
    (
        "roman-carina-planetary-nebula",
        "Carina · Planetary nebula",
        "A small shell of gas shed by a dying star appears among the young stars of the wider Carina field.",
    ),
]

catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
existing = {item["id"] for item in catalog}
rows = []
for gid, name, description in entries:
    if gid in existing:
        raise SystemExit(f"already in catalog: {gid}")
    rows.append({
        "id": gid,
        "telescope": "roman",
        "name": name,
        "window": "October 23, 2026 UTC",
        "program": "1059 · CAR-169.1",
        "description": description,
        "source": SOURCE,
        "filters": "F062, F087, F106, F129, F146, F158, F184, F213 (observing program)",
        "wcs": wcs[gid],
        "instrument": "Wide Field Instrument",
        "credit": CREDIT,
        "reference": REFERENCE,
        "distanceLy": 7600,
    })

index = next(i for i, item in enumerate(catalog) if item["id"] == "roman-carina-clouds")
catalog[index + 1:index + 1] = rows
catalog_path.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

gallery = json.loads(gallery_path.read_text(encoding="utf-8"))
promote = {gid for gid, _, _ in entries}
kept = [item for item in gallery if item["id"] not in promote]
if len(kept) != len(gallery) - len(promote):
    raise SystemExit("gallery removal count mismatch")
gallery_path.write_text(json.dumps(kept, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print("promoted", ", ".join(gid for gid, _, _ in entries))
print("catalog", len(catalog), "gallery", len(kept))
