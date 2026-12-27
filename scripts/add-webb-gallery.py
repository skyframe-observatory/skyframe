"""Add curated ESA/Webb Top 100 releases that carry verified sky alignment."""
from __future__ import annotations

import argparse
import csv
from collections import Counter
from datetime import datetime, timedelta, timezone
from io import BytesIO
from math import atan2, cos, degrees, hypot, isfinite, radians, sin
from pathlib import Path
import json
import re
from urllib.parse import urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

from PIL import Image

Image.MAX_IMAGE_PIXELS = 200_000_000

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src" / "telescopes" / "telescope-observations.json"
ASSETS = ROOT / "public" / "telescopes"
NUMBER = r"[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][-+]?\d+)?"
SKIP_TITLE = re.compile(
    r"\b(?:annotated|compass|artist|illustration|context|comparison|animation|video|spectrum|spectra|north[- ]up)\b",
    re.I,
)

# Iconic Top 100 releases that are not already in the catalog.
CANDIDATES = [
    "weic2619a",  # IC 348
    "potm2510a",
    "potm2503a",
    "potm2208a",
    "potm2209a",
    "weic2218a",
    "weic2216b",
    "weic2624a",
    "weic2621a",
    "weic2620a",
    "weic2617a",
    "weic2616a",
    "weic2615a",
    "weic2612a",
    "weic2611a",
    "weic2608a",
    "weic2602a",
    "weic2601a",
    "weic2520a",
    "weic2519a",
    "weic2517b",
    "weic2514a",
    "weic2506a",
    "weic2503a",
    "weic2429a",
    "weic2428a",
    "weic2427a",
    "weic2426a",
    "weic2424a",
    "weic2423a",
    "weic2422a",
    "weic2420a",
    "weic2419a",
    "weic2418a",
    "weic2417a",
    "weic2413a",
    "weic2411a",
    "weic2409a",
    "weic2408a",
    "weic2407a",
    "weic2403a",
    "weic2402a",
    "weic2401a",
    "weic2331a",
    "weic2330a",
    "weic2329a",
    "weic2328a",
    "weic2327a",
    "weic2326a",
    "weic2325a",
]

# Wide mosaics overwhelm anonymous cone searches; pin the published JWST program.
KNOWN_PROGRAMS = {}

INSTRUMENTS = {"NIRCAM": "NIRCam", "MIRI": "MIRI", "NIRISS": "NIRISS"}


class ReviewRequired(ValueError):
    pass


from html.parser import HTMLParser


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.links = []
        self.meta = {}
        self.text = []
        self.feed(source)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag == "meta" and attrs.get("content"):
            key = attrs.get("property") or attrs.get("name")
            if key:
                self.meta[key] = attrs["content"]

    def handle_data(self, data):
        if data.strip():
            self.text.append(data.strip())


def download(url, data=None, content_type=None, limit=120 * 1024 ** 2):
    headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    if content_type:
        headers["Content-Type"] = content_type
    with urlopen(Request(url, data=data, headers=headers), timeout=180) as response:
        blob = response.read(limit + 1)
    if len(blob) > limit:
        raise ReviewRequired("Source exceeded the download size limit")
    return blob


def xmp_tags(blob, xmp=None):
    if not xmp:
        match = re.search(rb"<x:xmpmeta\b.*?</x:xmpmeta>", blob, re.S)
        xmp = match[0] if match else None
    if not xmp:
        return {}
    tags = {}
    for node in ElementTree.fromstring(xmp).iter():
        tags.update((key.split("}")[-1], value) for key, value in node.attrib.items())
        values = [item.text.strip() for item in node.iter() if not len(item) and item.text and item.text.strip()]
        if values:
            tags[node.tag.split("}")[-1]] = " ".join(values)
    return tags


