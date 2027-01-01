"""Save bounded official previews under final gallery ids."""
from io import BytesIO
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import Request, urlopen
import json
import re
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public/planet-gallery"
Image.MAX_IMAGE_PIXELS = 200_000_000
sys.stdout.reconfigure(encoding="utf-8")

PHOTOS = [
    # Jupiter
    ("jupiter-hubble-auroras-2016", "https://science.nasa.gov/asset/hubble/auroras-on-jupiter/"),
    ("jupiter-north-south-auroras", "https://science.nasa.gov/asset/hubble/jupiters-northern-and-southern-auroras/"),
    ("jupiter-moon-footprints", "https://science.nasa.gov/photojournal/pj-satellite-footprints-seen-in-jupiter-aurora/"),
    ("jupiter-aurora-1996", "https://science.nasa.gov/missions/hubble/hubble-follows-rapid-changes-in-jupiters-aurora/"),
    ("jupiter-aurora-1992", "https://science.nasa.gov/missions/hubble/nasa-hubble-space-telescope-photographs-jupiter-aurora/"),
    ("jupiter-grs-over-time", "https://science.nasa.gov/missions/hubble/nasas-hubble-shows-jupiters-great-red-spot-is-smaller-than-ever-measured/"),
    # Saturn
    ("saturn-hubble-stis-aurora", "https://science.nasa.gov/photojournal/hubble-provides-clear-images-of-saturns-aurora-2/"),
    ("saturn-cassini-south-oval", "https://science.nasa.gov/photojournal/saturns-auroras-2/"),
    ("saturn-colorful-aurora", "https://science.nasa.gov/photojournal/saturns-colorful-aurora/"),
    ("saturn-glowing-southern-lights", "https://science.nasa.gov/photojournal/glowing-southern-lights/"),
    ("saturn-polar-aurora", "https://science.nasa.gov/photojournal/saturns-polar-aurora/"),
    ("saturn-farewell-aurora", "https://science.nasa.gov/photojournal/polar-lights-at-saturn-bid-cassini-farewell/"),
    # Uranus
    ("uranus-aurora-2011", "https://science.nasa.gov/asset/hubble/hubble-spots-aurorae-on-the-planet-uranus/"),
    ("uranus-aurora-2017", "https://science.nasa.gov/missions/hubble/hubble-spots-auroras-on-uranus/"),
    ("uranus-aurora-2022", "https://esahubble.org/images/heic2503b/"),
    ("uranus-aurora-2022-trio", "https://esahubble.org/images/heic2503a/"),
    # Moons
    ("ganymede-aurora-stis", "https://science.nasa.gov/asset/hubble/ganymede-aurorae-stis/"),
    ("ganymede-aurora-1998", "https://science.nasa.gov/asset/hubble/hubbles-ultraviolet-observations-of-ganymede-in-1998/"),
    ("io-aurorae", "https://science.nasa.gov/photojournal/ios-aurorae/"),
    ("io-eclipse-aurora", "https://science.nasa.gov/photojournal/io-in-eclipse/"),
    ("io-glowing-dark", "https://science.nasa.gov/photojournal/io-glowing-in-the-dark/"),
    ("europa-aurora-plumes", "https://science.nasa.gov/photojournal/water-vapor-over-europa/"),
    # Earth
    ("earth-aurora-australis", "https://science.nasa.gov/earth/earth-observatory/aurora-australis-observed-from-the-international-space-station-44348/"),
    ("earth-aurora-airglow", "https://science.nasa.gov/earth/earth-observatory/aurora-meet-airglow-147122/"),
    ("earth-purple-haze-aurora", "https://science.nasa.gov/earth/earth-observatory/purple-haze-aurora/"),
    ("earth-dazzling-aurora", "https://science.nasa.gov/earth/earth-observatory/a-dazzling-aurora-borealis-151043/"),
    ("earth-cruising-aurora", "https://science.nasa.gov/earth/earth-observatory/cruising-past-the-aurora-borealis-147984/"),
    ("earth-midwest-aurora", "https://science.nasa.gov/earth/earth-observatory/midwestern-usa-at-night-with-aurora-borealis-76201/"),
    ("earth-green-aurora-iss", "https://science.nasa.gov/earth/earth-observatory/green-aurora-seen-from-the-space-station-1920/"),
    ("earth-aurora-dancing", "https://science.nasa.gov/earth/earth-observatory/auroras-dancing-in-the-night/"),
    ("earth-goosenecks", "https://science.nasa.gov/earth/earth-observatory/taking-a-gander-at-utahs-goosenecks/"),
    ("earth-hurricane-simon", "https://science.nasa.gov/earth/earth-observatory/hurricane-simon-lurks-off-the-mexican-coast/"),
    ("earth-pedro-bank", "https://science.nasa.gov/earth/earth-observatory/a-plume-of-bright-blue-in-melissas-wake/"),
    ("earth-home-reef", "https://science.nasa.gov/earth/earth-observatory/home-reef-adds-on/"),
    ("earth-midwest-night", "https://science.nasa.gov/earth/earth-observatory/before-the-dawn-in-americas-heartland/"),
    ("earth-lightning-borneo", "https://science.nasa.gov/earth/earth-observatory/tossing-fireworks-from-cloud-to-cloud/"),
    ("earth-grand-canyon-snow", "https://science.nasa.gov/earth/earth-observatory/a-grand-snow-rimmed-canyon/"),
    ("earth-pine-creek", "https://science.nasa.gov/earth/earth-observatory/pennsylvanias-grand-canyon/"),
    ("earth-ahuachapan", "https://science.nasa.gov/earth/earth-observatory/ahuachapan-and-its-restive-neighbors/"),
    ("earth-anak-krakatau", "https://science.nasa.gov/earth/earth-observatory/anak-krakatau-rumbles-again/"),
    ("earth-iwo-jima", "https://science.nasa.gov/earth/earth-observatory/eruption-extends-iwo-jimas-beach/"),
    ("earth-arnab", "https://science.nasa.gov/earth/earth-observatory/arnab-strikes-india/"),
    ("earth-pacific-storms", "https://science.nasa.gov/earth/earth-observatory/powerful-storms-continue-to-prowl-the-pacific/"),
]


