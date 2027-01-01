"""Download bounded official previews for aurora, Earth, moon, and weather close-ups."""
from html import unescape
from io import BytesIO
import json
from pathlib import Path
import re
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public/planet-gallery"
PROBE = ROOT / "tmp/aurora-earth-probe.json"
Image.MAX_IMAGE_PIXELS = 200_000_000

SOURCES = [
    # Jupiter auroras
    "https://science.nasa.gov/asset/hubble/auroras-on-jupiter/",
    "https://science.nasa.gov/asset/hubble/jupiters-northern-and-southern-auroras/",
    "https://science.nasa.gov/photojournal/pj-satellite-footprints-seen-in-jupiter-aurora/",
    "https://science.nasa.gov/missions/hubble/hubble-follows-rapid-changes-in-jupiters-aurora/",
    "https://science.nasa.gov/missions/hubble/nasa-hubble-space-telescope-photographs-jupiter-aurora/",
    "https://science.nasa.gov/asset/hubble/jupiter-wfc3-uvis/",
    # Saturn auroras
    "https://science.nasa.gov/photojournal/hubble-provides-clear-images-of-saturns-aurora-2/",
    "https://science.nasa.gov/photojournal/saturns-auroras-2/",
    "https://science.nasa.gov/photojournal/saturns-colorful-aurora/",
    "https://science.nasa.gov/photojournal/glowing-southern-lights/",
    "https://science.nasa.gov/photojournal/saturns-polar-aurora/",
    "https://science.nasa.gov/photojournal/polar-lights-at-saturn-bid-cassini-farewell/",
    # Uranus auroras
    "https://science.nasa.gov/missions/hubble/hubble-spots-aurorae-on-the-planet-uranus/",
    "https://science.nasa.gov/asset/hubble/hubble-spots-aurorae-on-the-planet-uranus/",
    "https://science.nasa.gov/missions/hubble/hubble-spots-auroras-on-uranus/",
    "https://science.nasa.gov/asset/hubble/uranus-aurorae-image-trio-october-2022/",
    "https://esahubble.org/images/heic2503a/",
    "https://esahubble.org/images/heic2503b/",
    # Moon auroras
    "https://science.nasa.gov/asset/hubble/ganymede-aurorae-stis/",
    "https://science.nasa.gov/asset/hubble/hubbles-ultraviolet-observations-of-ganymede-in-1998/",
    "https://science.nasa.gov/photojournal/ios-aurorae/",
    "https://science.nasa.gov/photojournal/io-in-eclipse/",
    "https://science.nasa.gov/photojournal/io-glowing-in-the-dark/",
    "https://science.nasa.gov/photojournal/water-vapor-over-europa/",
    "https://science.nasa.gov/asset/hubble/water-vapor-plumes-over-europa/",
    # Weather notes
    "https://science.nasa.gov/missions/hubble/nasas-hubble-shows-jupiters-great-red-spot-is-smaller-than-ever-measured/",
    "https://science.nasa.gov/image-detail/14-135-jupiter2/",
    "https://science.nasa.gov/asset/hubble/jupiters-great-red-spot-2/",
    "https://science.nasa.gov/photojournal/in-full-view-saturns-streaming-hexagon/",
    "https://science.nasa.gov/photojournal/neptune-great-dark-spot-and-scooter/",
    "https://science.nasa.gov/photojournal/hubble-finds-new-dark-spot-on-neptune/",
    # Earth auroras and close-ups
    "https://science.nasa.gov/earth/earth-observatory/aurora-australis-observed-from-the-international-space-station-44348/",
    "https://science.nasa.gov/earth/earth-observatory/aurora-meet-airglow-147122/",
    "https://science.nasa.gov/earth/earth-observatory/purple-haze-aurora/",
    "https://science.nasa.gov/earth/earth-observatory/a-dazzling-aurora-borealis-151043/",
    "https://science.nasa.gov/earth/earth-observatory/cruising-past-the-aurora-borealis-147984/",
    "https://science.nasa.gov/earth/earth-observatory/midwestern-usa-at-night-with-aurora-borealis-76201/",
    "https://science.nasa.gov/earth/earth-observatory/green-aurora-seen-from-the-space-station-1920/",
    "https://science.nasa.gov/earth/earth-observatory/auroras-dancing-in-the-night/",
    "https://science.nasa.gov/earth/earth-observatory/taking-a-gander-at-utahs-goosenecks/",
    "https://science.nasa.gov/earth/earth-observatory/hurricane-simon-lurks-off-the-mexican-coast/",
    "https://science.nasa.gov/earth/earth-observatory/a-plume-of-bright-blue-in-melissas-wake/",
    "https://science.nasa.gov/earth/earth-observatory/home-reef-adds-on/",
    "https://science.nasa.gov/earth/earth-observatory/before-the-dawn-in-americas-heartland/",
    "https://science.nasa.gov/earth/earth-observatory/tossing-fireworks-from-cloud-to-cloud/",
    "https://science.nasa.gov/earth/earth-observatory/a-grand-snow-rimmed-canyon/",
    "https://science.nasa.gov/earth/earth-observatory/pennsylvanias-grand-canyon/",
    "https://science.nasa.gov/earth/earth-observatory/ahuachapan-and-its-restive-neighbors/",
    "https://science.nasa.gov/earth/earth-observatory/anak-krakatau-rumbles-again/",
    "https://science.nasa.gov/earth/earth-observatory/eruption-extends-iwo-jimas-beach/",
    "https://science.nasa.gov/earth/earth-observatory/arnab-strikes-india/",
    "https://science.nasa.gov/earth/earth-observatory/powerful-storms-continue-to-prowl-the-pacific/",
]