def image_metadata(image, tags):
    def numbers(field):
        return [float(x) for x in re.findall(NUMBER, tags.get("Spatial." + field, ""))]

    dimension, pixel, sky, cd = (numbers(key) for key in ("ReferenceDimension", "ReferencePixel", "ReferenceValue", "CDMatrix"))
    frame = tags.get("Spatial.CoordinateFrame", "").upper()
    equinox = tags.get("Spatial.Equinox", "").upper().removeprefix("J")
    if (tags.get("Spatial.CoordsystemProjection", "").upper() != "TAN" or
            frame not in {"ICRS", "FK5", "J2000"} or equinox not in {"", "2000", "2000.0"} or
            not all(len(pair) == 2 for pair in (dimension, pixel, sky))):
        raise ReviewRequired("No verified J2000/ICRS sky alignment")
    if not cd:
        scale = numbers("Scale")
        rotation = numbers("Rotation")
        if len(scale) != 2 or len(rotation) != 1:
            raise ReviewRequired("Sky pixel scale or orientation is missing")
        sx, sy = scale
        angle = radians(-rotation[0])
        cd = [sx * cos(angle), sy * sin(angle), -sx * sin(angle), sy * cos(angle)]
    if (len(cd) != 4 or not all(map(isfinite, dimension + pixel + sky + cd))
            or min(dimension) <= 0 or not (0 <= sky[0] < 360 and abs(sky[1]) <= 90)
            or abs(cd[0] * cd[3] - cd[1] * cd[2]) < 1e-15
            or abs((image.width / image.height) / (dimension[0] / dimension[1]) - 1) > .015):
        raise ReviewRequired("Image dimensions and sky alignment did not agree")
    if abs(image.width / dimension[0] - 1) > .002 or abs(image.height / dimension[1] - 1) > .002:
        sx = image.width / dimension[0]
        sy = image.height / dimension[1]
        pixel = [pixel[0] * sx, pixel[1] * sy]
        cd = [cd[0] / sx, cd[1] / sy, cd[2] / sx, cd[3] / sy]
        dimension = [float(image.width), float(image.height)]
    return dict(dimension=dimension, pixel=pixel, sky=sky, cd=cd)


def angular_offset(ra, dec, center):
    return hypot(((ra - center[0] + 180) % 360 - 180) * cos(radians(center[1])), dec - center[1])


def inside_footprint(ra, dec, wcs):
    w, h = wcs["dimension"]
    x0, y0 = wcs["pixel"]
    a, b, c, d = wcs["cd"]
    ra0, dec0 = map(radians, wcs["sky"])
    ra, dec = radians(ra), radians(dec)
    cos_delta = cos(ra - ra0)
    dot = sin(dec) * sin(dec0) + cos(dec) * cos(dec0) * cos_delta
    if dot <= 0:
        return False
    east = degrees(cos(dec) * sin(ra - ra0) / dot)
    north = degrees((sin(dec) * cos(dec0) - cos(dec) * sin(dec0) * cos_delta) / dot)
    det = a * d - b * c
    x = x0 + (d * east - b * north) / det
    y = y0 + (a * north - c * east) / det
    return .5 <= x <= w + .5 and .5 <= y <= h + .5


def table_value(text, label):
    match = re.search(rf"{re.escape(label)}:\s*(.+?)(?:\s+(?:Name|Type|Distance|Constellation|Category|Position|Field of view|Orientation|Id|Release date|Coordinates)|$)", text, re.I)
    return match.group(1).strip() if match else None


def check_against_release_page(text, wcs):
    fov = re.search(r"Field of view:\s*([\d.]+)\s*x\s*([\d.]+)\s*arcminutes", text, re.I)
    orientation = re.search(r"Orientation:\s*North is\s*([\d.]+)\s*°\s*(left|right) of vertical", text, re.I)
    if not fov and not orientation:
        return
    a, b, c, d = wcs["cd"]
    det = a * d - b * c
    if fov:
        width, height = wcs["dimension"]
        scale = (abs(det) ** .5) * 60
        if width * scale * height * scale > 1.15 * float(fov[1]) * float(fov[2]):
            raise ReviewRequired("Embedded pixel scale gives a larger field than the release page lists")
    if orientation:
        north = degrees(atan2(-b / det, a / det))
        page = float(orientation[1]) * (1 if orientation[2].lower() == "right" else -1)
        if abs((north - page + 180) % 360 - 180) > 5:
            raise ReviewRequired("Embedded orientation disagrees with the release page")


