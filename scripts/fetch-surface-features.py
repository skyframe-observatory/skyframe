"""Build the surface feature catalog from the IAU Gazetteer of Planetary Nomenclature.

Coordinates, sizes, and name origins come from the USGS center-point files. Wikidata sitelinks rank how well known each
feature is. Photos for the best-known features come from NASA's Photojournal in the NASA Image and Video Library, with
the credit NASA lists.

Run it by hand: python scripts/fetch-surface-features.py
"""
from concurrent.futures import ThreadPoolExecutor
import html
import io
import json
from pathlib import Path
import re
import time
import unicodedata
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET
import zipfile

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src" / "scene" / "surface-features.json"
PHOTOS = ROOT / "public" / "surface-features"
UA = {"User-Agent": "SkyFrameObservatory/1.0 (surface feature fetch script)"}
GAZETTEER = "https://asc-planetarynames-data.s3.us-west-2.amazonaws.com/{}_nomenclature_center_pts.kmz"
KML = "{http://www.opengis.net/kml/2.2}"

# Body and how many photos to keep for it.
BODIES = {
    "mercury": 40, "venus": 40, "moon": 80, "mars": 80,
    "io": 40, "europa": 15, "ganymede": 15, "callisto": 10,
    "mimas": 5, "enceladus": 12, "tethys": 8, "dione": 8, "rhea": 8, "titan": 30, "iapetus": 10,
    "miranda": 4, "ariel": 4, "umbriel": 4, "titania": 4, "oberon": 4,
    "triton": 10, "pluto": 15, "charon": 6,
}
BODY_WORDS = {"moon": ("moon", "lunar")}

# Photos whose titles use an older or informal name, or no name at all.
PINNED = {
    ("venus", "Ishtar Terra"): "PIA00093",
    ("moon", "Copernicus"): "PIA01541",
    ("moon", "Aristarchus"): "PIA00090",
    ("moon", "Reiner Gamma"): "PIA13244",
    ("mars", "Jezero"): "PIA23239",
    ("mars", "Gale"): "PIA15101",
    ("mars", "Aeolis Mons"): "PIA16099",
    ("mars", "Gusev"): "PIA04274",
    ("mars", "Pavonis Mons"): "PIA05243",
    ("mars", "Ascraeus Mons"): "PIA07149",
    ("mars", "Noctis Labyrinthus"): "PIA03213",
    ("io", "Tvashtar Paterae"): "PIA09248",
    ("europa", "Conamara Chaos"): "PIA26446",
    ("tethys", "Ithaca Chasma"): "PIA07662",
    ("rhea", "Inktomi"): "PIA18300",
    ("iapetus", "Engelier"): "PIA12596",
    ("iapetus", "Cassini Regio"): "PIA08273",
    ("titan", "Sotra Patera"): "PIA13696",
    ("miranda", "Inverness Corona"): "PIA00038",
    ("triton", "Uhlanga Regio"): "PIA00059",
    ("mars", "Arsia Mons"): "PIA03948",
    ("io", "Prometheus"): "PIA02565",
    ("io", "Culann Patera"): "PIA02535",
    ("io", "Pele"): "PIA01112",
    ("pluto", "Tenzing Montes"): "PIA19947",
    ("pluto", "Hillary Montes"): "PIA19842",
    ("pluto", "Belton Regio"): "PIA20477",
    ("charon", "Kubrick Mons"): "PIA19713",
    ("charon", "Mandjet Chasma"): "PIA21128",
}
# Photos for landing sites that have none in the mission catalogs.
SITE_PHOTOS = {
    "site-surveyor-5": "PIA02978",
    "site-surveyor-6": "PIA12978",
    "site-surveyor-7": "PIA02977",
    "site-mars-Spirit": "PIA05040",
    "site-mars-Zhurong": "PIA24914",
    "site-mars-Schiaparelli": "PIA21132",
    "site-mars-Mars Polar Lander": "PIA02312",
}
# Features that reuse a photo from the planet galleries.
GALLERY = {
    ("mercury", "Caloris Planitia"), ("mercury", "Pantheon Fossae"), ("mercury", "Debussy"),
    ("venus", "Maat Mons"), ("venus", "Sapas Mons"), ("venus", "Devana Chasma"),
    ("moon", "Tycho"), ("moon", "Hertzsprung"), ("moon", "Vavilov"),
    ("mars", "Olympus Mons"), ("mars", "Valles Marineris"), ("mars", "Victoria"),
    ("mars", "Dao Vallis"), ("mars", "Candor Mensa"), ("mars", "Coprates Chasma"),
    ("pluto", "Sputnik Planitia"), ("pluto", "Tartarus Dorsa"), ("pluto", "Wright Mons"),
    ("pluto", "Al-Idrisi Montes"), ("pluto", "Lowell Regio"),
}
# Feature names that also match unrelated photos.
AMBIGUOUS = {"Apollo", "Artemis", "Cassini", "Galileo", "Huygens", "Voyager", "Viking", "Surveyor", "Luna", "Juno",
             "Faraday", "Mercator", "Posidonius", "Bode"}
