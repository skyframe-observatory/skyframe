"""Add remaining reviewed Webb stills from the official release queue."""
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
        "id": "webb-cats-head-nircam",
        "telescope": "webb",
        "title": "Cat’s Head Nebula · NIRCam",
        "caption": "Webb’s NIRCam view of the Cat’s Head Nebula shows the dusty pillar, a dense star field, and faint background galaxies.",
        "source": "https://esawebb.org/images/weic2622c/",
        "credit": "NASA, ESA, CSA, STScI. Image Processing: J. Depasquale (STScI)",
        "band": "Near-infrared",
        "date": "2026-10-29",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/publicationjpg/weic2622c.jpg",
    },
    {
        "id": "webb-cats-head-miri",
        "telescope": "webb",
        "title": "Cat’s Head Nebula · MIRI",
        "caption": "Webb’s MIRI view of the Cat’s Head Nebula traces warm dust and carbon-based molecules around the pillar.",
        "source": "https://esawebb.org/images/weic2622d/",
        "credit": "NASA, ESA, CSA, STScI. Image Processing: J. Depasquale (STScI)",
        "band": "Mid-infrared",
        "date": "2026-10-29",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/large/weic2622d.jpg",
    },
    {
        "id": "webb-carina-pne",
        "telescope": "webb",
        "title": "Planetary nebula in Carina",
        "target": "carina",
        "caption": "A close-up from Webb’s Carina Nebula field shows a bipolar planetary nebula behind the star-forming clouds.",
        "source": "https://esawebb.org/images/potm2611b/",
        "credit": "ESA/Webb, NASA & CSA, M. Reiter",
        "band": "Near-infrared",
        "date": "2026-12-03",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/large/potm2611b.jpg",
    },
    {
        "id": "webb-carina-protostar",
        "telescope": "webb",
        "title": "Protostar in a gaseous cocoon",
        "target": "carina",
        "caption": "Webb zooms in on a protostar shining from a gaseous cocoon in the Carina Nebula near WR 25.",
        "source": "https://esawebb.org/images/potm2611c/",
        "credit": "ESA/Webb, NASA & CSA, M. Reiter",
        "band": "Near-infrared",
        "date": "2026-12-03",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/large/potm2611c.jpg",
    },
    {
        "id": "webb-carina-globule",
        "telescope": "webb",
        "title": "Young star in a dark globule",
        "target": "carina",
        "caption": "A young stellar object peeks from a dark globule of gas and dust in Webb’s Carina Nebula field.",
        "source": "https://esawebb.org/images/potm2611d/",
        "credit": "ESA/Webb, NASA & CSA, M. Reiter",
        "band": "Near-infrared",
        "date": "2026-12-03",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/large/potm2611d.jpg",
    },
    {
        "id": "webb-carina-pillars",
        "telescope": "webb",
        "title": "Carina gas pillars",
        "target": "carina",
        "caption": "Webb shows three pillars of gas in Carina, each with a protostar forming in the dense head.",
        "source": "https://esawebb.org/images/potm2611e/",
        "credit": "ESA/Webb, NASA & CSA, M. Reiter",
        "band": "Near-infrared",
        "date": "2026-12-03",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/large/potm2611e.jpg",
    },
    {
        "id": "webb-ngc602-nircam",
        "telescope": "webb",
        "title": "NGC 602 · NIRCam crop",
        "caption": "Webb’s NIRCam crop of NGC 602 shows the star cluster inside a bubble of gas in the Small Magellanic Cloud.",
        "source": "https://esawebb.org/images/potm2612b/",
        "credit": "ESA/Webb, NASA & CSA, P. Zeidler, E. Sabbi, A. Nota, M. Zamani (ESA/Webb)",
        "band": "Near-infrared",
        "date": "2026-12-18",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/large/potm2612b.jpg",
    },
    {
        "id": "webb-ngc602-miri-crop",
        "telescope": "webb",
        "title": "NGC 602 · MIRI crop",
        "caption": "Webb’s MIRI crop of NGC 602 highlights hidden young stars in the dusty ridges around the cluster.",
        "source": "https://esawebb.org/images/potm2612c/",
        "credit": "ESA/Webb, NASA & CSA, P. Zeidler, E. Sabbi",
        "band": "Mid-infrared",
        "date": "2026-12-18",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/large/potm2612c.jpg",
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
        known.add(still["id"])
    PHOTOS.write_text(json.dumps(photos, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("stills updated")


if __name__ == "__main__":
    main()
