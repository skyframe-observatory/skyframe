import json
import re
import sys
from io import BytesIO
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")

PAGES = {
    "earth-night-russia": "https://science.nasa.gov/earth/earth-observatory/night-colors-over-russia-83894/",
    "earth-northwest-aurora": "https://science.nasa.gov/earth/earth-observatory/a-northwest-night-awash-in-light-154757/",
    "earth-colorful-aurora": "https://science.nasa.gov/earth/earth-observatory/a-colorful-aurora-paints-the-night-sky-153463/",
    "earth-southern-horizon": "https://science.nasa.gov/earth/earth-observatory/lights-on-and-over-the-southern-horizon-90507/",
    "earth-australian-bight": "https://science.nasa.gov/earth/earth-observatory/southern-lights-near-the-great-australian-bight-91062/",
    "earth-reunion-lava": "https://science.nasa.gov/earth/earth-observatory/reunion-island-lava-reaches-the-sea/",
    "earth-mayon": "https://science.nasa.gov/earth/earth-observatory/eruption-at-mayon/",
    "earth-kilauea": "https://science.nasa.gov/earth/earth-observatory/restless-kilauea-launches-lava-and-ash/",
    "earth-pasterze": "https://science.nasa.gov/earth/earth-observatory/pasterze-hangs-on-as-austrias-largest-glacier/",
    "earth-tyndall": "https://science.nasa.gov/earth/earth-observatory/tyndalls-trail-of-bergs/",
    "earth-chiricahua": "https://science.nasa.gov/earth/earth-observatory/the-land-of-the-standing-up-rocks/",
    "saturn-dynamic-auroras": "https://science.nasa.gov/asset/hubble/saturns-dynamic-auroras/",
}

ASSETS = Path("public/planet-gallery")
INSPECT = Path("tmp/more-closeup-final")
INSPECT.mkdir(parents=True, exist_ok=True)


def fetch(url):
    parts = urlsplit(url)
    safe = urlunsplit((parts.scheme, parts.netloc, quote(parts.path, safe="/%"), parts.query, parts.fragment))
    with urlopen(Request(safe, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90) as response:
        return response.read()


def bounded(url):
    if "w=" in url:
        return re.sub(r"w=\d+", "w=2000", re.sub(r"h=\d+", "h=2000", url))
    join = "&" if "?" in url else "?"
    return url + join + "w=2000&h=2000&fit=clip"


def candidates(html, og):
    urls = []
    for match in re.findall(r"https://assets\.science\.nasa\.gov/[^\"'\s]+", html):
        url = match.replace("&amp;", "&")
        if url not in urls:
            urls.append(url)
    preferred = []
    for url in urls:
        lower = url.lower()
        if any(token in lower for token in ("_lrg.", "lrg.jpg", "iss0", "aurora", "reunion", "mayon", "kilauea", "pasterze", "tyndall", "chiricahua", "stsci")):
            if "_th." not in lower:
                preferred.append(url)
    if og:
        preferred.append(og.replace("_th.jpg", "_lrg.jpg").replace("_th.", "_lrg."))
        preferred.append(og)
    return preferred


meta = {}
for ident, page in PAGES.items():
    html = fetch(page).decode("utf-8", "replace")
    og = ""
    title = ""
    desc = ""
    og_match = re.search(r'property="og:image" content="([^"]+)"', html)
    title_match = re.search(r'property="og:title" content="([^"]+)"', html)
    desc_match = re.search(r'property="og:description" content="([^"]+)"', html)
    if og_match:
        og = og_match.group(1)
    if title_match:
        title = title_match.group(1)
    if desc_match:
        desc = desc_match.group(1)
    chosen = None
    picture = None
    for url in candidates(html, og):
        try:
            data = fetch(bounded(url))
            image = Image.open(BytesIO(data))
            image.load()
        except Exception:
            continue
        if min(image.size) < 700:
            continue
        chosen = url
        picture = image
        break
    if picture is None:
        print(ident, "FAILED")
        continue
    print(ident, picture.size, chosen[:160])
    for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
        preview = picture.convert("RGB")
        preview.thumbnail((size, size), Image.Resampling.LANCZOS)
        preview.save(ASSETS / (ident + suffix), "WEBP", quality=quality)
    inspect = picture.convert("RGB")
    inspect.thumbnail((1000, 1000), Image.Resampling.LANCZOS)
    inspect.save(INSPECT / f"{ident}.jpg", quality=75)
    credits = re.findall(r"(?:Credit|Credits|Image Credit)[:\s]+([^<]{8,180})", html, flags=re.I)
    astronaut = re.findall(r"Astronaut photograph ([A-Z0-9\-]+) was acquired on ([A-Za-z]+ \d+, \d{4})", html)
    meta[ident] = {
        "page": page,
        "title": title,
        "description": desc,
        "image": chosen,
        "size": picture.size,
        "credits": credits[:6],
        "astronaut": astronaut[:2],
        "lrg": [url for url in candidates(html, og) if "_lrg" in url.lower() or "iss" in url.lower()][:12],
    }

Path("tmp/more-closeup-final.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
