"""Add reviewed Chandra, Webb, and Hera stills from the official release queue."""
from io import BytesIO
import json
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
TELESCOPE_ASSETS = ROOT / "public/telescopes"
HERA_DIR = ROOT / "public/small-bodies/hera"
PHOTOS = ROOT / "src/telescopes/additional-telescope-photos.json"
HERA_CATALOG = ROOT / "src/missions/smallBodies/small-body-media.json"
Image.MAX_IMAGE_PIXELS = 200_000_000

TELESCOPE_STILLS = [
    {
        "id": "chandra-orion-a-winter",
        "telescope": "chandra",
        "title": "Orion A",
        "target": "orion",
        "caption": "X-rays from Chandra and XMM-Newton mark young stars in Orion A, while Webb traces the gas and dust around them.",
        "source": "https://chandra.harvard.edu/photo/2026/winter/",
        "credit": "X-ray: (Chandra) NASA/CXC/SAO, (XMM) ESA/XMM-Newton; Infrared: ESA/Webb/NASA/CSA/T. Megeath, M. Zamani; Image Processing: NASA/CXC/SAO/L. Frattare",
        "band": "X-ray and infrared",
        "date": "2026-12-16",
        "dateLabel": "Published",
        "image": "https://chandra.harvard.edu/photo/2026/winter/winter_oriona.jpg",
    },
    {
        "id": "chandra-ic1805-winter",
        "telescope": "chandra",
        "title": "Heart Nebula",
        "caption": "X-rays pick out young stars in IC 1805, combined with infrared and optical views of the Heart Nebula.",
        "source": "https://chandra.harvard.edu/photo/2026/winter/",
        "credit": "X-ray: (Chandra) NASA/CXC/SAO, (XMM) ESA/XMM-Newton; Optical: I. Éder, PanSTARRS; Infrared: NASA/JPL/UCLA/WISE; Image Processing: NASA/CXC/SAO/L. Frattare",
        "band": "X-ray, optical, and infrared",
        "date": "2026-12-16",
        "dateLabel": "Published",
        "image": "https://chandra.harvard.edu/photo/2026/winter/winter_ic1805.jpg",
    },
    {
        "id": "chandra-ngc2264-winter",
        "telescope": "chandra",
        "title": "Christmas Tree Cluster",
        "caption": "Chandra’s X-rays mark young stars in NGC 2264, the Christmas Tree Cluster, against an optical view of the surrounding gas.",
        "source": "https://chandra.harvard.edu/photo/2026/winter/",
        "credit": "X-ray: NASA/CXC/SAO; Optical: B. Meincke; Image Processing: NASA/CXC/SAO/L. Frattare",
        "band": "X-ray and optical",
        "date": "2026-12-16",
        "dateLabel": "Published",
        "image": "https://chandra.harvard.edu/photo/2026/winter/winter_ngc2264.jpg",
    },
    {
        "id": "chandra-sh2106-winter",
        "telescope": "chandra",
        "title": "Sharpless 2-106",
        "caption": "Chandra records X-rays from the massive star in Sharpless 2-106, with Hubble and Subaru tracing the bipolar wings of gas.",
        "source": "https://chandra.harvard.edu/photo/2026/winter/",
        "credit": "X-ray: NASA/CXC/SAO; Optical/Infrared: NASA/ESA/STScI/HST, NAOJ/Mauna Kea/Subaru; Image Processing: NASA/CXC/SAO/L. Frattare",
        "band": "X-ray, optical, and infrared",
        "date": "2026-12-16",
        "dateLabel": "Published",
        "image": "https://chandra.harvard.edu/photo/2026/winter/winter_sh2106.jpg",
    },
    {
        "id": "chandra-mgb2016",
        "telescope": "chandra",
        "title": "MG B2016+112",
        "caption": "Chandra and Hubble resolve a gravitationally lensed pair of growing black holes in MG B2016+112.",
        "source": "https://chandra.harvard.edu/photo/2026/doubleagn/",
        "credit": "X-ray: NASA/CXC/SAO/D. Schwartz et al.; Infrared: NASA/ESA/STScI/Univ. of Arizona; Image Processing: NASA/CXC/SAO/N. Wolk",
        "band": "X-ray and infrared",
        "date": "2026-12-09",
        "dateLabel": "Published",
        "image": "https://chandra.harvard.edu/photo/2026/doubleagn/doubleagn_xray_infrared.jpg",
    },
    {
        "id": "chandra-rho-oph-sonify",
        "telescope": "chandra",
        "title": "Rho Ophiuchi",
        "caption": "Chandra’s X-rays mark flaring young stars in Rho Ophiuchi, with Webb tracing the surrounding cloud.",
        "source": "https://chandra.harvard.edu/photo/2026/sonify12/",
        "credit": "X-ray: NASA/CXC/MIT/C. Canizares; IR: NASA/ESA/CSA/STScI/K. Pontoppidan; Image Processing: NASA/ESA/STScI/Alyssa Pagan, NASA/CXC/SAO/L. Frattare and J. Major",
        "band": "X-ray and infrared",
        "date": "2026-11-17",
        "dateLabel": "Published",
        "image": "https://chandra.harvard.edu/photo/2026/sonify12/sonify12_rho.jpg",
    },
    {
        "id": "chandra-carina-cliffs-sonify",
        "telescope": "chandra",
        "title": "Carina Cosmic Cliffs",
        "target": "carina",
        "caption": "Chandra detects young stars along the Cosmic Cliffs in Carina, over Webb’s infrared view of the ridge.",
        "source": "https://chandra.harvard.edu/photo/2026/sonify12/",
        "credit": "X-ray: NASA/CXC/Univ. Observ. Munich/T. Preibisch et al.; IR: NASA/ESA/CSA/STScI",
        "band": "X-ray and infrared",
        "date": "2026-11-17",
        "dateLabel": "Published",
        "image": "https://chandra.harvard.edu/photo/2026/sonify12/sonify12_carina.jpg",
    },
    {
        "id": "chandra-orion-sonify",
        "telescope": "chandra",
        "title": "Orion Nebula",
        "target": "orion",
        "caption": "Chandra finds more than a thousand energetic young stars in the Orion Nebula, with Webb showing the surrounding dust and gas.",
        "source": "https://chandra.harvard.edu/photo/2026/sonify12/",
        "credit": "X-ray: NASA/CXC/SAO; Infrared: NASA/ESA/CSA/STScI/M. Mccaughrean, S. Pearson; Image Processing: NASA/CXC/SAO/K. Arcand and J. Major",
        "band": "X-ray and infrared",
        "date": "2026-11-17",
        "dateLabel": "Published",
        "image": "https://chandra.harvard.edu/photo/2026/sonify12/sonify12_orion.jpg",
    },
    {
        "id": "chandra-m82-sonify",
        "telescope": "chandra",
        "title": "Messier 82",
        "caption": "Chandra traces hot gas blown out of the starburst galaxy M82, combined with Hubble optical and Spitzer infrared views.",
        "source": "https://chandra.harvard.edu/photo/2026/sonify12/",
        "credit": "X-ray: NASA/CXC/SAO; Optical: NASA/ESA/STScI; Infrared: NASA/JPL-Caltech; Image Processing: NASA/CXC/SAO/L. Frattare, J. Major, and K. Arcand",
        "band": "X-ray, optical, and infrared",
        "date": "2026-11-17",
        "dateLabel": "Published",
        "image": "https://chandra.harvard.edu/photo/2026/sonify12/sonify12_m82.jpg",
    },
    {
        "id": "webb-hebe-gn-z11",
        "telescope": "webb",
        "title": "Hebe and GN-z11",
        "caption": "Webb’s view of the GOODS North field includes Hebe, a system whose stars match what is expected for some of the first stars to form.",
        "source": "https://science.nasa.gov/asset/webb/hebe-and-gn-z11-in-goods-north-field-nircam-image/",
        "credit": "NASA, ESA, CSA, STScI, JADES Collaboration, GA-NIFS, Brant Robertson (UC Santa Cruz), Sandro Tacchella (Cambridge), Hannah Übler (MPE), Roberto Maiolino (Cambridge), Ben Johnson (CfA), Marcia Rieke (University of Arizona), Daniel Eisenstein (CfA); Image Processing: Alyssa Pagan (STScI)",
        "band": "Near-infrared",
        "date": "2026-12-18",
        "dateLabel": "Published",
        "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/webb/science/2026/12/STScI-01M4RGRNK1RM91ZMJHWVPRT7C6.jpg?w=2000&h=2000&fit=clip",
    },
    {
        "id": "webb-macs0454",
        "telescope": "webb",
        "title": "MACS J0454.1-0300",
        "caption": "Webb resolves galaxies in the cluster MACS J0454.1-0300, including distant background galaxies stretched by gravitational lensing.",
        "source": "https://esahubble.org/images/potm2609/",
        "credit": "ESA/Webb, NASA & CSA, L. Furtak, S. Fujimoto",
        "band": "Near-infrared",
        "date": "2026-12-17",
        "dateLabel": "Published",
        "image": "https://cdn.esahubble.org/archives/images/large/potm2609.jpg",
    },
    {
        "id": "webb-carina-wr25",
        "telescope": "webb",
        "title": "Carina Nebula · WR 25",
        "target": "carina",
        "caption": "Webb’s NIRCam view of the Carina Nebula shows massive stars, including WR 25, carving pillars and lighting the surrounding gas.",
        "source": "https://esawebb.org/images/potm2611a/",
        "credit": "ESA/Webb, NASA & CSA, M. Reiter",
        "band": "Near-infrared",
        "date": "2026-12-03",
        "dateLabel": "Published",
        "image": "https://cdn.esawebb.org/archives/images/publicationjpg/potm2611a.jpg",
    },
]

