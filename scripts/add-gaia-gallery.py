"""Download popular official Gaia science stills into the telescope gallery.

Sources are the ESA Science & Technology Gaia multimedia gallery and the
ESA Gaia Data Release 4 media pages. Hardware, launch, artist impressions,
videos, and pages without a published credit are skipped. Previews are
written as 2200 px and 420 px WebP files; full-size products stay at ESA.
"""
from __future__ import annotations

from html import unescape
from io import BytesIO
from pathlib import Path
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen
import json
import re

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "tmp" / "gaia-import"
ASSETS = ROOT / "public" / "telescopes"
PHOTOS = ROOT / "src" / "telescopes" / "additional-telescope-photos.json"
USER_AGENT = "SkyFrameObservatory/1.0 (Gaia gallery import)"
Image.MAX_IMAGE_PIXELS = 200_000_000
LIMIT = 100

GALLERY = (
    "https://sci.esa.int/web/gaia/multimedia-gallery?"
    "p_p_id=com_liferay_asset_publisher_web_portlet_AssetPublisherPortlet_INSTANCE_43774"
    "&p_p_lifecycle=0&p_p_state=normal&p_p_mode=view"
    "&_com_liferay_asset_publisher_web_portlet_AssetPublisherPortlet_INSTANCE_43774_redirect=%2Fweb%2Fgaia%2Fmultimedia-gallery"
    "&_com_liferay_asset_publisher_web_portlet_AssetPublisherPortlet_INSTANCE_43774_delta=24"
    "&p_r_p_resetCur=false"
    "&_com_liferay_asset_publisher_web_portlet_AssetPublisherPortlet_INSTANCE_43774_cur={page}"
)
DR4 = [
    "https://www.esa.int/media/about-us/directorates/science/gaia/the-milky-way-in-full-colour-from-gaia-s-data-release-4",
    "https://www.esa.int/media/about-us/directorates/science/gaia/the-milky-way-in-full-colour-from-gaia-s-data-release-4-hammer-projection",
    "https://www.esa.int/media/about-us/directorates/science/gaia/gaia-data-release-4-stars-per-pixel-of-milky-way",
    "https://www.esa.int/media/about-us/directorates/science/gaia/gaia-data-release-4-how-many-stars-per-pixel-of-milky-way",
    "https://www.esa.int/media/about-us/directorates/science/gaia/the-milky-way-galaxy-and-its-neighbours-face-on",
    "https://www.esa.int/media/about-us/directorates/science/gaia/gaia-s-new-data-release-reveals-23-dormant-black-holes",
]
SKIP = re.compile(
    r"artist|impression|illustration|engineering|flight model|launch|soyuz|fairing|clean.?room|"
    r"\bteam\b|people|poster|infographic|in numbers|annotated|spacecraft|"
    r"sunshield|payload|ccd|grating|hardware|mock-?up|dummy|vibration|\btest\b|"
    r"facility|antenna|participants|school|tracking gaia|\bvst\b|wmap|voyager|"
    r"hubble view|explained|\bgoals\b|ambitious|members of|video processing|"
    r"deployment|optical tracking|ground trace|ground-based|progress in|"
    r"will probe|typical orbits|blind spot|industrial|integration|shaker|"
    r"thermal vacuum|mirror blank|focal plane assembly|service module|"
    r"phased.array|solar array|deployment|cleanroom|kourou|liftoff|"
    r"scientist|conference|workshop|logo|brochure|"
    r"\bbam\b|\boma\b|delivery review|\btno\b|wobble due to orbiting",
    re.I,
)
KEEP = re.compile(
    r"sky|map|galaxy|cluster|nebula|cloud|star|dust|motion|density|colou?r|"
    r"magellanic|andromeda|triangulum|hertzsprung|asteroid|warp|dwarf|"
    r"globular|ophiuchi|barnard|orion|sagittarius|enceladus|snail|"
    r"radial|parallax|flux|scan|tgas|ngc|m33|occultation|galactic bar|milky way|"
    r"\blmc\b|\bsmc\b|sirius|white dwarf|microlens|einstein|bridge of stars|"
    r"stellar|gaia-enceladus|black hole|rho |orion|pleiades|hyades|"
    r"omega centauri|47 tuc|crab|veil|helix|orion|lunar transit|"
    r"rosetta|comet|census|supernova|light.?curve|data release|"
    r"o.?umuamua",
    re.I,
)
NON_SCIENCE = re.compile(
    r"\bartist(?:'s|s)?\b|\bimpression\b|\billustration\b|airbus|medialab|annotat",
    re.I,
)


def get(url: str) -> tuple[str, bytes]:
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=90) as response:
        final = response.geturl()
        host = urlparse(final).hostname or ""
        if not host.endswith(("esa.int", "sci.esa.int", "media.esa.int", "cosmos.esa.int")):
            raise RuntimeError(f"refusing redirect off ESA hosts: {final}")
        return final, response.read()