def parse_release_date(text):
    match = re.search(r"Release date:\s*(\d{1,2} [A-Za-z]+ \d{4})", text)
    if not match:
        raise ReviewRequired("Release date missing")
    return datetime.strptime(match.group(1), "%d %B %Y").replace(tzinfo=timezone.utc)


def parse_distance_ly(text):
    match = re.search(r"Distance:\s*([\d,.]+)\s*(million|billion)?\s*light years", text, re.I)
    if not match:
        return None
    value = float(match.group(1).replace(",", ""))
    unit = (match.group(2) or "").lower()
    if unit == "million":
        value *= 1_000_000
    elif unit == "billion":
        value *= 1_000_000_000
    return int(round(value))


def clean_name(title, object_name):
    instrument = None
    match = re.search(r"\((NIRCam|MIRI|NIRISS)(?:\s+and\s+(?:NIRCam|MIRI|NIRISS))?\s+image\)", title, re.I)
    if match:
        instrument = match.group(1)
    name = re.sub(r"\s*\([^)]*\)\s*", " ", title)
    name = re.sub(r"\s+", " ", name).split(":")[0].strip(" -")
    name = re.sub(
        r"^(?:Webb (?:sees|view of|takes a stunning,? star-filled portrait of|inspects the heart of)|"
        r"Star-forming region|The)\s+",
        "",
        name,
        flags=re.I,
    ).strip()
    name = re.sub(r"\s*[—-]\s*(?:Webb|ESA/Webb).*$", "", name, flags=re.I).strip()
    if instrument and instrument.lower() not in name.lower():
        name = f"{name} ({instrument})"
    if re.search(r"\b(Nebula|Galaxy|Cluster|Field|Pillars|Spider|Tarantula|Andromeda|Carina|Messier|Westerlund)\b", name, re.I):
        return name[:90] or title
    if object_name:
        primary = re.split(r"\s*,\s*", object_name)[0]
        primary = re.sub(r"\s+", " ", primary).strip(" .")
        if primary and len(primary) < 80 and not re.fullmatch(r"(?:NGC|IC|Gum|ESO)[\s-]?\d+[A-Z]?", primary, re.I):
            return primary
    return name[:90] or title


def short_description(meta_description, name):
    text = " ".join((meta_description or name).split())
    if len(text) > 160:
        text = text[:157].rsplit(" ", 1)[0] + "…"
    return text


def https_url(url):
    parts = urlsplit(url)
    if parts.scheme == "http":
        return "https://" + url[len("http://"):]
    return url


