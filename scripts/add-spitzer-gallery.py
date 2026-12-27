"""Add Spitzer release images that have page astrometrics, credits, and archive matches.

The importer reads the official Caltech gallery, builds TAN alignment from the
published field of view and north orientation, matches a public IRSA SHA or SEIP
product, writes the gallery previews, and records the Horizons position.
"""
from __future__ import annotations

import argparse
import csv
import html as html_lib
import io
import json
import re
from datetime import datetime, timedelta, timezone
from io import BytesIO
from math import atan2, cos, degrees, hypot, isfinite, radians, sin
from pathlib import Path
from urllib.parse import urlencode, urljoin
from urllib.request import Request, urlopen

from PIL import Image

Image.MAX_IMAGE_PIXELS = 200_000_000

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src" / "telescopes" / "telescope-observations.json"
ASSETS = ROOT / "public" / "telescopes"
CACHE = ROOT / "tmp" / "spitzer-import"
GALLERY = "https://www.spitzer.caltech.edu/images"
HOST = "https://www.spitzer.caltech.edu"
SIA = "https://irsa.ipac.caltech.edu/SIA"
TAP = "https://irsa.ipac.caltech.edu/TAP/sync"
HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"
SKIP = re.compile(
    r"annotat|artist|illustration|diagram|chart|comparison|labeled|compass|"
    r"collage|poster|rendering|lightcurve|light curve|interior|visible-infrared|"
    r"four-famous|spectrum|spectra",
    re.I,
)
MONTHS = {
    "january": 1, "february": 2, "march": 3, "april": 4, "may": 5, "june": 6,
    "july": 7, "august": 8, "september": 9, "october": 10, "november": 11, "december": 12,
}


class ReviewRequired(ValueError):
    pass


def download(url, limit=80 * 1024 ** 2, headers=None):
    request_headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    if headers:
        request_headers.update(headers)
    with urlopen(Request(url, headers=request_headers), timeout=180) as response:
        blob = response.read(limit + 1)
        final = response.geturl()
    if len(blob) > limit:
        raise ReviewRequired("Source exceeded the download size limit")
    if "spitzer.caltech.edu" not in final and "irsa.ipac.caltech.edu" not in final and "jpl.nasa.gov" not in final:
        raise ReviewRequired("Download left the official hosts")
    return blob