# Photos that show a whole world instead of the feature.
SKIP_PHOTOS = {"PIA23209", "PIA00004"}
SKIP_TITLES = re.compile(r"artist|concept|illustration|anaglyph|stereo|3-d|3d|chart|graph|diagram|spectrum|spectra|"
                         r"temperature|mineral|elevation|topograph|thermal|infrared|animation|movie|video|map of|"
                         r"annotated|labeled|labelled|comparison|simulation|model|quadrangle|cproto|flyover|"
                         r"landing site|footprint|names|nims|projection|constellation|region of interest|plot", re.I)


def fetch(url, tries=4):
    for attempt in range(tries):
        try:
            with urlopen(Request(url, headers=UA), timeout=60) as response:
                return response.read()
        except Exception:
            if attempt == tries - 1:
                raise
            time.sleep(2 + attempt * 3)


def clean(text):
    return re.sub(r"\s+", " ", html.unescape(text or "")).strip()


def features(body):
    archive = zipfile.ZipFile(io.BytesIO(fetch(GAZETTEER.format(body.upper()))))
    kml = next(name for name in archive.namelist() if name.endswith(".kml"))
    seen = set()
    for place in ET.fromstring(archive.read(kml)).iter(KML + "Placemark"):
        data = {item.get("name"): item.text or "" for item in place.iter(KML + "SimpleData")}
        if data.get("type") == "Satellite Feature" or data.get("approval") != "Adopted by IAU":
            continue
        data["name"] = clean(place.find(KML + "name").text)
        data["id"] = int(data["link"].rsplit("/", 1)[1])
        if data["id"] in seen:
            continue
        seen.add(data["id"])
        yield data


def popularity():
    query = "SELECT ?gid ?links WHERE { ?item wdt:P2824 ?gid; wikibase:sitelinks ?links. }"
    url = "https://query.wikidata.org/sparql?" + urlencode({"query": query, "format": "json"})
    found = {}
    for row in json.loads(fetch(url))["results"]["bindings"]:
        gid = row["gid"]["value"]
        if gid.isdigit():
            found[int(gid)] = max(found.get(int(gid), 0), int(row["links"]["value"]))
    return found