def load_release(slug, since=None):
    url = f"https://esawebb.org/images/{slug}/"
    raw = download(url).decode("utf-8", "replace")
    page = Page(raw)
    text = " ".join(page.text)
    published = parse_release_date(text)
    if since is not None and published < since:
        raise ReviewRequired("Release predates the review window")
    title = (page.meta.get("og:title") or slug).strip()
    if SKIP_TITLE.search(title) or SKIP_TITLE.search(slug.replace("-", " ")):
        raise ReviewRequired("Context image or other release material needs manual review")
    candidates = []
    for link in page.links:
        full = https_url(urljoin(url, link))
        if not full.lower().endswith((".jpg", ".jpeg")):
            continue
        if any(token in full for token in ("/large/", "/publicationjpg/", "/screen/")):
            candidates.append(full)
    og = page.meta.get("og:image")
    if og:
        candidates.append(https_url(urljoin(url, og)))
    unique = list(dict.fromkeys(candidates))
    if any("/publicationjpg/" in link for link in unique):
        unique = [link for link in unique if "/large/" not in link]
    order = {"/publicationjpg/": 0, "/large/": 1, "/screen/": 2}
    candidates = sorted(unique, key=lambda link: next((rank for token, rank in order.items() if token in link), 9))
    last_error = ReviewRequired("No downloadable JPEG with credit and verified sky alignment")
    for image_url in candidates:
        try:
            blob = download(image_url)
            with Image.open(BytesIO(blob)) as image:
                xmp = image.info.get("xmp") or image.info.get("XML:com.adobe.xmp")
                tags = xmp_tags(blob, xmp)
                if not tags.get("Credit"):
                    continue
                wcs = image_metadata(image, tags)
                check_against_release_page(text, wcs)
                preview = image.convert("RGB")
                preview.thumbnail((2200, 2200), Image.Resampling.LANCZOS)
                return dict(
                    url=url,
                    title=title,
                    object_name=table_value(text, "Name") or table_value(text, "Object Name"),
                    description=page.meta.get("og:description") or title,
                    released=published,
                    distance_ly=parse_distance_ly(text),
                    tags=tags,
                    wcs=wcs,
                    image=preview,
                )
        except (ReviewRequired, OSError, ValueError, ElementTree.ParseError, Image.DecompressionBombError) as error:
            last_error = error if isinstance(error, ReviewRequired) else ReviewRequired(f"{type(error).__name__}: {error}")
            continue
    raise last_error


def instrument_names(tags):
    raw = tags.get("Instrument", "").upper()
    return {name for name in INSTRUMENTS if name in raw}


def mast_invoke(payload, limit=24 * 1024 ** 2):
    body = urlencode({"request": json.dumps(payload)}).encode()
    data = json.loads(download(
        "https://mast.stsci.edu/api/v0/invoke",
        body,
        "application/x-www-form-urlencoded",
        limit=limit,
    ))
    if data.get("status") not in {None, "COMPLETE"} and not data.get("data"):
        raise ReviewRequired("MAST search failed")
    return data.get("data") or []


def mast_cone(ra, dec, radius_deg):
    return mast_invoke(dict(
        service="Mast.Caom.Cone",
        format="json",
        pagesize=2000,
        params=dict(ra=ra, dec=dec, radius=radius_deg),
    ), limit=24 * 1024 ** 2)


def mast_program(program):
    return mast_invoke(dict(
        service="Mast.Caom.Filtered",
        format="json",
        pagesize=2000,
        params=dict(
            columns="*",
            filters=[
                {"paramName": "proposal_id", "values": [program]},
                {"paramName": "obs_collection", "values": ["JWST"]},
            ],
        ),
    ))


def archive_rows_for(slug, wcs, tags):
    allowed = instrument_names(tags)
    if slug in KNOWN_PROGRAMS:
        source_rows = mast_program(KNOWN_PROGRAMS[slug])
    else:
        width, height = wcs["dimension"]
        a, b, c, d = wcs["cd"]
        span = hypot(width * a, width * b) + hypot(height * c, height * d)
        radius = max(0.04, min(0.45, span * 1.2))
        source_rows = mast_cone(*wcs["sky"], radius)
    rows = []
    for row in source_rows:
        try:
            if row.get("obs_collection") != "JWST" or row.get("dataproduct_type") != "image":
                continue
            mode = (row.get("instrument_name") or "").upper()
            name, _, channel = mode.partition("/")
            if channel != "IMAGE" or name not in INSTRUMENTS or (allowed and name not in allowed):
                continue
            band = row.get("filters") or ""
            if not band or band == "detection":
                continue
            ra, dec = float(row["s_ra"]), float(row["s_dec"])
            time = datetime(1858, 11, 17, tzinfo=timezone.utc) + timedelta(days=float(row["t_min"]))
            end = datetime(1858, 11, 17, tzinfo=timezone.utc) + timedelta(days=float(row["t_max"])) if row.get("t_max") not in (None, "") else None
            duration = float(row["t_exptime"]) if row.get("t_exptime") not in (None, "") else None
            proposal = str(row.get("proposal_id") or "").strip()
            obs = row.get("obs_id")
            if not proposal or not obs or not inside_footprint(ra, dec, wcs):
                continue
            rows.append((angular_offset(ra, dec, wcs["sky"]), time, obs, band, INSTRUMENTS[name], proposal, end, duration))
        except (KeyError, TypeError, ValueError, OverflowError):
            continue
    return rows


