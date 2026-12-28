"""Download official Kepler release images and diagrams into the telescope gallery.

Sources come from the NASA Image and Video Library. Credits are copied from the
library record. Previews are written as 2200 px and 420 px WebP files.
"""
from __future__ import annotations

import json
from io import BytesIO
from pathlib import Path
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public" / "telescopes"
PHOTOS = ROOT / "src" / "telescopes" / "additional-telescope-photos.json"
API = "https://images-api.nasa.gov/"
Image.MAX_IMAGE_PIXELS = 200_000_000

# NASA ID -> (title, band, caption, credit override)
RELEASES = {
    "PIA11984": ("Kepler’s first full field of view", "Visible light",
                 "Kepler’s full field of view covers about 100 square degrees of sky in Cygnus and Lyra. The star cluster NGC 6791 and the planet host TrES-2 are outlined.", None),
    "PIA11985": ("TrES-2, host of a hot Jupiter", "Visible light",
                 "A close-up of the star TrES-2, which a hot Jupiter crosses every 2.5 days. Brighter stars are shown white and fainter stars red.", None),
    "PIA11986": ("NGC 6791 in Kepler’s first light", "Visible light",
                 "The ancient open star cluster NGC 6791 in Lyra. Brighter stars are shown white and fainter stars red.", None),
    "ACD20-0045-001": ("Kepler and K2 fields of view", "Sky map",
                       "The 21 patches of sky Kepler observed over its nine and a half years of operation.",
                       "NASA Ames/Wendy Stenzel · Science content: Jeff Coughlin, Kenneth Mighell, Doug Caldwell"),
    "PIA20070": ("Exoplanet search areas in the Milky Way", "Galaxy map",
                 "A map of the Milky Way showing where Kepler and the K2 microlensing campaign searched for exoplanets.", None),
    "PIA21072": ("Comet 67P seen by Kepler", "Visible light",
                 "Kepler observed comet 67P/Churyumov-Gerasimenko in September 2016, during the final month of ESA’s Rosetta mission.", None),
    "PIA16886": ("White dwarfs in Kepler data", "Light curve",
                 "Kepler brightness measurements of white dwarfs, the small and dense remains of stars.", None),
    "PIA16607": ("Sizes of Kepler planet candidates", "Chart",
                 "The sizes of 2,740 planet candidates Kepler had found around 2,036 stars by January 2013.", None),
    "PIA14882": ("Kepler-22 b in the habitable zone", "Diagram",
                 "Kepler-22 b’s orbit compared with the inner Solar System. It was the first habitable-zone planet found by Kepler.", None),
    "PIA14886": ("Kepler-20 e and f beside Earth and Venus", "Diagram",
                 "The sizes of Kepler-20 e and Kepler-20 f, the first Earth-sized planets found around a Sun-like star.", None),
    "PIA15258": ("Kepler-42 planets compared with other worlds", "Diagram",
                 "The three small planets of Kepler-42, then known as KOI-961, compared with planets in our Solar System.", None),
    "PIA16888": ("Kepler habitable-zone planets in 2013", "Diagram",
                 "Relative sizes of the Kepler habitable-zone planets known in April 2013. The exoplanets are artist renderings.", None),
    "PIA16889": ("Kepler-62 and the Solar System", "Diagram",
                 "The five planets of Kepler-62 compared with the inner Solar System.", None),
    "PIA17000": ("Kepler-69 and the Solar System", "Diagram",
                 "The two planets of Kepler-69 compared with the inner Solar System.", None),
    "PIA18000": ("Kepler-186 and the Solar System", "Diagram",
                 "The five planets of Kepler-186 compared with the inner Solar System.", None),
    "PIA19826": ("Kepler-452, Kepler-186, and the Solar System", "Diagram",
                 "The orbits and habitable zones of Kepler-452 and Kepler-186 compared with the Solar System.", None),
    "PIA19827": ("Small Kepler planets in habitable zones", "Diagram",
                 "Kepler planets less than twice Earth’s size in their stars’ habitable zones, grouped by the type of star they orbit.", None),
    "PIA23003": ("K2-138 system diagram", "Diagram",
                 "The sizes and orbital distances of the six planets of K2-138, with Earth and Neptune for scale.", None),
    "PIA24371": ("TRAPPIST-1 and the Solar System", "Chart",
                 "Sizes and densities of the seven TRAPPIST-1 planets compared with the rocky planets of our Solar System. K2 helped measure this system.", None),
    "ACD18-0204-001": ("Kepler by the numbers", "Mission summary",
                       "A summary of what Kepler achieved over its nine years of observations.", "NASA Ames/Wendy Stenzel"),
}


def get(url):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/1.0 (Kepler gallery import)"}), timeout=180) as response:
        return response.read()


def main():
    photos = [photo for photo in json.loads(PHOTOS.read_text(encoding="utf-8")) if photo.get("telescope") != "kepler"]
    for nasa_id, (title, band, caption, credit) in RELEASES.items():
        found = json.loads(get(API + "search?" + urlencode({"nasa_id": nasa_id})))["collection"]["items"]
        if not found:
            print("missing", nasa_id)
            continue
        meta = found[0]["data"][0]
        credit = credit or meta.get("secondary_creator")
        if not credit:
            print("no credit", nasa_id)
            continue
        assets = [item["href"] for item in json.loads(get(API + "asset/" + nasa_id))["collection"]["items"]]
        images = [href for href in assets if href.lower().endswith((".jpg", ".jpeg", ".png"))]
        choice = next((href for tag in ("~orig", "~large", "~medium") for href in images if tag in href), None)
        if not choice:
            print("no image", nasa_id)
            continue
        blob = get(quote(choice.replace("http://", "https://"), safe=":/~%"))
        photo_id = "kepler-" + nasa_id.lower()
        image = Image.open(BytesIO(blob)).convert("RGB")
        for suffix, size, quality in ((".webp", 2200, 88), ("-thumb.webp", 420, 81)):
            copy = image.copy()
            copy.thumbnail((size, size), Image.Resampling.LANCZOS)
            copy.save(ASSETS / (photo_id + suffix), "WEBP", quality=quality)
        photos.append({
            "id": photo_id, "telescope": "kepler", "title": title, "caption": caption,
            "source": "https://images.nasa.gov/details/" + nasa_id, "credit": credit, "band": band,
            "date": meta["date_created"][:10], "dateLabel": "Published",
        })
        print("wrote", photo_id, image.size, flush=True)
    PHOTOS.write_text(json.dumps(photos, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