def fold(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    return " " + re.sub(r"[^a-z0-9]+", " ", text).strip() + " "


def search(**params):
    try:
        query = urlencode({"media_type": "image", "page_size": 40, **params})
        return json.loads(fetch("https://images-api.nasa.gov/search?" + query, 2))["collection"]["items"]
    except Exception:
        return []


def candidate(item):
    data = item["data"][0]
    links = {link["href"].rsplit("~", 1)[-1].split(".")[0]: link["href"] for link in item.get("links", []) if "~" in link["href"]}
    href = links.get("medium") or links.get("small") or links.get("orig")
    if not href or not href.lower().endswith((".jpg", ".jpeg", ".png")):
        return None
    credit = clean(data.get("secondary_creator") or data.get("photographer") or "NASA")
    return data["nasa_id"], clean(data.get("title")), credit, href


def matches(body, wanted, items):
    words = BODY_WORDS.get(body, (body,))
    found = []
    for item in items:
        data = item["data"][0]
        if data["nasa_id"] in SKIP_PHOTOS:
            continue
        title = clean(data.get("title"))
        folded = fold(title)
        if not data["nasa_id"].startswith("PIA") or wanted not in folded or SKIP_TITLES.search(title):
            continue
        after = folded.split(wanted, 1)[1].split(" ")[0]
        # Skip lettered satellite craters such as "Gassendi A".
        if len(after) == 1 and after.isalpha():
            continue
        keywords = fold(" ".join(data.get("keywords") or []))
        context = keywords if keywords.strip() else fold(data.get("description", "")[:600] + " " + title)
        if not any(f" {word} " in context for word in words):
            continue
        score = 3 if folded == wanted else 1 if folded.startswith(wanted) else 0
        # Mars Odyssey images are mostly narrow strips.
        if " odyssey " in keywords:
            score -= 4
        score -= len(folded) / 200
        found.append((score, item))
    found.sort(key=lambda pair: -pair[0])
    return [c for c in (candidate(item) for _, item in found) if c]


def nasa_photos(body, name):
    pinned = PINNED.get((body, name))
    if pinned:
        return [c for c in map(candidate, search(nasa_id=pinned)) if c]
    if name in AMBIGUOUS or (body, name) in GALLERY:
        return []
    return matches(body, fold(name), search(q=name))


def photo_path(key):
    return PHOTOS / (str(key).replace(" ", "-") + ".webp")


def trim(picture):
    """Remove empty black margins around a photo."""
    box = picture.convert("L").point(lambda value: 255 if value > 6 else 0).getbbox()
    if not box:
        return picture
    pad = max(box[2] - box[0], box[3] - box[1]) // 25
    left, top = max(0, box[0] - pad), max(0, box[1] - pad)
    right, bottom = min(picture.width, box[2] + pad), min(picture.height, box[3] + pad)
    if (right - left) * (bottom - top) > picture.width * picture.height * 0.85:
        return picture
    return picture.crop((left, top, right, bottom))


def save_photo(key, href, strict=False):
    try:
        picture = Image.open(io.BytesIO(fetch(href.replace(" ", "%20"), 2))).convert("RGB")
        trimmed = trim(picture)
        short, long = sorted(picture.size)
        if short < 200 or long > short * 3:
            return False
        if strict:
            short, long = sorted(trimmed.size)
            if short < 200 or long > short * 2.4:
                return False
        if min(trimmed.size) >= 200:
            picture = trimmed
        picture.thumbnail((800, 800))
        picture.save(photo_path(key), "WEBP", quality=76)
        return True
    except Exception as error:
        print("skip", key, error)
        return False


def keep_photo(key, found, previous, strict=False):
    old = previous.get(str(key))
    if old and old[0] == found[0] and photo_path(key).exists():
        return key, list(found[:3])
    return (key, list(found[:3])) if save_photo(key, found[3], strict) else None


def photo_for(body, row, previous):
    strict = body == "mars" and (body, row["name"]) not in PINNED
    for found in nasa_photos(body, row["name"])[:4]:
        result = keep_photo(row["id"], found, previous, strict)
        if result:
            return result
    return None


def main():
    PHOTOS.mkdir(parents=True, exist_ok=True)
    previous = json.loads(CATALOG.read_text(encoding="utf-8"))["photos"] if CATALOG.exists() else {}
    links = popularity()
    types, type_index = [], {}
    catalog, photos, used = {}, {}, set()
    with ThreadPoolExecutor(8) as pool:
        for body, limit in BODIES.items():
            rows = list(features(body))
            ranked = sorted(rows, key=lambda row: (-links.get(row["id"], 0), -float(row.get("diameter") or 0)))
            pinned = [row for row in ranked if (body, row["name"]) in PINNED]
            queue = pinned + [row for row in ranked if (body, row["name"]) not in PINNED
                              and row["type"] not in ("Astronaut-named features", "Statio")]
            kept, start = 0, 0
            while kept < limit and start < min(len(queue), limit * 5):
                batch = queue[start:start + 16]
                start += 16
                for result in pool.map(lambda row: photo_for(body, row, previous), batch):
                    if result and kept < limit and result[1][0] not in used:
                        photos[result[0]] = result[1]
                        used.add(result[1][0])
                        kept += 1
            packed = []
            for row in ranked:
                kind = row["type"].split(",")[0]
                if kind not in type_index:
                    type_index[kind] = len(types)
                    types.append(kind)
                size = float(row.get("diameter") or 0)
                packed.append([
                    row["id"], row["name"], type_index[kind],
                    round(float(row["center_lat"]), 2), round(float(row["center_lon"]), 2),
                    round(size, 1) if size < 100 else round(size),
                    clean(row.get("origin")), int((row.get("approvaldt") or "0")[:4] or 0),
                    links.get(row["id"], 0),
                ])
            catalog[body] = packed
            print(body, len(packed), "features,", kept, "photos", flush=True)
    for key, nasa_id in SITE_PHOTOS.items():
        found = next((c for c in map(candidate, search(nasa_id=nasa_id)) if c), None)
        result = found and keep_photo(key, found, previous)
        if result:
            photos[key] = result[1]
    kept_paths = {photo_path(key) for key in photos}
    for path in PHOTOS.glob("*.webp"):
        if path not in kept_paths:
            path.unlink()
    CATALOG.write_text(json.dumps({"types": types, "bodies": catalog, "photos": photos}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main()
