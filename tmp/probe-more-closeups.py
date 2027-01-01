import json
import sys
from io import BytesIO
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from html.parser import HTMLParser
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")

PAGES = [
    ("earth-night-russia", "https://science.nasa.gov/earth/earth-observatory/night-colors-over-russia-83894/"),
    ("earth-northwest-aurora", "https://science.nasa.gov/earth/earth-observatory/a-northwest-night-awash-in-light-154757/"),
    ("earth-colorful-aurora", "https://science.nasa.gov/earth/earth-observatory/a-colorful-aurora-paints-the-night-sky-153463/"),
    ("earth-southern-horizon", "https://science.nasa.gov/earth/earth-observatory/lights-on-and-over-the-southern-horizon-90507/"),
    ("earth-australian-bight", "https://science.nasa.gov/earth/earth-observatory/southern-lights-near-the-great-australian-bight-91062/"),
    ("earth-reunion-lava", "https://science.nasa.gov/earth/earth-observatory/reunion-island-lava-reaches-the-sea/"),
    ("earth-mayon", "https://science.nasa.gov/earth/earth-observatory/eruption-at-mayon/"),
    ("earth-kilauea", "https://science.nasa.gov/earth/earth-observatory/restless-kilauea-launches-lava-and-ash/"),
    ("earth-pasterze", "https://science.nasa.gov/earth/earth-observatory/pasterze-hangs-on-as-austrias-largest-glacier/"),
    ("earth-tyndall", "https://science.nasa.gov/earth/earth-observatory/tyndalls-trail-of-bergs/"),
    ("earth-chiricahua", "https://science.nasa.gov/earth/earth-observatory/the-land-of-the-standing-up-rocks/"),
    ("saturn-dynamic-auroras", "https://science.nasa.gov/asset/hubble/saturns-dynamic-auroras/"),
    ("jupiter-hubble-grs", "https://science.nasa.gov/missions/hubble/nasas-hubble-shows-jupiters-great-red-spot-is-smaller-than-ever-measured/"),
]

OUT = Path("tmp/more-closeup-probe")
OUT.mkdir(parents=True, exist_ok=True)


class MetaParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.og_image = ""
        self.og_title = ""
        self.images = []

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == "meta" and data.get("property") == "og:image":
            self.og_image = data.get("content", "")
        if tag == "meta" and data.get("property") == "og:title":
            self.og_title = data.get("content", "")
        if tag == "img":
            src = data.get("src") or data.get("data-src") or ""
            if src:
                self.images.append(src)


def fetch(url):
    parts = urlsplit(url)
    safe = urlunsplit((parts.scheme, parts.netloc, quote(parts.path, safe="/%"), parts.query, parts.fragment))
    with urlopen(Request(safe, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90) as response:
        return response.read(), response.geturl()


def bounded(url):
    if "dynamicimage" in url and "w=" not in url:
        join = "&" if "?" in url else "?"
        return url + join + "w=2000&h=2000&fit=clip"
    if url.endswith(".jpg") and "_lrg" not in url and "assets.science.nasa.gov" in url:
        return url
    return url


results = []
for ident, page in PAGES:
    try:
        html, final = fetch(page)
        parser = MetaParser()
        parser.feed(html.decode("utf-8", "replace"))
        candidates = []
        for src in [parser.og_image, *parser.images]:
            if not src:
                continue
            if src.startswith("//"):
                src = "https:" + src
            if src.startswith("/"):
                src = "https://science.nasa.gov" + src
            if any(token in src.lower() for token in ("logo", "icon", "sprite", "svg")):
                continue
            if src not in candidates:
                candidates.append(src)
        chosen = None
        size = None
        for src in candidates:
            try:
                data, _ = fetch(bounded(src if "_lrg" in src or "dynamicimage" in src else src.replace(".jpg", "_lrg.jpg") if src.endswith(".jpg") else src))
            except Exception:
                try:
                    data, _ = fetch(bounded(src))
                except Exception:
                    continue
            try:
                picture = Image.open(BytesIO(data))
                picture.load()
            except Exception:
                continue
            if min(picture.size) < 400:
                continue
            chosen = src
            size = picture.size
            preview = picture.convert("RGB")
            preview.thumbnail((900, 900), Image.Resampling.LANCZOS)
            preview.save(OUT / f"{ident}.jpg", quality=75)
            break
        results.append({
            "id": ident,
            "page": page,
            "title": parser.og_title,
            "og_image": parser.og_image,
            "chosen": chosen,
            "size": size,
            "candidates": candidates[:8],
        })
        print(ident, size, chosen)
    except Exception as error:
        results.append({"id": ident, "page": page, "error": str(error)})
        print(ident, "ERROR", error)

Path("tmp/more-closeup-probe.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
