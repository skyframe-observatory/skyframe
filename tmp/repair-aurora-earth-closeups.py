"""Replace mismatched gallery files with the official page image."""
from io import BytesIO
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import Request, urlopen
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public/planet-gallery"
Image.MAX_IMAGE_PIXELS = 200_000_000
sys.stdout.reconfigure(encoding="utf-8")

PHOTOS = {
    "jupiter-hubble-auroras-2016": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2016/06/STScI-01EVVGT8EHJ3MJJR8BA2CD2CMZ.tif?w=2000&h=2000&fit=clip",
    "jupiter-north-south-auroras": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/1998/01/STScI-01EVTAEZYYXEVB0DJJWDG76RZK.jpg?w=2000&h=2000&fit=clip",
    "jupiter-moon-footprints": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia03/pia03155/PIA03155.jpg?w=2000&h=2000&fit=clip",
    "jupiter-aurora-1996": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/1996/10/STScI-01EVTAM475J3PMJ99T2ZYTM7S1.jpg?w=2000&h=2000&fit=clip",
    "jupiter-aurora-1992": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/1992/04/STScI-01EVTB6ATQ3Q5GDWX3PBYHMDE4.tif?w=2000&h=2000&fit=clip",
    "jupiter-grs-over-time": "https://science.nasa.gov/wp-content/uploads/2023/04/14-135-jupiter2-jpg.webp",
    "saturn-hubble-stis-aurora": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01269/PIA01269.jpg?w=2000&h=2000&fit=clip",
    "saturn-cassini-south-oval": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia06/pia06436/PIA06436.jpg?w=2000&h=2000&fit=clip",
    "saturn-colorful-aurora": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia17/pia17668/PIA17668.jpg?w=2000&h=2000&fit=clip",
    "saturn-glowing-southern-lights": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia13/pia13402/PIA13402.jpg?w=2000&h=2000&fit=clip",
    "saturn-polar-aurora": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia11/pia11396/PIA11396.jpg?w=2000&h=2000&fit=clip",
    "saturn-farewell-aurora": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia21/pia21899/PIA21899.jpg?w=2000&h=2000&fit=clip",
    "uranus-aurora-2011": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2012/04/STScI-01EVT471GE2YJDXN1FWKJ7G3BX.jpg?w=2000&h=2000&fit=clip",
    "uranus-aurora-2017": "https://science.nasa.gov/wp-content/uploads/2023/04/potw1714a-jpg.webp",
    "ganymede-aurora-stis": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2015/03/STScI-01EVVCDK1ZRFDPD3VJEMPMMD93.tif?w=2000&h=2000&fit=clip",
    "ganymede-aurora-1998": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2021/07/STScI-01FAK5PTPT0HSS2NHEK8GFB6CV.tif?w=2000&h=2000&fit=clip",
    "io-aurorae": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01637/PIA01637.jpg?w=2000&h=2000&fit=clip",
    "io-eclipse-aurora": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia09/pia09353/PIA09353.jpg?w=2000&h=2000&fit=clip",
    "io-glowing-dark": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00274/PIA00274.jpg?w=2000&h=2000&fit=clip",
    "europa-aurora-plumes": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia17/pia17660/PIA17660.jpg?w=2000&h=2000&fit=clip",
    "earth-green-aurora-iss": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/1000/1920/ISS003-ESC-6152.jpg?w=2000&h=2000&fit=clip",
    "earth-aurora-dancing": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/content-feature/issaurora/images/ISS006E32349_172.jpg?w=2000&fit=clip",
    "earth-home-reef": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/home-reef-adds-on/homereef_oli2_20260128_lrg.jpg?w=2000&h=2000&fit=clip",
    "earth-pine-creek": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/pennsylvania%E2%80%99s-grand-canyon/pinecreekgorge_oli_20261025_lrg.jpg?w=2000&h=2000&fit=clip",
    "earth-anak-krakatau": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/anak-krakatau-rumbles-again/krakatau_oli_20260905_lrg.jpg?w=2000&h=2000&fit=clip",
    "earth-pacific-storms": "https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/powerful-storms-continue-to-prowl-the-pacific/polonolo_vir_20260928_lrg.jpg?w=2000&h=2000&fit=clip",
}


def download(url, limit=25 * 1024 * 1024):
    parts = urlsplit(url)
    safe = urlunsplit((parts.scheme, parts.netloc, quote(parts.path, safe="/%"), parts.query, parts.fragment))
    with urlopen(Request(safe, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90) as response:
        content = response.read(limit + 1)
    if len(content) > limit:
        raise ValueError(f"{url} is too large")
    return content


def save(ident, image):
    for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
        preview = image.convert("RGB")
        preview.thumbnail((size, size), Image.Resampling.LANCZOS)
        preview.save(ASSETS / (ident + suffix), "WEBP", quality=quality)


def main():
    for ident, url in PHOTOS.items():
        blob = download(url)
        picture = Image.open(BytesIO(blob))
        picture.load()
        if min(picture.size) < 280:
            raise SystemExit(f"{ident} too small: {picture.size}")
        save(ident, picture)
        print(ident, picture.size)


if __name__ == "__main__":
    main()