def archive_reference(slug, wcs, tags, released):
    rows = [
        row for row in archive_rows_for(slug, wcs, tags)
        if row[1] <= released + timedelta(days=30)
    ]
    if not rows and slug in KNOWN_PROGRAMS:
        rows = archive_rows_for(slug, wcs, tags)
    if not rows:
        raise ReviewRequired("No public JWST archive exposure matches the release footprint")
    counts = Counter(row[5] for row in rows)
    program, count = counts.most_common(1)[0]
    if slug not in KNOWN_PROGRAMS and len(counts) > 1 and count < max(2, int(len(rows) * 0.18)):
        raise ReviewRequired("Archive footprint matches span multiple programs without a clear primary")
    chosen = [row for row in rows if row[5] == program]
    latest = max(row[1] for row in chosen)
    chosen = [row for row in chosen if abs((latest - row[1]).total_seconds()) < 40 * 86400]
    if len({row[1].date() for row in chosen}) > 1:
        # Keep the latest observing run when a release combines a short campaign.
        latest_day = max(row[1].date() for row in chosen)
        same_campaign = [row for row in chosen if abs((latest_day - row[1].date()).days) <= 14]
        if same_campaign:
            chosen = same_campaign
    reference = min(chosen, key=lambda row: (round(row[0], 4), abs((latest - row[1]).total_seconds()), row[2]))
    exposures = []
    for _, time, obs, band, instrument, _, end, duration in sorted(chosen, key=lambda row: (row[1], row[2])):
        exposure = dict(id=obs, start=time.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                        filter=band, instrument=instrument)
        if end:
            exposure["end"] = end.isoformat(timespec="milliseconds").replace("+00:00", "Z")
        if duration:
            exposure["duration"] = duration
        exposures.append(exposure)
    return reference, program, exposures


def telescope_vector(time):
    target = "-170"
    jd = time.timestamp() / 86400 + 2440587.5
    params = dict(
        format="json", COMMAND=f"'{target}'", CENTER="'500@399'", TLIST=f"'{jd:.10f}'",
        TLIST_TYPE="'JD'", EPHEM_TYPE="'VECTORS'", OBJ_DATA="'NO'", VEC_TABLE="'2'",
        REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'", TIME_TYPE="'UT'", OUT_UNITS="'KM-S'",
        CSV_FORMAT="'YES'", VEC_CORR="'NONE'",
    )
    result = json.loads(download("https://ssd.jpl.nasa.gov/api/horizons.api?" + urlencode(params))).get("result", "")
    header, marker, table = result.partition("$$SOE")
    if not marker or "$$EOE" not in table or not all(value in header for value in ("Earth (399)", "ICRF", "KM-S", "JDUT", f"({target})")):
        raise ReviewRequired("JPL Horizons does not have the expected Webb position")
    row = next(csv.reader(table.partition("$$EOE")[0].strip().splitlines()))
    position = [round(float(value), 7) for value in row[2:5]]
    distance = hypot(*position)
    if (len(position) != 3 or not all(map(isfinite, position)) or
            abs(float(row[0]) - jd) * 86400 > .1 or not 800_000 < distance < 2_400_000):
        raise ReviewRequired("JPL Webb position did not pass time and distance checks")
    return position


def format_window(time):
    return f"{time.strftime('%B')} {time.day}, {time.year} UTC"