HERA_PHOTOS = [
    {
        "id": "didymos-aligned",
        "file": "small-bodies/hera/didymos-aligned.jpg",
        "title": "Dimorphos in front of Didymos",
        "caption": "Hera’s Asteroid Framing Camera photographed Dimorphos passing in front of Didymos on December 7, 2026, from 27 km away.",
        "credit": "ESA",
        "license": "ESA Standard Licence",
        "source": "https://www.esa.int/media/dimorphos-moonlet-in-front-of-didymos-asteroid",
        "image": "https://media.esa.int/global/public/common/misc/2026/12/b.png?dl",
    },
    {
        "id": "didymos-low-phase",
        "file": "small-bodies/hera/didymos-low-phase.jpg",
        "title": "Didymos and Dimorphos in sunlight",
        "caption": "Hera photographed Didymos and Dimorphos from 13.8 km on December 14, 2026, with the Sun behind the spacecraft.",
        "credit": "ESA",
        "license": "ESA Standard Licence",
        "source": "https://www.esa.int/media/low-phase-angle-view-of-didymos-and-dimorphos-asteroids",
        "image": "https://media.esa.int/global/public/common/misc/2026/12/ds9-didymos-low-phase-2026-12-14-00-25-afc1-18.png?dl",
    },
    {
        "id": "didymos-shadow",
        "file": "small-bodies/hera/didymos-shadow.jpg",
        "title": "Dimorphos casting a shadow on Didymos",
        "caption": "Hera’s Asteroid Framing Camera recorded Dimorphos casting a shadow across Didymos on December 10, 2026, from 25 to 30 km away.",
        "credit": "ESA",
        "license": "ESA Standard Licence",
        "source": "https://www.esa.int/media/still-image-of-dimorphos-casting-shade-on-didymos",
        "image": "https://media.esa.int/global/public/common/misc/2026/12/afc-par-sc-afc1-1-067753288-1.png?dl",
    },
]