def download(url, limit=25 * 1024 * 1024):
    parts = urlsplit(url)
    safe = urlunsplit((parts.scheme, parts.netloc, quote(parts.path, safe="/%"), parts.query, parts.fragment))
    with urlopen(Request(safe, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90) as response:
        content = response.read(limit + 1)
        final = response.geturl()
    if len(content) > limit:
        raise ValueError(f"{url} is too large")
    return content, final


def bounded(url):
    parts = urlsplit(url)
    if parts.hostname == "cdn.esahubble.org":
        ident = Path(parts.path).name.rsplit(".", 1)[0]
        return f"https://cdn.esahubble.org/archives/images/large/{ident}.jpg"
    if parts.hostname == "assets.science.nasa.gov":
        path = parts.path
        if path.startswith("/content/dam/"):
            path = "/dynamicimage" + path
        url = "https://assets.science.nasa.gov" + path
        if "w=" not in url:
            url += ("&" if "?" in url else "?") + "w=2000&h=2000&fit=clip"
        return url
    return url


def page_images(html, source):
    urls = []
    for match in re.findall(r"https://assets\.science\.nasa\.gov/[^\"'\s]+", html):
        url = match.replace("&amp;", "&").split()[0]
        if re.search(r"\.(?:jpg|jpeg|png|tif|tiff|webp)(?:\?|$)", url, re.I):
            urls.append(url.split("?")[0])
    og = re.search(r'property="og:image" content="([^"]+)"', html)
    if og:
        urls.append(og.group(1).replace("&amp;", "&"))
    if "esahubble.org" in source:
        ident = source.rstrip("/").split("/")[-1]
        urls.append(f"https://cdn.esahubble.org/archives/images/large/{ident}.jpg")
    # Prefer large Earth Observatory files and skip thumbnails, logos, and related-story cards.
    ranked = []
    seen = set()
    for url in urls:
        if url in seen:
            continue
        seen.add(url)
        lower = url.lower()
        if any(token in lower for token in ("_th.", "logo", "favicon", "banner", "avatar")):
            continue
        score = 0
        if "_lrg." in lower:
            score += 5
        if "/iotd/" in lower and source.rstrip("/").split("/")[-1][:12] in lower:
            score += 3
        if "photojournal" in lower or "/hubble/" in lower or "esahubble" in lower:
            score += 2
        ranked.append((score, url))
    ranked.sort(reverse=True)
    return [url for _, url in ranked]


def save(ident, image):
    for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
        preview = image.convert("RGB")
        preview.thumbnail((size, size), Image.Resampling.LANCZOS)
        preview.save(ASSETS / (ident + suffix), "WEBP", quality=quality)


def main():
    report = []
    for ident, source in PHOTOS:
        item = {"id": ident, "source": source}
        try:
            html = download(source)[0].decode("utf-8", "replace")
            candidates = page_images(html, source)
            last_error = None
            for url in candidates[:8]:
                try:
                    blob, final = download(bounded(url))
                    picture = Image.open(BytesIO(blob))
                    picture.load()
                    if min(picture.size) < 280:
                        raise ValueError(f"too small {picture.size}")
                    save(ident, picture)
                    item.update({"image": url, "final": final, "size": list(picture.size), "bytes": len(blob)})
                    print("ok", ident, picture.size, url[:120])
                    last_error = None
                    break
                except Exception as error:
                    last_error = error
            if last_error:
                raise last_error
        except Exception as error:
            item["error"] = str(error)
            print("fail", ident, error)
        report.append(item)
    Path("tmp/finalize-aurora-earth-closeups.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("ok", sum(1 for item in report if "error" not in item), "of", len(report))


if __name__ == "__main__":
    main()