def duplicate(candidate, current):
    def title(value):
        return re.sub(r"[^a-z0-9]", "", value.lower())

    for row in current:
        if row["telescope"] != "webb":
            continue
        if row["id"] == candidate["id"] or row["source"].rstrip("/") == candidate["source"].rstrip("/"):
            return True
        if (row.get("reference") or {}).get("id") == candidate["reference"]["id"]:
            return True
        if title(row["name"]) == title(candidate["name"]) and angular_offset(*row["wcs"]["sky"], candidate["wcs"]["sky"]) < .02:
            return True
    return False


def prepare(slug, current, since=None):
    if any(row["id"] == slug for row in current):
        return None
    release = load_release(slug, since)
    (separation, time, obs, band, instrument, program, *_), program_id, exposures = archive_reference(
        slug, release["wcs"], release["tags"], release["released"]
    )
    del separation
    bands = release["tags"].get("Spectral.Bandpass", "")
    unique_filters = []
    for exposure in exposures:
        if exposure["filter"] not in unique_filters:
            unique_filters.append(exposure["filter"])
    filters = bands if bands and "None" not in bands else ", ".join(unique_filters) or band
    name = clean_name(release["title"], release["object_name"])
    row = dict(
        id=slug,
        telescope="webb",
        name=name,
        program=program_id,
        description=short_description(release["description"], name),
        source=release["url"],
        window=format_window(time),
        instrument=instrument,
        filters=filters,
        credit=release["tags"]["Credit"].replace("\xa0", " "),
        wcs=release["wcs"],
        productVersion="MAST calibration level 3",
        exposures=exposures,
        published=release["released"].date().isoformat(),
        reference=dict(
            id=obs,
            start=time.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
        ),
    )
    reference_exposure = next((item for item in exposures if item["id"] == obs), None)
    if reference_exposure and reference_exposure.get("end"):
        row["reference"]["end"] = reference_exposure["end"]
    try:
        row["reference"]["position"] = telescope_vector(time)
    except ReviewRequired:
        pass
    if release["distance_ly"]:
        row["distanceLy"] = release["distance_ly"]
    if duplicate(row, current):
        return None
    assets = {}
    for suffix, size, quality in ((".webp", 2200, 88), ("-thumb.webp", 420, 81)):
        output = BytesIO()
        copy = release["image"].copy()
        copy.thumbnail((size, size), Image.Resampling.LANCZOS)
        copy.save(output, "WEBP", quality=quality)
        assets[ASSETS / (slug + suffix)] = output.getvalue()
    return row, assets


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--slug", action="append", dest="slugs")
    parser.add_argument("--limit", type=int, default=12)
    args = parser.parse_args()
    current = json.loads(CATALOG.read_text(encoding="utf-8"))
    review, additions, staged = [], [], {}
    candidates = args.slugs or CANDIDATES
    for slug in candidates:
        if len(additions) >= args.limit:
            break
        try:
            result = prepare(slug, [*current, *additions])
            if not result:
                review.append(f"- [{slug}](https://esawebb.org/images/{slug}/) — already present or duplicate.")
                continue
            row, assets = result
            if any(path.exists() for path in assets) and not args.dry_run:
                raise ReviewRequired("An asset already exists without a matching catalog entry")
            additions.append(row)
            staged.update(assets)
            print(f"READY {slug}: {row['name']} · program {row['program']} · {row['reference']['id']}")
        except (ReviewRequired, OSError, ValueError, KeyError, TypeError, ElementTree.ParseError, Image.DecompressionBombError) as error:
            reason = str(error) if isinstance(error, ReviewRequired) else f"{type(error).__name__}: {error}"
            review.append(f"- [{slug}](https://esawebb.org/images/{slug}/) — {reason}.")
            print(f"SKIP {slug}: {reason}")
    if additions and not args.dry_run:
        for path, content in staged.items():
            path.write_bytes(content)
        CATALOG.write_text(json.dumps([*current, *additions], indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nAdded {len(additions)} Webb images" + (" (dry-run)" if args.dry_run else ""))
    if review:
        print("\nNeeds review:")
        print("\n".join(review))


if __name__ == "__main__":
    main()