def text_of(html: str) -> str:
    return unescape(re.sub(r"<[^>]+>", " ", html))


def slug_id(url: str) -> str:
    slug = urlparse(url).path.rstrip("/").split("/")[-1]
    slug = re.sub(r"[^a-z0-9]+", "-", slug.lower()).strip("-")
    return "gaia-" + slug[:80]


def cached_html(name: str, url: str) -> tuple[str, str]:
    path = CACHE / name
    if path.exists() and path.stat().st_size > 1000:
        return url, path.read_text(encoding="utf-8")
    final, blob = get(url)
    html = blob.decode("utf-8", "replace")
    path.write_text(html, encoding="utf-8")
    return final, html


def gallery_items() -> list[tuple[str, str]]:
    items = []
    seen = set()
    for page in range(1, 27):
        _, html = cached_html(f"gallery-{page}.html", GALLERY.format(page=page))
        for href, raw in re.findall(r'href="(https://sci\.esa\.int/web/gaia/-/[^"]+)"[^>]*>(.*?)</a>', html, re.S):
            kind = re.search(r'class="sticker[^"]*">\s*(IMG|VID)\s*<', raw)
            label = re.search(r'class="text">\s*(.*?)\s*<', raw, re.S)
            title = re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", "", label.group(1) if label else raw))).strip()
            if href in seen or not kind or kind.group(1) != "IMG" or not title:
                continue
            seen.add(href)
            items.append((title, href))
    return items


def wanted(title: str) -> bool:
    return bool(KEEP.search(title)) and not SKIP.search(title)


def caption_from(html: str) -> str:
    paras = []
    for raw in re.findall(r"<p>(.*?)</p>", html, re.S):
        text = re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", "", raw))).strip()
        if len(text) > 40:
            paras.append(text)
    return paras[0] if paras else ""


def sci_record(url: str, fallback: str = "") -> dict | None:
    slug = urlparse(url).path.rstrip("/").split("/")[-1]
    final, html = cached_html(f"page-{slug}.html", url)
    title_match = re.search(r"<h2>(.*?)</h2>", html, re.S) or re.search(r'data-analytics-asset-title="([^"]+)"', html)
    title = re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", "", title_match.group(1)))).strip() if title_match else ""
    if not title or title.lower() == "navigation":
        title = fallback
    credit_match = re.search(r"Copyright:\s*([^<]+)", html)
    if not credit_match:
        print("skip no credit", url)
        return None
    credit = unescape(credit_match.group(1)).strip()
    caption = caption_from(html)
    keywords_match = re.search(r'<meta content="([^"]+)" lang="en-US" name="keywords"', html)
    keywords = unescape(keywords_match.group(1)).lower() if keywords_match else ""
    illustrated = "illustration" in keywords and "science result" not in keywords and "map" not in keywords
    infographic = "infographic" in keywords and "science result" not in keywords
    gaia_related = re.search(r"gaia|dpac", f"{title} {caption} {credit}", re.I) or "science result" in keywords
    if NON_SCIENCE.search(credit) or NON_SCIENCE.search(caption) or SKIP.search(title) or infographic or illustrated or not gaia_related:
        print("skip non-science", title)
        return None
    date_match = re.search(r"Date:\s*([^<]+)", html)
    date = None
    if date_match:
        raw = unescape(date_match.group(1)).strip()
        parsed = re.match(r"(\d{1,2}) ([A-Za-z]+) (\d{4})", raw)
        months = {name: f"{index:02d}" for index, name in enumerate(
            ["January", "February", "March", "April", "May", "June",
             "July", "August", "September", "October", "November", "December"], 1)}
        if parsed and parsed.group(2) in months:
            date = f"{parsed.group(3)}-{months[parsed.group(2)]}-{int(parsed.group(1)):02d}"
    hrefs = [urljoin(final, unescape(href)) for href in re.findall(r'href="([^"]+download=true[^"]*)"', html)]
    ranked = []
    for href in hrefs:
        lower = href.lower()
        if not re.search(r"\.(jpg|jpeg|png)(/|\?|$)", lower):
            continue
        score = 0
        if re.search(r"2000x1000|black_bg_2k|_2k[\._]|/2k", lower):
            score += 60
        if re.search(r"4000x2000|black_bg_4k|_4k[\._]", lower):
            score += 25
        if lower.endswith(".jpg") or ".jpg/" in lower or ".jpg?" in lower:
            score += 10
        if re.search(r"40k|32k|16k|8k|8000x|16000x|40000", lower):
            score -= 120
        ranked.append((score, href))
    if not ranked:
        print("skip no preview", url)
        return None
    ranked.sort(reverse=True)
    if not title or not caption:
        print("skip incomplete", url)
        return None
    licence = "CC BY-SA 3.0 IGO" if "CC BY-SA 3.0 IGO" in credit or "CC BY-SA 3.0 IGO" in html else None
    record = {
        "id": slug_id(final),
        "telescope": "gaia",
        "title": title,
        "caption": caption,
        "source": final,
        "credit": credit,
        "band": "Sky map" if re.search(r"sky|map|density|colou?r|flux", title, re.I) else "Visible light",
        "image_url": ranked[0][1],
    }
    if date:
        record["date"] = date
        record["dateLabel"] = "Published"
    if licence:
        record["licence"] = licence
    return record


