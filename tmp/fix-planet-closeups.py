"""Replace incomplete or mismatched planet close-ups with complete official photos."""
from io import BytesIO
import json
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src/missions/planet-closeups.json"
ASSETS = ROOT / "public/planet-gallery"
Image.MAX_IMAGE_PIXELS = 200_000_000

REPLACEMENTS = {
    "venus-hubble-clouds": {
        "id": "venus-hubble-clouds",
        "title": "Venus cloud tops from Hubble",
        "mission": "Hubble",
        "alt": "A false-color ultraviolet crescent of Venus with mottled sulfuric-acid clouds.",
        "caption": "Hubble took this ultraviolet view on January 24, 1995. False color brings out the sulfuric-acid clouds. Venus appears as a crescent because it was relatively close to Earth.",
        "credit": "L. Esposito (University of Colorado, Boulder), and NASA/ESA (resized)",
        "source": "https://esahubble.org/images/opo9516g/",
        "image": "https://cdn.esahubble.org/archives/images/screen/opo9516g.jpg",
        "capture": {"date": "1995-01-24", "instrument": "Wide Field Planetary Camera 2", "region": "Cloud tops"},
    },
    "mars-curiosity-first-mosaic": {
        "id": "mars-mount-sharp-panorama",
        "title": "Mount Sharp from Curiosity",
        "mission": "Curiosity",
        "alt": "A wide Mastcam panorama of Mount Sharp rising above the floor of Gale Crater.",
        "caption": "Curiosity's Mastcam assembled this panorama of Mount Sharp on September 20, 2012 (sol 45). The layered mound sits in the center of Gale Crater.",
        "credit": "NASA/JPL-Caltech/MSSS (resized)",
        "source": "https://science.nasa.gov/photojournal/mount-sharp-panorama-in-raw-colors/",
        "image": "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia16/pia16769/PIA16769.jpg",
        "capture": {"date": "2012-09-20", "instrument": "Mastcam 100 mm camera", "region": "Mount Sharp, Gale Crater", "detail": "Sol 45; raw color"},
    },
    "jupiter-juno-south-close": {
        "id": "jupiter-juno-from-below",
        "title": "Jupiter from below",
        "mission": "Juno / JunoCam",
        "alt": "An enhanced-color Juno view of Jupiter's south pole, with swirling cyclones and oval storms.",
        "caption": "Juno looked toward Jupiter's south pole on February 2, 2017, from about 63,400 miles above the cloud tops. Cyclones swirl around the pole, and white oval storms sit near the limb.",
        "credit": "Enhanced image by Roman Tkachenko (CC-BY) based on images provided courtesy of NASA/JPL-Caltech/SwRI/MSSS (resized)",
        "source": "https://science.nasa.gov/photojournal/jupiter-from-below-enhanced-color/",
        "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia21/pia21381/PIA21381.jpg?w=2000&h=2000&fit=clip",
        "capture": {"date": "2017-02-02", "instrument": "JunoCam", "region": "South pole"},
    },
    "saturn-jewel": {
        "id": "saturn-northern-summer",
        "title": "Saturn approaching northern summer",
        "mission": "Cassini",
        "alt": "A natural-color Cassini mosaic of Saturn and its main rings, with the north polar hexagon visible.",
        "caption": "Cassini scanned Saturn and its rings on April 25, 2016, from about 1.9 million miles. The north polar hexagon is visible as the northern hemisphere neared summer.",
        "credit": "NASA/JPL-Caltech/Space Science Institute (resized)",
        "source": "https://science.nasa.gov/photojournal/saturn-approaching-northern-summer/",
        "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia21/pia21046/PIA21046.jpg?w=2000&h=2000&fit=clip",
        "capture": {"date": "2016-04-25", "instrument": "Imaging Science Subsystem wide-angle camera", "region": "Saturn and main rings"},
    },
    "uranus-cassini": {
        "id": "uranus-hubble-2018",
        "title": "Uranus with a bright north polar cap",
        "mission": "Hubble",
        "alt": "A Hubble disk of Uranus with a bright white cloud cap over the north pole.",
        "caption": "Hubble photographed Uranus in November 2018. A bright stormy cloud cap covers the north pole.",
        "credit": "NASA, ESA, and A. Simon (NASA Goddard Space Flight Center), and M. Wong and A. Hsu (University of California, Berkeley) (resized)",
        "source": "https://science.nasa.gov/asset/hubble/uranus/",
        "image": "https://assets.science.nasa.gov/content/dam/science/missions/hubble/releases/2019/02/STScI-01EVSWRGKBRH7SM3SGN77GCH0Q.tif",
        "capture": {"date": "2018-11", "instrument": "Wide Field Camera 3", "region": "North polar cap"},
    },
}

CAPTION_FIXES = {
    "jupiter-hubble-1999": {
        "title": "Hubble's 1999 view of the Great Red Spot",
        "alt": "A Hubble close view of Jupiter's Great Red Spot and the banded clouds around it.",
        "caption": "Hubble photographed Jupiter in June 1999. This view is cropped around the Great Red Spot and the banded clouds beside it.",
        "capture": {
            "date": "1999-06",
            "instrument": "Wide Field and Planetary Camera 2",
            "region": "Great Red Spot",
        },
    },
    "jupiter-hubble-map": {
        "alt": "A Hubble color map of Jupiter's banded clouds and the Great Red Spot.",
        "caption": "Hubble's Wide Field Camera 3 produced this global color map of Jupiter.",
    },
    "neptune-cloud-cover": {
        "alt": "A sequence of Hubble images of Neptune showing changing cloud cover from 1994 to 2020.",
        "caption": "This Hubble sequence follows Neptune's clouds from 1994 to 2020. Cloud cover rises and falls with the Sun's 11-year activity cycle.",
    },
}


def download(url, limit=25 * 1024 * 1024):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90) as response:
        content = response.read(limit + 1)
    if len(content) > limit:
        raise ValueError(f"{url} is too large")
    return content


def save_preview(photo):
    blob = download(photo["image"])
    image = Image.open(BytesIO(blob))
    image.load()
    if min(image.size) < 300:
        raise ValueError(f"{photo['id']} is too small: {image.size}")
    print(photo["id"], image.size, len(blob))
    for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
        preview = image.convert("RGB")
        preview.thumbnail((size, size), Image.Resampling.LANCZOS)
        preview.save(ASSETS / (photo["id"] + suffix), "WEBP", quality=quality)


def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    for body, photos in catalog.items():
        for index, photo in enumerate(photos):
            if photo["id"] in REPLACEMENTS:
                replacement = REPLACEMENTS[photo["id"]]
                save_preview(replacement)
                entry = {key: replacement[key] for key in ("id", "title", "mission", "alt", "caption", "credit", "source")}
                if "capture" in replacement:
                    entry["capture"] = replacement["capture"]
                photos[index] = entry
                if photo["id"] != replacement["id"]:
                    for suffix in (".webp", "-thumb.webp"):
                        old = ASSETS / (photo["id"] + suffix)
                        if old.exists():
                            old.unlink()
                            print("removed", old.name)
            elif photo["id"] in CAPTION_FIXES:
                photo.update(CAPTION_FIXES[photo["id"]])
                print("caption", photo["id"])
    CATALOG.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("updated catalog")


if __name__ == "__main__":
    main()