def page_text(html):
    text = re.sub(r"<script[\s\S]*?</script>", " ", html, flags=re.I)
    text = re.sub(r"<style[\s\S]*?</style>", " ", text, flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = (text.replace("&deg;", "°").replace("&quot;", '"').replace("&bull;", " ")
            .replace("&nbsp;", " ").replace("&#39;", "'").replace("&amp;", "&"))
    return re.sub(r"\s+", " ", text).strip()


def parse_ra(text):
    match = re.search(
        r"RA\s*=\s*(\d+)\s*h\s*(\d+)\s*m\s*([\d.]+)\s*s",
        text, re.I,
    )
    if not match:
        return None
    hours, minutes, seconds = (float(match[1]), float(match[2]), float(match[3]))
    return (hours + minutes / 60 + seconds / 3600) * 15


def parse_dec(text):
    match = re.search(
        r"Dec\s*=\s*([+-]?)(\d+)\s*°\s*(\d+)\s*'\s*([\d.]+)\s*\"",
        text, re.I,
    )
    if not match:
        match = re.search(
            r"Dec\s*=\s*([+-]?)(\d+)\s*°\s*(\d+)\s*'\s*([\d.]+)",
            text, re.I,
        )
    if not match:
        return None
    sign = -1 if match[1] == "-" else 1
    return sign * (float(match[2]) + float(match[3]) / 60 + float(match[4]) / 3600)


def parse_page(url, html):
    text = page_text(html)
    title_match = re.search(r"<title>([^<]+)", html, re.I)
    title = html_lib.unescape((title_match[1] if title_match else url.rsplit("/", 1)[-1]).split("|")[0].strip())
    heading = re.search(r"<h1[^>]*>([\s\S]*?)</h1>", html, re.I)
    if heading:
        title = html_lib.unescape(re.sub(r"<[^>]+>", "", heading[1]).strip() or title)
    credit = re.search(r"Credit:\s*(.+?)\s+Observation\b", text)
    if not credit:
        credit = re.search(r"Credit:\s*(.+?)\s+(?:About the Object|Astrometrics|Downloads)\b", text)
    fov = re.search(r"Field of View\s*([\d.]+)\s*x\s*([\d.]+)\s*(arcminutes|arcseconds|degrees)", text, re.I)
    orientation = re.search(r"North is\s*([\d.]+)\s*°\s*(left|right) of vertical", text, re.I)
    ra, dec = parse_ra(text), parse_dec(text)
    observed = re.search(
        r"Observation\s+([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?,\s+(\d{4})",
        text,
    )
    distance = re.search(r"Distance\s+([\d,]+(?:\.\d+)?)\s+(million\s+)?Light Years", text, re.I)
    description = ""
    for paragraph in re.findall(r"<p[^>]*>([\s\S]*?)</p>", html, re.I):
        plain = re.sub(r"<[^>]+>", " ", paragraph)
        plain = re.sub(r"\s+", " ", plain).strip()
        if len(plain) > 80 and not plain.lower().startswith(("credit:", "observation")):
            description = html_lib.unescape(plain)
            break
    if not description:
        desc = re.search(r'<meta[^>]+name="description"[^>]+content="([^"]+)"', html, re.I)
        description = desc[1].strip() if desc else title
    wavelengths = re.findall(r"([\d.]+)\s*µm\s+Spitzer\s+(\w+)", text)
    downloads = []
    for href in re.findall(r'href="([^"]+)"', html):
        full = urljoin(url, href)
        if "spitzer.caltech.edu" in full and re.search(r"/(jpg_original|huger|huge|largest|larger|large)/.+\.jpe?g", full, re.I):
            downloads.append(full)
    return {
        "url": url,
        "title": title,
        "credit": credit[1].strip() if credit else "",
        "ra": ra,
        "dec": dec,
        "fov": fov_arcminutes(fov) if fov else None,
        "orientation": (float(orientation[1]), orientation[2].lower()) if orientation else None,
        "observed": observed,
        "distance": distance,
        "description": description,
        "wavelengths": wavelengths,
        "downloads": downloads,
        "text": text,
    }


def fov_arcminutes(match):
    width, height, unit = float(match[1]), float(match[2]), match[3].lower()
    if unit == "degrees":
        return width * 60, height * 60
    if unit == "arcseconds":
        return width / 60, height / 60
    return width, height


def release_id(url):
    slug = url.rstrip("/").rsplit("/", 1)[-1]
    match = re.match(r"(ssc\d{4}-\d+[a-z]?\d*)", slug, re.I)
    return match[1].lower() if match else slug.lower()


def capture_date(page):
    match = re.search(
        r"(?:taken|observed|captured).{0,80}?"
        r"(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|"
        r"Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
        r"\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})",
        page.get("text") or "",
        re.I,
    )
    if not match:
        return None
    months = {
        "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
        "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
    }
    month = months.get(match[1].lower()[:3])
    if not month:
        return None
    return datetime(int(match[3]), month, int(match[2]), tzinfo=timezone.utc)


def dates_agree(start, end, taken):
    if not taken:
        return True
    slack = timedelta(days=3)
    return start - slack <= taken <= end + slack


def observed_date(page):
    match = page["observed"]
    if not match:
        return None
    month = MONTHS.get(match[1].lower())
    if not month:
        return None
    return datetime(int(match[3]), month, int(match[2]), tzinfo=timezone.utc)


def distance_ly(page):
    match = page["distance"]
    if not match:
        return None
    value = float(match[1].replace(",", ""))
    if match[2]:
        value *= 1_000_000
    return int(round(value)) if value > 0 else None


def cached_html(url, name):
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / name
    if path.exists():
        return path.read_text(encoding="utf-8")
    html = download(url, limit=4 * 1024 ** 2).decode("utf-8", "replace")
    path.write_text(html, encoding="utf-8")
    return html


def gallery_urls():
    urls = []
    for page in range(1, 40):
        url = GALLERY if page == 1 else f"{GALLERY}?page={page}"
        html = cached_html(url, f"gallery-{page}.html")
        found = []
        for href in re.findall(r'href="(/image/ssc[^"]+)"', html):
            full = HOST + href
            if full not in found:
                found.append(full)
        new = [item for item in found if item not in urls]
        if not new:
            break
        urls.extend(new)
    return urls


def choose_download(urls):
    order = ("jpg_original", "huger", "huge", "largest", "larger", "large")
    ranked = []
    for url in urls:
        rank = next((index for index, key in enumerate(order) if f"/{key}/" in url), 99)
        ranked.append((rank, url))
    ranked.sort()
    return [url for _, url in ranked]


def load_image(page):
    last_error = None
    for url in choose_download(page["downloads"]):
        try:
            blob = download(url)
            image = Image.open(BytesIO(blob))
            image.load()
            if image.width * image.height > 24_000_000:
                last_error = "oversized"
                continue
            return image.convert("RGB"), url
        except Exception as error:  # noqa: BLE001
            last_error = error
    raise ReviewRequired(f"No usable official preview ({last_error})")


def build_wcs(image, page):
    if not page["fov"] or not page["orientation"] or page["ra"] is None or page["dec"] is None:
        raise ReviewRequired("Release page is missing sky alignment")
    width, height = image.size
    fov_x, fov_y = page["fov"]
    if abs((width / height) / (fov_x / fov_y) - 1) > 0.15:
        raise ReviewRequired("Image shape and published field of view did not agree")
    sx = (fov_x / 60) / width
    sy = (fov_y / 60) / height
    angle = page["orientation"][0] * (1 if page["orientation"][1] == "right" else -1)
    theta = radians(angle)
    # Clockwise north angle from vertical, east to the left when north is up.
    cd = [
        -sx * cos(theta),
        sx * sin(theta),
        sy * sin(theta),
        sy * cos(theta),
    ]
    wcs = dict(
        dimension=[float(width), float(height)],
        pixel=[width / 2, height / 2],
        sky=[page["ra"], page["dec"]],
        cd=cd,
    )
    north = degrees(atan2(-cd[1] / (cd[0] * cd[3] - cd[1] * cd[2]), cd[0] / (cd[0] * cd[3] - cd[1] * cd[2])))
    if abs((north - angle + 180) % 360 - 180) > 1:
        raise ReviewRequired("Constructed orientation disagrees with the release page")
    return wcs


def parse_poly(text):
    nums = [float(value) for value in re.findall(r"[-+]?\d+(?:\.\d+)?(?:[Ee][-+]?\d+)?", text or "")]
    return list(zip(nums[0::2], nums[1::2]))


def inside_polygon(ra, dec, poly):
    if len(poly) < 3:
        return False
    xs = [((point[0] - ra + 180) % 360 - 180) * cos(radians(dec)) for point in poly]
    ys = [point[1] - dec for point in poly]
    odd = False
    j = len(xs) - 1
    for i in range(len(xs)):
        yi, yj = ys[i], ys[j]
        if (yi > 0) != (yj > 0):
            xint = (xs[j] - xs[i]) * (0 - yi) / ((yj - yi) or 1e-18) + xs[i]
            if 0 < xint:
                odd = not odd
        j = i
    return odd


def mjd_to_utc(mjd):
    return datetime(1858, 11, 17, tzinfo=timezone.utc) + timedelta(days=float(mjd))


def sha_rows(ra, dec, radius):
    url = SIA + "?" + urlencode({
        "COLLECTION": "spitzer_sha",
        "POS": f"CIRCLE {ra:.6f} {dec:.6f} {radius:.4f}",
        "RESPONSEFORMAT": "CSV",
        "MAXREC": "500",
        "dataproduct_subtype": "science",
    })
    text = download(url, limit=8 * 1024 ** 2).decode("utf-8", "replace")
    return list(csv.DictReader(io.StringIO(text)))


def seip_rows(ra, dec, radius=0.35):
    query = (
        "SELECT TOP 80 fname, ra, dec, instrument_name, band_name, file_type, s_fov "
        "FROM spitzer.seip_science WHERE file_type='science' "
        "AND fname LIKE '%mosaic.fits' AND fname NOT LIKE '%median%' AND fname NOT LIKE '%short%' "
        f"AND 1=CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', {ra:.6f}, {dec:.6f}, {radius:.4f}))"
    )
    text = download(TAP + "?" + urlencode({"QUERY": query, "LANG": "ADQL", "FORMAT": "csv"}), limit=2 * 1024 ** 2)
    return list(csv.DictReader(io.StringIO(text.decode("utf-8", "replace"))))


def all_seip_mosaics():
    cache = CACHE / "seip-mosaics.json"
    if cache.exists():
        return json.loads(cache.read_text(encoding="utf-8"))
    query = (
        "SELECT fname, ra, dec, instrument_name, band_name, file_type, s_fov "
        "FROM spitzer.seip_science WHERE file_type='science' "
        "AND fname LIKE '%mosaic.fits' AND fname NOT LIKE '%median%' AND fname NOT LIKE '%short%'"
    )
    text = download(TAP + "?" + urlencode({"QUERY": query, "LANG": "ADQL", "FORMAT": "csv"}), limit=16 * 1024 ** 2)
    rows = list(csv.DictReader(io.StringIO(text.decode("utf-8", "replace"))))
    cache.write_text(json.dumps(rows), encoding="utf-8")
    return rows


def fits_times(fname):
    url = "https://irsa.ipac.caltech.edu/data/SPITZER/Enhanced/SEIP/" + fname.lstrip("/")
    blob = download(url, limit=2 * 1024 ** 2, headers={"Range": "bytes=0-1048575"})
    text = blob.decode("latin1", "replace")
    start = re.search(r"MJDSTART\s*=\s*([0-9.]+)", text)
    end = re.search(r"MJDEND\s*=\s*([0-9.]+)", text)
    mean = re.search(r"MJDMEAN\s*=\s*([0-9.]+)", text)
    if not (start or mean):
        raise ReviewRequired("SEIP mosaic header has no observation time")
    begin = mjd_to_utc(start[1] if start else mean[1])
    stop = mjd_to_utc(end[1]) if end else begin
    anchor = mjd_to_utc(mean[1]) if mean else begin
    return begin, stop, anchor, url


def object_tokens(page):
    text = (page.get("title") or "") + " " + (page.get("text") or "")
    tokens = set(re.findall(r"[A-Za-z]*\d+[A-Za-z0-9]*|[A-Z][a-z]{3,}", text))
    return {token.lower() for token in tokens if len(token) > 2}


def sha_covering(page, used_ids):
    ra, dec = page["ra"], page["dec"]
    fov = page["fov"] or (10, 10)
    radius = max(0.12, hypot(fov[0], fov[1]) / 120)
    cache_key = f"{ra:.4f}_{dec:.4f}_{radius:.3f}_science500"
    CACHE.mkdir(parents=True, exist_ok=True)
    sha_cache = CACHE / f"sha-{cache_key}.json"
    if sha_cache.exists():
        rows = json.loads(sha_cache.read_text(encoding="utf-8"))
    else:
        rows = sha_rows(ra, dec, radius)
        sha_cache.write_text(json.dumps(rows), encoding="utf-8")
    tokens = object_tokens(page)
    covering = []
    for row in rows:
        if row.get("dataproduct_subtype") != "science" or row.get("dataproduct_type") not in {"image", ""}:
            continue
        if not row.get("t_min") or float(row["t_min"]) < 50000:
            continue
        filename = (row.get("access_url") or "").rsplit("/", 1)[-1]
        if not filename or filename in used_ids:
            continue
        poly = parse_poly(row.get("s_region"))
        if not poly or not inside_polygon(ra, dec, poly):
            continue
        target = (row.get("target_name") or "").lower()
        name_hit = 0 if any(token in target for token in tokens) else 1
        offset = hypot(((float(row["s_ra"]) - ra + 180) % 360 - 180) * cos(radians(dec)), float(row["s_dec"]) - dec)
        covering.append((name_hit, offset, row, filename))
    taken = capture_date(page)
    if taken:
        covering = [
            item for item in covering
            if dates_agree(mjd_to_utc(item[2]["t_min"]), mjd_to_utc(item[2].get("t_max") or item[2]["t_min"]), taken)
        ]
        if not covering:
            nearby = []
            half = max((page["fov"] or (10, 10))) / 60
            for row in rows:
                if row.get("dataproduct_subtype") != "science" or not row.get("t_min") or float(row["t_min"]) < 50000:
                    continue
                filename = (row.get("access_url") or "").rsplit("/", 1)[-1]
                if not filename or filename in used_ids:
                    continue
                start = mjd_to_utc(row["t_min"])
                end = mjd_to_utc(row["t_max"]) if row.get("t_max") else start
                if not dates_agree(start, end, taken):
                    continue
                offset = hypot(((float(row["s_ra"]) - ra + 180) % 360 - 180) * cos(radians(dec)), float(row["s_dec"]) - dec)
                if offset > max(0.2, half):
                    continue
                nearby.append((1, offset, row, filename))
            covering = nearby
    covering.sort(key=lambda item: (item[0], item[1], item[2].get("t_min") or "", item[3]))
    return covering


def sha_exposures(page, used_ids):
    try:
        covering = sha_covering(page, used_ids)
    except Exception:
        return []
    exposures = []
    for _, _, item, name in covering[:12]:
        exposure = {
            "id": name,
            "start": mjd_to_utc(item["t_min"]).isoformat(timespec="milliseconds").replace("+00:00", "Z"),
            "instrument": item.get("instrument_name") or "IRAC",
        }
        if item.get("t_max"):
            exposure["end"] = mjd_to_utc(item["t_max"]).isoformat(timespec="milliseconds").replace("+00:00", "Z")
        if item.get("t_exptime"):
            exposure["duration"] = float(item["t_exptime"])
        if item.get("energy_bandpassname"):
            exposure["filter"] = item["energy_bandpassname"]
        exposures.append(exposure)
    return exposures


def archive_match(page, used_ids):
    ra, dec = page["ra"], page["dec"]
    fov = page["fov"] or (10, 10)
    radius = max(0.12, hypot(fov[0], fov[1]) / 120)
    cache_key = f"{ra:.4f}_{dec:.4f}_{radius:.3f}_science500"
    CACHE.mkdir(parents=True, exist_ok=True)

    seip_radius = max(0.35, hypot(fov[0], fov[1]) / 60)
    try:
        mosaics = all_seip_mosaics()
    except Exception:
        seip_cache = CACHE / f"seip-{ra:.4f}_{dec:.4f}.json"
        if seip_cache.exists():
            mosaics = json.loads(seip_cache.read_text(encoding="utf-8"))
        else:
            mosaics = seip_rows(ra, dec, seip_radius)
            seip_cache.write_text(json.dumps(mosaics), encoding="utf-8")
    ranked = []
    half_fov = max(fov) / 120
    for row in mosaics:
        fname = row.get("fname") or ""
        name = fname.rsplit("/", 1)[-1]
        if not name or name in used_ids or "mosaic.fits" not in name or "median" in name or "short" in name:
            continue
        offset = hypot(((float(row["ra"]) - ra + 180) % 360 - 180) * cos(radians(dec)), float(row["dec"]) - dec)
        if offset > max(seip_radius, half_fov * 1.5):
            continue
        rank = 0 if name.endswith(".IRAC.1.mosaic.fits") else 1 if "IRAC.1" in name else 2
        ranked.append((rank, offset, row, name))
    taken = capture_date(page)
    if ranked:
        ranked.sort(key=lambda item: (item[0], item[1], item[3]))
        chosen = None
        for item in ranked:
            start, end, anchor, _ = fits_times(item[2]["fname"])
            if dates_agree(start, end, taken):
                chosen = (item, start, end)
                break
        if chosen:
            item, start, end = chosen
            row = item[2]
            name = item[3]
        else:
            ranked = []
    if ranked:
        exposures = sha_exposures(page, set())
        if not exposures:
            exposures = [{
                "id": name,
                "start": start.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                "instrument": row.get("instrument_name") or "IRAC",
                "filter": row.get("band_name") or "",
            }]
        return {
            "id": name,
            "start": start,
            "end": end,
            "anchor": start,
            "program": name.split(".")[0],
            "instrument": row.get("instrument_name") or "IRAC",
            "filter": row.get("band_name") or "",
            "exposures": exposures,
            "product": name,
        }

    covering = sha_covering(page, used_ids)
    if not covering:
        raise ReviewRequired("No public Spitzer archive image covers the release center")
    covering.sort(key=lambda item: (item[0], item[1], item[2].get("t_min") or "", item[3]))
    row = covering[0][2]
    filename = covering[0][3]
    start = mjd_to_utc(row["t_min"])
    end = mjd_to_utc(row["t_max"]) if row.get("t_max") else start
    exposures = []
    for _, _, item, name in covering[:12]:
        exposure = {
            "id": name,
            "start": mjd_to_utc(item["t_min"]).isoformat(timespec="milliseconds").replace("+00:00", "Z"),
            "instrument": item.get("instrument_name") or "IRAC",
        }
        if item.get("t_max"):
            exposure["end"] = mjd_to_utc(item["t_max"]).isoformat(timespec="milliseconds").replace("+00:00", "Z")
        if item.get("t_exptime"):
            exposure["duration"] = float(item["t_exptime"])
        if item.get("energy_bandpassname"):
            exposure["filter"] = item["energy_bandpassname"]
        exposures.append(exposure)
    return {
        "id": filename,
        "start": start,
        "end": end,
        "program": row.get("proposal_id") or row.get("obs_id") or filename,
        "instrument": row.get("instrument_name") or "IRAC",
        "filter": row.get("energy_bandpassname") or "",
        "exposures": exposures,
        "product": filename,
    }


def telescope_vector(time):
    jd = time.timestamp() / 86400 + 2440587.5
    params = dict(
        format="json", COMMAND="'-79'", CENTER="'500@399'", TLIST=f"'{jd:.10f}'",
        TLIST_TYPE="'JD'", EPHEM_TYPE="'VECTORS'", OBJ_DATA="'NO'", VEC_TABLE="'2'",
        REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'", TIME_TYPE="'UT'", OUT_UNITS="'KM-S'",
        CSV_FORMAT="'YES'", VEC_CORR="'NONE'",
    )
    result = json.loads(download(HORIZONS + "?" + urlencode(params), limit=2 * 1024 ** 2)).get("result", "")
    header, marker, table = result.partition("$$SOE")
    if not marker or "$$EOE" not in table:
        raise ReviewRequired("JPL Horizons does not have the expected Spitzer position")
    row = next(csv.reader(table.partition("$$EOE")[0].strip().splitlines()))
    position = [round(float(value), 7) for value in row[2:5]]
    distance = hypot(*position)
    if len(position) != 3 or not all(map(isfinite, position)) or not 1_000_000 < distance < 450_000_000:
        raise ReviewRequired("JPL Spitzer position did not pass distance checks")
    return position


def short_description(text, name):
    value = " ".join((text or name).split())
    if len(value) > 180:
        value = value[:177].rsplit(" ", 1)[0] + "…"
    return value


def format_window(start, end):
    if start.date() == end.date():
        return start.strftime("%Y-%m-%d %H:%M:%S") + " to " + end.strftime("%H:%M:%S") + " UTC"
    return start.strftime("%Y-%m-%d %H:%M:%S") + " to " + end.strftime("%Y-%m-%d %H:%M:%S") + " UTC"


def duplicate(candidate, current):
    for row in current:
        if row["id"] == candidate["id"] or row.get("source", "").rstrip("/") == candidate["source"].rstrip("/"):
            return True
        if (row.get("reference") or {}).get("id") == candidate["reference"]["id"]:
            return True
    return False


def write_previews(image, slug):
    assets = {}
    for suffix, size, quality in ((".webp", 2200, 88), ("-thumb.webp", 420, 81)):
        output = BytesIO()
        copy = image.copy()
        copy.thumbnail((size, size), Image.Resampling.LANCZOS)
        copy.save(output, "WEBP", quality=quality)
        assets[ASSETS / (slug + suffix)] = output.getvalue()
    return assets


def prepare(url, current, used_ids):
    slug = release_id(url)
    if any(row["id"] == slug for row in current):
        return None
    if SKIP.search(url) or SKIP.search(slug):
        raise ReviewRequired("Release is artwork, a chart, or an annotated image")
    html = cached_html(url, slug + ".html")
    page = parse_page(url, html)
    if SKIP.search(page["title"]):
        raise ReviewRequired("Release is artwork, a chart, or an annotated image")
    if re.search(r"visible light", page["title"], re.I) and not re.search(r"infrared", page["title"], re.I):
        raise ReviewRequired("Release is a visible-light companion image")
    if not page["wavelengths"] and not re.search(r"Spitzer\s+(IRAC|MIPS|IRS)", page["text"], re.I):
        raise ReviewRequired("Release page has no Spitzer infrared mapping")
    if not page["credit"]:
        raise ReviewRequired("Credit is missing")
    if not page["fov"] or not page["orientation"] or page["ra"] is None or page["dec"] is None:
        raise ReviewRequired("Release page is missing sky alignment")
    image, _ = load_image(page)
    wcs = build_wcs(image, page)
    archive = archive_match(page, used_ids)
    start, end = archive["start"], archive["end"]
    anchor = start
    filters = ", ".join(f"{wave} µm" for wave, _ in page["wavelengths"]) or archive["filter"] or "Infrared"
    instruments = []
    for _, instrument in page["wavelengths"]:
        if instrument not in instruments:
            instruments.append(instrument)
    row = dict(
        id=slug,
        telescope="spitzer",
        name=html_lib.unescape(page["title"]),
        program=str(archive["program"]),
        description=short_description(html_lib.unescape(page["description"]), page["title"]),
        source=url,
        window=format_window(start, end),
        instrument=" / ".join(instruments) or archive["instrument"],
        filters=filters,
        credit=html_lib.unescape(page["credit"].replace("\xa0", " ")),
        wcs=wcs,
        productVersion=archive["product"],
        exposures=archive["exposures"],
        reference=dict(
            id=archive["id"],
            start=anchor.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
        ),
    )
    if end != start:
        row["reference"]["end"] = end.isoformat(timespec="milliseconds").replace("+00:00", "Z")
    published = observed_date(page)
    if published:
        row["published"] = published.date().isoformat()
    distance = distance_ly(page)
    if distance:
        row["distanceLy"] = distance
    try:
        row["reference"]["position"] = telescope_vector(anchor)
    except ReviewRequired:
        pass
    if duplicate(row, current):
        raise ReviewRequired("Duplicate catalog entry")
    return row, write_previews(image, slug)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--slug", action="append", dest="slugs")
    args = parser.parse_args()
    current = json.loads(CATALOG.read_text(encoding="utf-8"))
    used_ids = {(row.get("reference") or {}).get("id") for row in current}
    urls = gallery_urls()
    if args.slugs:
        urls = [url for url in urls if any(slug in url for slug in args.slugs)]
    added = []
    held = []
    for url in urls:
        if args.limit and len(added) >= args.limit:
            break
        slug = release_id(url)
        try:
            prepared = prepare(url, current, used_ids)
            if not prepared:
                continue
            row, assets = prepared
            for path, blob in assets.items():
                path.write_bytes(blob)
            current.append(row)
            used_ids.add(row["reference"]["id"])
            added.append(slug)
            print("added", slug, row["name"], flush=True)
            temporary = CATALOG.with_suffix(".tmp")
            temporary.write_text(json.dumps(current, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            temporary.replace(CATALOG)
        except ReviewRequired as error:
            held.append(f"{slug}: {error}")
            print("held", slug, error, flush=True)
        except Exception as error:  # noqa: BLE001
            held.append(f"{slug}: {error}")
            print("error", slug, error, flush=True)
    report = CACHE / "report.txt"
    CACHE.mkdir(parents=True, exist_ok=True)
    report.write_text("added\n" + "\n".join(added) + "\n\nheld\n" + "\n".join(held) + "\n", encoding="utf-8")
    print(f"added {len(added)}; held {len(held)}")


if __name__ == "__main__":
    main()