def download(url):
    headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    with urlopen(Request(url, headers=headers), timeout=180) as response:
        return response.read()


def rgb_image(blob):
    image = Image.open(BytesIO(blob))
    image.load()
    if image.mode in ("RGBA", "LA", "P"):
        background = Image.new("RGB", image.size, (0, 0, 0))
        converted = image.convert("RGBA")
        background.paste(converted, mask=converted.split()[-1])
        return background
    return image.convert("RGB")


def main():
    photos = json.loads(PHOTOS.read_text(encoding="utf-8"))
    known = {photo["id"] for photo in photos}
    for still in TELESCOPE_STILLS:
        if still["id"] in known:
            print("skip existing", still["id"])
            continue
        image = rgb_image(download(still["image"]))
        print(still["id"], image.size)
        if min(image.size) < 300:
            raise SystemExit(still["id"] + " is too small")
        for suffix, size, quality in ((".webp", 2200, 88), ("-thumb.webp", 420, 81)):
            preview = image.copy()
            preview.thumbnail((size, size), Image.Resampling.LANCZOS)
            preview.save(TELESCOPE_ASSETS / (still["id"] + suffix), "WEBP", quality=quality)
        photos.append({key: still[key] for key in still if key != "image"})
        known.add(still["id"])
    PHOTOS.write_text(json.dumps(photos, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    catalog = json.loads(HERA_CATALOG.read_text(encoding="utf-8"))
    hera = catalog["hera"]
    existing = {photo["id"] for photo in hera["photos"]}
    HERA_DIR.mkdir(parents=True, exist_ok=True)
    for photo in HERA_PHOTOS:
        if photo["id"] in existing:
            print("skip existing", photo["id"])
            continue
        image = rgb_image(download(photo["image"]))
        print(photo["id"], image.size)
        if image.width > 1280:
            image = image.resize((1280, round(image.height * 1280 / image.width)), Image.Resampling.LANCZOS)
        path = ROOT / "public" / photo["file"]
        image.save(path, "JPEG", quality=82, optimize=True, progressive=True)
        hera["photos"].append({
            "id": photo["id"], "file": photo["file"], "title": photo["title"], "caption": photo["caption"],
            "credit": photo["credit"], "license": photo["license"], "source": photo["source"],
            "width": image.width, "height": image.height,
        })
        existing.add(photo["id"])
    HERA_CATALOG.write_text(json.dumps(catalog, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print("stills updated")


if __name__ == "__main__":
    main()