def esa_record(url: str) -> dict | None:
    final, blob = get(url)
    html = blob.decode("utf-8", "replace")
    title_match = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S)
    title = re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", "", title_match.group(1)))).strip() if title_match else ""
    credit_match = re.search(r'interactive-media-modal__credits-section">\s*<p[^>]*>Credits</p>\s*<p>(.*?)</p>', html, re.S)
    if not credit_match:
        credit_match = re.search(r"ESA/Gaia/DPAC[^<]*", html)
        credit = unescape(credit_match.group(0)).strip() if credit_match else ""
    else:
        credit = re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", "", credit_match.group(1)))).strip()
    if not credit:
        print("skip no credit", url)
        return None
    files = [unescape(href) for href in re.findall(r'href="(https://media\.esa\.int/[^"]+)"', html)]
    preferred = [href for href in files if re.search(r"2000x1000|4000x2000|\.jpg", href, re.I) and "16000" not in href and "8000" not in href]
    if not preferred:
        preferred = [href for href in files if not re.search(r"8000|16000|40000|40k", href)]
    if not preferred:
        thumbs = re.findall(r'(https://media\.esa\.int/[^"\']+fit_large[^"\']+)', html)
        preferred = thumbs
    if not preferred:
        print("skip no preview", url)
        return None
    caption = caption_from(html)
    date_match = re.search(r"(\d{2}) ([A-Z]{3})\. (\d{4}) publication date", html)
    months = {"JAN": "01", "FEB": "02", "MAR": "03", "APR": "04", "MAY": "05", "JUN": "06",
              "JUL": "07", "AUG": "08", "SEP": "09", "OCT": "10", "NOV": "11", "DEC": "12"}
    record = {
        "id": slug_id(final),
        "telescope": "gaia",
        "title": title,
        "caption": caption or title,
        "source": final,
        "credit": credit,
        "band": "Sky map",
        "image_url": preferred[0].split("?")[0] + ("?dl" if "?dl" not in preferred[0] else ""),
    }
    if date_match and date_match.group(2) in months:
        record["date"] = f"{date_match.group(3)}-{months[date_match.group(2)]}-{date_match.group(1)}"
        record["dateLabel"] = "Published"
    if "CC BY-SA 3.0 IGO" in html:
        record["licence"] = "CC BY-SA 3.0 IGO"
    return record


def write_previews(photo_id: str, blob: bytes) -> None:
    image = Image.open(BytesIO(blob)).convert("RGB")
    for suffix, size, quality in ((".webp", 2200, 88), ("-thumb.webp", 420, 81)):
        copy = image.copy()
        copy.thumbnail((size, size), Image.Resampling.LANCZOS)
        copy.save(ASSETS / (photo_id + suffix), "WEBP", quality=quality)


def main() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    ASSETS.mkdir(parents=True, exist_ok=True)
    chosen = []
    seen_ids = set()
    seen_sources = set()
    for url in DR4:
        record = esa_record(url)
        if not record:
            continue
        if record["id"] in seen_ids or record["source"] in seen_sources:
            continue
        seen_ids.add(record["id"])
        seen_sources.add(record["source"])
        chosen.append(record)
        print("dr4", record["id"])
    for title, url in gallery_items():
        if len(chosen) >= LIMIT:
            break
        if not wanted(title):
            continue
        record = sci_record(url, title)
        if not record:
            continue
        if record["id"] in seen_ids or record["source"] in seen_sources:
            continue
        seen_ids.add(record["id"])
        seen_sources.add(record["source"])
        chosen.append(record)
        print("keep", len(chosen), record["id"])
    photos = json.loads(PHOTOS.read_text(encoding="utf-8"))
    photos = [photo for photo in photos if photo.get("telescope") != "gaia"]
    for record in chosen:
        image_url = record.pop("image_url")
        cache_path = CACHE / (record["id"] + ".img")
        if cache_path.exists() and cache_path.stat().st_size > 1000:
            blob = cache_path.read_bytes()
        else:
            _, blob = get(image_url)
            if len(blob) > 25_000_000:
                print("skip oversized", record["id"], len(blob))
                continue
            cache_path.write_bytes(blob)
        write_previews(record["id"], blob)
        photos.append(record)
        print("wrote", record["id"], flush=True)
    PHOTOS.write_text(json.dumps(photos, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("gaia stills", sum(photo.get("telescope") == "gaia" for photo in photos))


if __name__ == "__main__":
    main()
