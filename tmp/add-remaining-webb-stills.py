"""Add Webb stills that could not be imported as replay-ready catalog images."""
from io import BytesIO
import json
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public/telescopes"
PHOTOS = ROOT / "src/telescopes/additional-telescope-photos.json"
Image.MAX_IMAGE_PIXELS = 200_000_000

STILLS = [
    {
        "id": "webb-n159",
        "telescope": "webb",
        "title": "N159",
        "caption": "Webb’s NIRCam view of N159 in the Large Magellanic Cloud shows young stars lighting cavities in the surrounding gas.",
        "source": "https://esawebb.org/images/potm2610a/",
        "credit": "ESA/Webb, NASA & CSA, E. Sabbi, M. Zamani (ESA/Webb) Acknowledgement: M. H. Özsaraç",
        "band": "Near-infrared",
        "date": "2026-10-22",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/publicationjpg/potm2610a.jpg",
    },
    {
        "id": "webb-irs3-field",
        "telescope": "webb",
        "title": "IRS 3 field",
        "caption": "Webb’s NIRCam and MIRI view of the field around IRS 3, near Sagittarius A* at the Milky Way’s center.",
        "source": "https://esahubble.org/images/sci26006a/",
        "credit": "ESA/Webb, NASA & CSA, F. Peißker, J. Lu, F. Yusef-Zadeh, N. B. Sabha, C. Chan",
        "band": "Near- and mid-infrared",
        "date": "2026-10-12",
        "dateLabel": "Published",
        "image": "https://cdn.esahubble.org/archives/images/large/sci26006a.jpg",
    },
]


def download(url):
    headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    with urlopen(Request(url, headers=headers), timeout=180) as response:
        return response.read()


def main():
    photos = json.loads(PHOTOS.read_text(encoding="utf-8"))
    known = {photo["id"] for photo in photos}
    for still in STILLS:
        if still["id"] in known:
            print("skip", still["id"])
            continue
        image = Image.open(BytesIO(download(still["image"]))).convert("RGB")
        print(still["id"], image.size)
        if min(image.size) < 300:
            raise SystemExit(still["id"] + " is too small")
        for suffix, size, quality in ((".webp", 2200, 88), ("-thumb.webp", 420, 81)):
            preview = image.copy()
            preview.thumbnail((size, size), Image.Resampling.LANCZOS)
            preview.save(ASSETS / (still["id"] + suffix), "WEBP", quality=quality)
        photos.append({key: still[key] for key in still if key != "image"})
    PHOTOS.write_text(json.dumps(photos, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
