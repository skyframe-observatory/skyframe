"""Add reviewed Perseverance Photojournal stills that the automated importer skipped."""
from io import BytesIO
import json
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src/missions/planet-closeups.json"
ASSETS = ROOT / "public/planet-gallery"
Image.MAX_IMAGE_PIXELS = 200_000_000

PHOTOS = [
    {
        "id": "mars-singing-canyon",
        "title": "Singing Canyon layered slopes",
        "mission": "Perseverance",
        "alt": "Layered light-toned outcrops and boulders rise above a darker, wind-rippled slope, with rover tracks at lower left.",
        "caption": "Mastcam-Z recorded this 36-image mosaic of the area nicknamed Singing Canyon on Dec. 7, 2025 (sol 1,706). The color was processed to increase contrast. The highland terrain south of Jezero’s western rim predates the crater.",
        "credit": "NASA/JPL-Caltech/ASU/MSSS/L. Mehall (resized)",
        "source": "https://science.nasa.gov/photojournal/nasas-perseverance-views-layered-slopes-of-singing-canyon/",
        "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia26/pia26835/PIA26835.png?w=2000&h=2000&fit=clip",
        "capture": {"date": "2025-12-07", "instrument": "Mastcam-Z", "region": "Singing Canyon, west of Jezero Crater", "detail": "Sol 1,706; 36-frame mosaic"},
    },
    {
        "id": "mars-idubi",
        "title": "Idubi boulder field",
        "mission": "Perseverance",
        "alt": "A rocky Martian landscape strewn with boulders outside Jezero Crater.",
        "caption": "Mastcam-Z recorded this 88-image mosaic of the area nicknamed Idubi on Feb. 5, 2026 (sol 1,764). The color was processed to increase contrast. The rocks preserve some of the oldest exposed crust outside Jezero’s western rim.",
        "credit": "NASA/JPL-Caltech/ASU/MSSS/L. Duflot (resized)",
        "source": "https://science.nasa.gov/photojournal/nasas-perseverance-views-boulder-strewn-idubi-region/",
        "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia26/pia26834/PIA26834.png?w=2000&h=2000&fit=clip",
        "capture": {"date": "2026-02-05", "instrument": "Mastcam-Z", "region": "Idubi, west of Jezero Crater", "detail": "Sol 1,764; 88-frame mosaic"},
    },
    {
        "id": "mars-mafotini",
        "title": "Mafotini impact breccia",
        "mission": "Perseverance / WATSON",
        "alt": "A close-up of a dusty rock with angular light and dark fragments in a reddish-brown matrix.",
        "caption": "WATSON photographed the rock nicknamed Mafotini on Oct. 4, 2026 (sol 1,999). Angular clasts sit in a finer reddish-brown matrix, a texture left by ancient impacts along Jezero’s outer rim.",
        "credit": "NASA/JPL-Caltech/MSSS/P. Barr (resized)",
        "source": "https://science.nasa.gov/photojournal/perseverance-captures-close-up-of-mafotini-impact-breccia/",
        "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia26/pia26832/PIA26832.jpg?w=2000&h=2000&fit=clip",
        "capture": {"date": "2026-10-04", "instrument": "WATSON", "region": "Outer rim of Jezero Crater", "detail": "Sol 1,999"},
    },
    {
        "id": "mars-pumbe",
        "title": "Pumbe abrasion patch",
        "mission": "Perseverance / WATSON",
        "alt": "A circular abraded patch of coarse light and dark mineral crystals in a Martian rock.",
        "caption": "WATSON photographed the abrasion patch nicknamed Pumbe on Oct. 17, 2026 (sol 2,011). Grinding exposed coarse gabbro crystals about 5 centimeters across, with fine fractures through the grains.",
        "credit": "NASA/JPL-Caltech/MSSS/P. Barr (resized)",
        "source": "https://science.nasa.gov/photojournal/perseverances-close-up-of-pumbe-abrasion-patch/",
        "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia26/pia26831/PIA26831.png?w=2000&h=2000&fit=clip",
        "capture": {"date": "2026-10-17", "instrument": "WATSON", "region": "Outer rim of Jezero Crater", "detail": "Sol 2,011; abrasion patch about 5 cm across"},
    },
]


def download(url):
    headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    with urlopen(Request(url, headers=headers), timeout=180) as response:
        return response.read()


def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    ids = {photo["id"] for entries in catalog.values() for photo in entries}
    added = []
    for photo in PHOTOS:
        if photo["id"] in ids:
            print("skip existing", photo["id"])
            continue
        blob = download(photo["image"])
        image = Image.open(BytesIO(blob))
        image.load()
        print(photo["id"], image.size, len(blob))
        if min(image.size) < 300:
            raise SystemExit(f"{photo['id']} preview is too small")
        for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
            preview = image.convert("RGB")
            preview.thumbnail((size, size), Image.Resampling.LANCZOS)
            preview.save(ASSETS / (photo["id"] + suffix), "WEBP", quality=quality)
        entry = {key: photo[key] for key in ("id", "title", "mission", "alt", "caption", "credit", "source", "capture")}
        catalog["mars"].insert(0, entry)
        ids.add(photo["id"])
        added.append(photo["id"])
    if added:
        CATALOG.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Added", added)


if __name__ == "__main__":
    main()