def download(url, limit=25 * 1024 * 1024):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90) as response:
        content = response.read(limit + 1)
        final = response.geturl()
    if len(content) > limit:
        raise ValueError(f"{url} is too large")
    return content, final


def clean(value):
    return re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", " ", value or ""))).strip()


def page_meta(html):
    meta = {}
    for match in re.finditer(r'<meta[^>]+>', html, re.I):
        tag = match.group(0)
        prop = re.search(r'(?:property|name)="([^"]+)"', tag, re.I)
        content = re.search(r'content="([^"]*)"', tag, re.I)
        if prop and content:
            meta[prop.group(1)] = unescape(content.group(1))
    return meta


def bounded(url):
    parts = urlsplit(url)
    if parts.hostname == "cdn.esahubble.org":
        name = Path(parts.path).name
        ident = name.rsplit(".", 1)[0]
        return f"https://cdn.esahubble.org/archives/images/large/{ident}.jpg"
    if parts.hostname in {"assets.science.nasa.gov", "science.nasa.gov"}:
        if "w=" not in url:
            url += ("&" if "?" in url else "?") + "w=2000&h=2000&fit=clip"
        return url
    return url


def extract_credit(html):
    patterns = [
        r'<div class="hds-credits[^"]*">\s*<span>Credits:\s*</span>\s*<span>(.*?)</span>',
        r"Credits?:\s*</[^>]+>\s*<[^>]+>(.*?)</",
        r"Image Credit[:\s]+([^<\n]+)",
        r"Credit:\s*</[^>]+>\s*<p[^>]*>(.*?)</p>",
    ]
    for pattern in patterns:
        match = re.search(pattern, html, re.S | re.I)
        if match:
            credit = clean(match.group(1))
            if credit:
                return credit
    return ""


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    results = []
    for source in SOURCES:
        item = {"source": source}
        try:
            html = download(source)[0].decode("utf-8", "replace")
            meta = page_meta(html)
            image = meta.get("og:image") or meta.get("twitter:image") or ""
            if not image:
                match = re.search(r'https://(?:assets\.science\.nasa\.gov|cdn\.esahubble\.org)/[^"\']+\.(?:jpg|jpeg|png|tif|tiff|webp)', html, re.I)
                image = match.group(0) if match else ""
            item.update({
                "title": clean(meta.get("og:title", "")),
                "description": clean(meta.get("og:description", "")),
                "credit": extract_credit(html),
                "image": image,
            })
            if not image:
                raise ValueError("no image")
            blob, final = download(bounded(image))
            picture = Image.open(BytesIO(blob))
            picture.load()
            item["size"] = list(picture.size)
            item["bytes"] = len(blob)
            item["final"] = final
            slug = re.sub(r"[^a-z0-9]+", "-", source.rstrip("/").split("/")[-1].lower()).strip("-")
            item["slug"] = slug
            if min(picture.size) < 280:
                item["error"] = f"too small {picture.size}"
            else:
                for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
                    preview = picture.convert("RGB")
                    preview.thumbnail((size, size), Image.Resampling.LANCZOS)
                    preview.save(ASSETS / ("probe-" + slug + suffix), "WEBP", quality=quality)
            print("ok", slug, item.get("size"), item.get("credit", "")[:80])
        except Exception as error:
            item["error"] = str(error)
            print("fail", source, error)
        results.append(item)
    PROBE.write_text(json.dumps(results, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("wrote", PROBE, "ok", sum(1 for item in results if "error" not in item), "of", len(results))


if __name__ == "__main__":
    main()
