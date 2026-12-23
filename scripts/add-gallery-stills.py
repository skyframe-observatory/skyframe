"""Download official Chandra, Euclid, and TESS stills into the gallery preview sizes."""
from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public" / "telescopes"
Image.MAX_IMAGE_PIXELS = 200_000_000

STILLS = [
    ("chandra-tycho", "https://www.chandra.harvard.edu/photo/2026/tycho/tycho_lg.jpg"),
    ("chandra-sn1006", "https://chandra.harvard.edu/photo/2008/sn1006c/sn1006c_lg.jpg"),
    ("chandra-kepler", "https://chandra.harvard.edu/photo/2007/kepler/kepler.jpg"),
    ("chandra-m87", "https://chandra.harvard.edu/photo/2026/m87/m87_lg.jpg"),
    ("euclid-m78", "https://media.esa.int/legacy/web/images/esa_multimedia/images/2024/05/euclid_s_new_image_of_star-forming_region_messier_78/26078721-1-eng-GB/Euclid_s_new_image_of_star-forming_region_Messier_78.jpg?dl"),
    ("euclid-dorado", "https://media.esa.int/legacy/web/images/esa_multimedia/images/2024/05/euclid_s_new_image_of_the_dorado_group_of_galaxies/26079275-1-eng-GB/Euclid_s_new_image_of_the_Dorado_group_of_galaxies.jpg?dl"),
    ("euclid-abell2764", "https://media.esa.int/legacy/web/images/esa_multimedia/images/2024/05/euclid_s_new_view_of_galaxy_cluster_abell_2764/26081097-1-eng-GB/Euclid_s_new_view_of_galaxy_cluster_Abell_2764.jpg?dl"),
    ("tess-lmc-rdor", "https://assets.science.nasa.gov/content/dam/science/cds/svs/a010000/a013000/a013069/TESSFLleadimageenlarged_print.jpg"),
    ("tess-first-light-full", "https://assets.science.nasa.gov/content/dam/science/cds/svs/a010000/a013000/a013069/TESS_First__Light.jpg"),
]


def download(url):
    headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    with urlopen(Request(url, headers=headers), timeout=180) as response:
        return response.read()


def main():
    for key, url in STILLS:
        blob = download(url)
        image = Image.open(BytesIO(blob)).convert("RGB")
        print(key, image.size, len(blob))
        for suffix, size, quality in ((".webp", 2200, 88), ("-thumb.webp", 420, 81)):
            copy = image.copy()
            copy.thumbnail((size, size), Image.Resampling.LANCZOS)
            copy.save(ASSETS / (key + suffix), "WEBP", quality=quality)


if __name__ == "__main__":
    main()
