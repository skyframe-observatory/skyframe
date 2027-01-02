"""Add curated ESA/Hubble Top 100 releases that carry verified sky alignment."""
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
from urllib.parse import urlencode, urljoin
from urllib.request import Request, urlopen
from xml.etree import ElementTree

from PIL import Image

Image.MAX_IMAGE_PIXELS = 200_000_000

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src" / "telescopes" / "telescope-observations.json"
ASSETS = ROOT / "public" / "telescopes"
NUMBER = r"[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][-+]?\d+)?"

SKIP_TITLE = re.compile(
    r"\b(?:annotated|compass|artist|illustration|context|comparison|animation|video|spectrum|spectra|north[- ]up|calendar|workshop|newsletter)\b",
    re.I,
)

# Curated ESA/Hubble releases. Run with --new-objects to skip fields already in the catalog.
CANDIDATES = [
    "heic0715a",  # NGC 3603
    "heic0702a",  # NGC 602
    "heic0514a",  # NGC 346
    "heic0503a",  # V838 Monocerotis
    "heic0206a",  # Tadpole Galaxy
    "heic0206c",  # Cone Nebula
    "heic2105a",  # AG Carinae
    "heic0910s",  # NGC 6217
    "heic0910i",  # Stephan's Quintet
    "heic0719a",  # Phantom Galaxy (M74)
    "opo0624a",  # NGC 5866
    "heic0411a",  # N11B
    "opo0010a",  # NGC 1999
    "potw1850a",  # Messier 100
    "potw1849a",  # Coma Cluster
    "heic1323a",  # RS Puppis
    "potw2044a",  # UGCA 193
    "potw1940a",  # NGC 3717
    "potw1924a",  # IC 10
    "heic2604a",  # Egg Nebula
    "heic2507a",  # Eagle Nebula spire
    "heic2413a",  # R Aquarii
]

# Wide mosaics overwhelm anonymous cone searches; pin the published HST program.
KNOWN_PROGRAMS = {
    "heic0406a": "9978",   # Hubble Ultra Deep Field
    "heic0707a": "10475",  # Carina Nebula mosaic
    "heic1105a": "12499",  # Tarantula Nebula / 30 Doradus
    "heic1509a": "14039",  # Westerlund 2 anniversary
    "heic1502a": "13710",  # Andromeda / M31 mosaic contribution
}

INSTRUMENT_ALIASES = {
    "WFC3": ("WFC3/UVIS", "WFC3/IR", "WFC3"),
    "ACS": ("ACS/WFC", "ACS/HRC", "ACS/SBC", "ACS"),
    "WFPC2": ("WFPC2",),
    "NICMOS": ("NICMOS",),
    "STIS": ("STIS",),
}


class ReviewRequired(ValueError):
    pass


from html import unescape
from html.parser import HTMLParser


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.links = []
        self.meta = {}
        self.text = []
        self._skip = 0
        self.feed(source)

    def handle_starttag(self, tag, attributes):
        if tag in {"script", "style"}:
            self._skip += 1
            return
        attrs = dict(attributes)
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag == "meta" and attrs.get("content"):
            key = attrs.get("property") or attrs.get("name")
            if key:
                self.meta[key] = attrs["content"]

    def handle_endtag(self, tag):
        if tag in {"script", "style"} and self._skip:
            self._skip -= 1

    def handle_data(self, data):
        if self._skip:
            return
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
    # Rescale WCS when using a smaller published JPEG of the same crop.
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
    match = re.search(rf"(?<![A-Za-z]){re.escape(label)}:\s*(.+?)(?:\s+(?:Name|Type|Distance|Constellation|Category|Position|Field of view|Orientation|Id|Release date|Coordinates)|$)", text, re.I)
    return match.group(1).strip() if match else None


def check_against_release_page(text, wcs):
    """Compare the file's embedded alignment with the release page's Coordinates table.

    The page lists the published field of view and the orientation of north. The embedded AVM has been wrong
    before (heic0707a claimed a field twice as wide and a north rotated by about 94 degrees), so a release is
    held for review unless the area and the north direction both agree with the page.
    """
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
        # North in pixel space is the second column of the inverse CD matrix; measure it clockwise from up.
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
    name = re.sub(r"\s*\([^)]*\)\s*", " ", title)
    name = re.sub(r"\s+", " ", name).split(":")[0].strip(" -")
    name = re.sub(
        r"^(?:Hubble (?:sees|view of|snaps(?: close-up of)?|image of|studies sequences of)|"
        r"The magnificent starburst galaxy|Dramatically backlit dust lanes in|Sharpest ever view of|"
        r"close-up of(?: the)?)\s+",
        "",
        name,
        flags=re.I,
    ).strip()
    name = re.sub(r"\s*[—-]\s*Hubble.*$", "", name, flags=re.I).strip()
    name = re.sub(r"^(?:the|an?)\s+", "", name, flags=re.I).strip()
    names = [re.sub(r"\s+", " ", part).strip(" .") for part in re.split(r"\s*,\s*", object_name or "")]
    names = [part for part in names if part and len(part) < 80 and not part.startswith("[")]
    if names:
        # Prefer a common name such as "Tadpole Galaxy" over a catalog number.
        common = next((part for part in names if re.search(r"\b(Nebula|Galaxy|Cluster|Quintet|Group)\b", part, re.I)), None)
        if common:
            return common
        if names[0].lower() in name.lower() and len(name) <= 40:
            return name[:1].upper() + name[1:]
        return names[0]
    return (name[:1].upper() + name[1:])[:90] or title


def short_description(meta_description, name):
    text = " ".join((meta_description or name).split())
    if len(text) > 160:
        text = text[:157].rsplit(" ", 1)[0] + "…"
    return text


def page_caption(raw):
    """The first paragraph of the release caption below the page heading."""
    start = raw.find("<h1")
    end = raw.find("Credit:", start)
    if start < 0 or end < 0:
        return None
    for paragraph in re.findall(r"<p(?:\s[^>]*)?>(.*?)</p>", raw[start:end], re.S):
        paragraph = re.sub(r"<br\s*/?>", " ", paragraph)
        text = unescape(re.sub(r"<[^>]+>", "", paragraph))
        text = " ".join(text.split())
        if len(text) > 60:
            return text
    return None


def load_release(slug, since=None):
    url = f"https://esahubble.org/images/{slug}/"
    raw = download(url).decode("utf-8", "replace")
    page = Page(raw)
    text = " ".join(page.text)
    published = parse_release_date(text)
    if since is not None and published < since:
        raise ReviewRequired("Release predates the review window")
    title = (page.meta.get("og:title") or slug).strip()
    if SKIP_TITLE.search(title) or SKIP_TITLE.search(slug.replace("-", " ")):
        raise ReviewRequired("Context image or other release material needs manual review")
    kind = re.search(r"\bId:\s*\S+\s+Type:\s*([A-Za-z]+)", text)
    if kind and kind.group(1).lower() != "observation":
        raise ReviewRequired(f"Release type {kind.group(1)} is not a sky observation")
    candidates = []
    for link in page.links:
        full = urljoin(url, link)
        if not full.lower().endswith((".jpg", ".jpeg")):
            continue
        if any(token in full for token in ("/large/", "/publicationjpg/", "/screen/")):
            candidates.append(full)
    og = page.meta.get("og:image")
    if og:
        candidates.append(urljoin(url, og))
    # Prefer publication JPEGs. Skip giant "large" mosaics when a publication JPEG exists.
    unique = list(dict.fromkeys(candidates))
    if any("/publicationjpg/" in link for link in unique):
        unique = [link for link in unique if "/large/" not in link]
    order = {"/publicationjpg/": 0, "/large/": 1, "/screen/": 2}
    candidates = sorted(unique, key=lambda link: next((rank for token, rank in order.items() if token in link), 9))
    last_error = ReviewRequired("No downloadable JPEG with credit and verified sky alignment")
    for image_url in candidates:
        try:
            blob = download(image_url, limit=40 * 1024 ** 2)
            with Image.open(BytesIO(blob)) as image:
                xmp = image.info.get("xmp") or image.info.get("XML:com.adobe.xmp")
                tags = xmp_tags(blob, xmp)
                if not tags.get("Credit"):
                    continue
                facility = tags.get("Facility", "")
                if re.sub(r"hubble space telescope|none", "", facility, flags=re.I).strip():
                    raise ReviewRequired("Release image combines Hubble with another observatory")
                wcs = image_metadata(image, tags)
                check_against_release_page(text, wcs)
                preview = image.convert("RGB")
                preview.thumbnail((2200, 2200), Image.Resampling.LANCZOS)
                return dict(
                    url=url,
                    title=title,
                    object_name=table_value(text, "Name") or table_value(text, "Object Name") or tags.get("subject"),
                    description=page_caption(raw) or page.meta.get("og:description") or title,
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
    names = set()
    for key, aliases in INSTRUMENT_ALIASES.items():
        if key in raw:
            names.update(aliases)
    return names


TAP_URL = "https://mast.stsci.edu/vo-tap/api/v0.1/caom/sync"
TAP_COLUMNS = "obs_collection,dataproduct_type,instrument_name,filters,s_ra,s_dec,t_min,t_max,t_exptime,proposal_id,obs_id,calib_level,em_min,em_max,proposal_pi,target_name,obs_title"


def mast_tap(where):
    """Search public MAST imaging products through the archive's TAP service."""
    query = (f"SELECT TOP 20000 {TAP_COLUMNS} FROM dbo.ObsPointing WHERE obs_collection='HST' "
             f"AND dataproduct_type='image' AND datarights='PUBLIC' AND intenttype='science' "
             f"AND calib_level>=2 AND {where}")
    url = TAP_URL + "?" + urlencode(dict(REQUEST="doQuery", LANG="ADQL", FORMAT="json", QUERY=query))
    data = json.loads(download(url, limit=48 * 1024 ** 2))
    if "info" not in data or "data" not in data:
        raise ReviewRequired("MAST search failed")
    names = [column["name"] for column in data["info"]]
    return [dict(zip(names, row)) for row in data["data"]]


def mast_cone(ra, dec, radius_deg):
    span = min(180.0, radius_deg / max(cos(radians(dec)), 0.01))
    low, high = ra - span, ra + span
    if low < 0:
        ra_box = f"(s_ra>={low + 360:.6f} OR s_ra<={high:.6f})"
    elif high > 360:
        ra_box = f"(s_ra>={low:.6f} OR s_ra<={high - 360:.6f})"
    else:
        ra_box = f"s_ra BETWEEN {low:.6f} AND {high:.6f}"
    return mast_tap(f"{ra_box} AND s_dec BETWEEN {dec - radius_deg:.6f} AND {dec + radius_deg:.6f}")


def mast_program(program):
    if not re.fullmatch(r"\d+", str(program)):
        raise ReviewRequired("Unknown archive program")
    return mast_tap(f"proposal_id='{program}'")


OWN_INSTRUMENTS = set(INSTRUMENT_ALIASES)


def release_wavelengths(tags):
    """Central wavelengths (nm) of the release bands taken by this telescope."""
    values = tags.get("Spectral.CentralWavelength", "").split()
    instruments = tags.get("Instrument", "").upper().split()
    if len(instruments) != len(values):
        instruments = [""] * len(values)
    wavelengths = []
    for value, instrument in zip(values, instruments):
        if instrument and instrument != "NONE" and instrument not in OWN_INSTRUMENTS:
            continue
        try:
            nm = float(value)
        except ValueError:
            continue
        band = (nm, instrument if instrument in OWN_INSTRUMENTS else "")
        if nm > 0 and band not in wavelengths:
            wavelengths.append(band)
    return wavelengths


def filter_wavelength(band, instrument, em_min=None, em_max=None):
    tokens = re.findall(r"F(\d{3,4})(?:W2|W|M|N|LP|X|C)?", band.upper())
    if tokens:
        value = float(tokens[-1])
        mode = instrument.upper()
        if mode.startswith(("WFC3/IR", "NICMOS")) and value < 300:
            value *= 10
        return value
    if em_min and em_max:
        return (float(em_min) + float(em_max)) / 2
    return None


def covers(row, band):
    nm, instrument = band
    band_nm = row[8]
    if instrument and not row[4].upper().startswith(instrument):
        return False
    return band_nm is not None and abs(band_nm - nm) <= max(6.0, nm * 0.008)


def archive_rows_for(slug, wcs, tags):
    allowed = instrument_names(tags)
    if slug in KNOWN_PROGRAMS:
        source_rows = mast_program(KNOWN_PROGRAMS[slug])
    else:
        width, height = wcs["dimension"]
        a, b, c, d = wcs["cd"]
        span = hypot(width * a, width * b) + hypot(height * c, height * d)
        radius = max(0.04, min(0.2, span * 1.2))
        source_rows = mast_cone(*wcs["sky"], radius)
    rows = []
    engineering = {str(row.get("proposal_id") or "").strip() for row in source_rows
                   if "POMS" in (row.get("obs_title") or "").upper()}
    for row in source_rows:
        try:
            if row.get("obs_collection") != "HST" or row.get("dataproduct_type") != "image":
                continue
            mode = (row.get("instrument_name") or "").upper()
            if not mode.startswith(tuple(INSTRUMENT_ALIASES)):
                continue
            if allowed:
                tokens = {alias.split("/")[0].upper() for alias in allowed}
                if not any(token in mode for token in tokens):
                    continue
            band = row.get("filters") or ""
            if not band or band == "detection":
                continue
            # Skip parallel and engineering exposures.
            if (row.get("target_name") or "").upper() == "ANY":
                continue
            ra, dec = float(row["s_ra"]), float(row["s_dec"])
            time = datetime(1858, 11, 17, tzinfo=timezone.utc) + timedelta(days=float(row["t_min"]))
            end = datetime(1858, 11, 17, tzinfo=timezone.utc) + timedelta(days=float(row["t_max"])) if row.get("t_max") not in (None, "") else None
            duration = float(row["t_exptime"]) if row.get("t_exptime") not in (None, "") else None
            proposal = str(row.get("proposal_id") or "").strip()
            obs = row.get("obs_id")
            if not proposal or not obs or proposal in engineering or not inside_footprint(ra, dec, wcs):
                continue
            rows.append((angular_offset(ra, dec, wcs["sky"]), time, obs, band, row.get("instrument_name") or "HST", proposal, end, duration,
                         filter_wavelength(band, mode, row.get("em_min"), row.get("em_max")),
                         row.get("proposal_pi"), row.get("calib_level")))
        except (KeyError, TypeError, ValueError, OverflowError):
            continue
    return rows


def single_products(rows):
    """Drop combined visit products that repeat exposures already listed."""
    def key(row):
        band = "+".join(part for part in row[3].split(";") if not part.upper().startswith("CLEAR"))
        return row[4], band
    combined = lambda row: re.match(r"hst_", row[2]) is not None
    plain = {key(row) for row in rows if not combined(row)}
    return [row for row in rows if not (combined(row) and key(row) in plain)]


def archive_reference(slug, wcs, tags, released):
    rows = [
        row for row in archive_rows_for(slug, wcs, tags)
        if row[1] <= released + timedelta(days=30)
    ]
    if not rows and slug in KNOWN_PROGRAMS:
        # Commissioning/anniversary mosaics sometimes publish after the last exposure.
        rows = archive_rows_for(slug, wcs, tags)
    if not rows:
        raise ReviewRequired("No public HST archive exposure matches the release footprint")
    wavelengths = release_wavelengths(tags)
    credit = tags.get("Credit", "").lower()
    scored = []
    if wavelengths:
        by_program = {}
        for row in rows:
            by_program.setdefault(row[5], []).append(row)
        for program_id, members in by_program.items():
            hits = sum(any(covers(row, nm) for row in members) for nm in wavelengths)
            if not hits:
                continue
            surname = (members[0][9] or "").split(",")[0].strip().lower()
            credited = len(surname) > 2 and surname in credit
            latest_seen = max(row[1] for row in members)
            scored.append((hits, credited, latest_seen, program_id))
        scored.sort(reverse=True)
    if scored:
        hits, _, _, program = scored[0]
        if hits < len(wavelengths) * 0.75:
            raise ReviewRequired("No public archive program covers the release filters")
        chosen = [row for row in rows if row[5] == program and any(covers(row, nm) for nm in wavelengths)]
        level3 = [row for row in chosen if row[10] == 3]
        if level3 and len({row[3] for row in level3}) >= len({row[3] for row in chosen}):
            chosen = level3
        # Use the observing run that covers the most release filters, newest first on a tie.
        best = None
        for anchor in sorted({row[1] for row in chosen}, reverse=True)[:400]:
            run = [row for row in chosen if 0 <= (anchor - row[1]).total_seconds() < 40 * 86400]
            covered = sum(any(covers(row, nm) for row in run) for nm in wavelengths)
            if best is None or covered > best[0]:
                best = (covered, anchor, run)
            if covered == hits:
                break
        covered, latest, run = best
        # Keep the whole program when its filters were taken across separate visits.
        chosen = run if covered == hits else chosen
        latest = max(row[1] for row in chosen)
    else:
        if wavelengths:
            raise ReviewRequired("No public archive program covers the release filters")
        if not instrument_names(tags):
            raise ReviewRequired("Release does not name its instrument")
        counts = Counter(row[5] for row in rows)
        program, count = counts.most_common(1)[0]
        if slug not in KNOWN_PROGRAMS and len(counts) > 1 and count < max(2, int(len(rows) * 0.18)):
            raise ReviewRequired("Archive footprint matches span multiple programs without a clear primary")
        chosen = [row for row in rows if row[5] == program]
        spectral = set(tags.get("Spectral.Band", "").lower().split()) - {"none", "-"}
        bandpass = tags.get("Spectral.Bandpass", "").lower()
        optical_lines = re.search(r"h-alpha|oiii|o iii|sii|s ii", bandpass) and not re.search(r"(?:^|\s)(?:ir|near-ir|j|h|y|yj)(?:\s|$)", bandpass)
        if (spectral and "infrared" not in spectral) or optical_lines:
            chosen = [row for row in chosen if not row[4].upper().startswith(("WFC3/IR", "NICMOS"))]
            if not chosen:
                raise ReviewRequired("Archive exposures do not match the release's spectral band")
        latest = max(row[1] for row in chosen)
        chosen = [row for row in chosen if abs((latest - row[1]).total_seconds()) < 40 * 86400]
    chosen = single_products(chosen)
    reference = min(chosen, key=lambda row: (round(row[0], 4), abs((latest - row[1]).total_seconds()), row[2]))
    exposures = []
    for _, time, obs, band, instrument, _, end, duration, *_ in sorted(chosen, key=lambda row: (row[1], row[2])):
        exposure = dict(id=obs, start=time.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                        filter=band, instrument=instrument)
        if end:
            exposure["end"] = end.isoformat(timespec="milliseconds").replace("+00:00", "Z")
        if duration:
            exposure["duration"] = duration
        exposures.append(exposure)
    return reference, program, exposures


def telescope_vector(time):
    target = "-48"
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
        raise ReviewRequired("JPL Horizons does not have the expected Hubble position")
    row = next(csv.reader(table.partition("$$EOE")[0].strip().splitlines()))
    position = [round(float(value), 7) for value in row[2:5]]
    distance = hypot(*position)
    if (len(position) != 3 or not all(map(isfinite, position)) or
            abs(float(row[0]) - jd) * 86400 > .1 or not 6000 < distance < 8000):
        raise ReviewRequired("JPL Hubble position did not pass time and distance checks")
    return position


def format_window(time):
    return time.strftime("%B %Y UTC")


def duplicate(candidate, current):
    def title(value):
        return re.sub(r"[^a-z0-9]", "", value.lower())

    for row in current:
        if row["telescope"] != "hubble":
            continue
        if row["id"] == candidate["id"] or row["source"].rstrip("/") == candidate["source"].rstrip("/"):
            return True
        if (row.get("reference") or {}).get("id") == candidate["reference"]["id"]:
            return True
        if title(row["name"]) == title(candidate["name"]) and angular_offset(*row["wcs"]["sky"], candidate["wcs"]["sky"]) < .02:
            return True
    return False


def prepare(slug, current, since=None, new_objects=False):
    if any(row["id"] == slug for row in current):
        return None
    release = load_release(slug, since)
    if new_objects:
        for row in current:
            if row["telescope"] == "hubble" and (inside_footprint(*release["wcs"]["sky"], row["wcs"])
                                                 or inside_footprint(*row["wcs"]["sky"], release["wcs"])):
                return None
    (separation, time, obs, band, instrument, program, *_, level), program_id, exposures = archive_reference(
        slug, release["wcs"], release["tags"], release["released"]
    )
    del separation
    bands = release["tags"].get("Spectral.Bandpass", "")
    if bands and "None" not in bands:
        filters = " ".join(token for token in bands.split() if token != "-")
    else:
        filters = ", ".join(dict.fromkeys(item["filter"] for item in exposures)) or band
    name = clean_name(release["title"], release["object_name"])
    row = dict(
        id=slug,
        telescope="hubble",
        name=name,
        program=program_id,
        description=short_description(release["description"], name),
        source=release["url"],
        window=format_window(time),
        instrument=" + ".join(dict.fromkeys(item["instrument"] for item in exposures)) or instrument,
        filters=filters,
        credit=re.sub(r"(?<=\S)(Acknowledg(?:e)?ment)", r" \1", release["tags"]["Credit"].replace("\xa0", " ")).strip(),
        wcs=release["wcs"],
        productVersion=f"MAST calibration level {level}" if level else "HST calibrated exposure",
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
    parser.add_argument("--new-objects", action="store_true",
                        help="Skip releases whose field overlaps an image already in the catalog")
    parser.add_argument("--discover-recent", type=int, metavar="DAYS",
                        help="Review recent releases from the official ESA/Hubble archive")
    args = parser.parse_args()
    current = json.loads(CATALOG.read_text(encoding="utf-8"))
    review, additions, staged = [], [], {}
    since = None
    candidates = args.slugs or CANDIDATES
    if args.discover_recent is not None:
        if not 1 <= args.discover_recent <= 1000:
            parser.error("--discover-recent must be between 1 and 1000")
        since = datetime.now(timezone.utc) - timedelta(days=args.discover_recent)
        try:
            archive = "https://esahubble.org/images/viewall/?sort=-release_date"
            raw = download(archive).decode("utf-8")
            page = Page(raw)
            # The public gallery also embeds release URLs as JavaScript data.
            links = page.links + re.findall(r"""\burl:\s*['"](/images/[a-z0-9-]+/)['"]""", raw)
            candidates = list(dict.fromkeys(
                match.group(1) for link in links
                if (match := re.fullmatch(r"https://esahubble\.org/images/([a-z0-9-]+)/?", urljoin(archive, link)))
                and any(char.isdigit() for char in match.group(1))
            ))[:16]
            if not candidates:
                raise ReviewRequired("No release links on ESA/Hubble archive")
        except (OSError, ValueError):
            print("ESA/Hubble discovery unavailable; previous catalog retained.")
            return
    for slug in candidates:
        if len(additions) >= args.limit:
            break
        try:
            result = prepare(slug, [*current, *additions], since, args.new_objects)
            if not result:
                review.append(f"- [{slug}](https://esahubble.org/images/{slug}/) — already present or duplicate.")
                continue
            row, assets = result
            if any(path.exists() for path in assets) and not args.dry_run:
                raise ReviewRequired("An asset already exists without a matching catalog entry")
            additions.append(row)
            staged.update(assets)
            print(f"READY {slug}: {row['name']} · program {row['program']} · {row['reference']['id']}")
        except (ReviewRequired, OSError, ValueError, KeyError, TypeError, ElementTree.ParseError, Image.DecompressionBombError) as error:
            reason = str(error) if isinstance(error, ReviewRequired) else f"{type(error).__name__}: {error}"
            review.append(f"- [{slug}](https://esahubble.org/images/{slug}/) — {reason}.")
            print(f"SKIP {slug}: {reason}")
    if additions and not args.dry_run:
        for path, content in staged.items():
            path.write_bytes(content)
        CATALOG.write_text(json.dumps([*current, *additions], indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nAdded {len(additions)} Hubble images" + (" (dry-run)" if args.dry_run else ""))
    if review:
        print("\nNeeds review:")
        print("\n".join(review))


if __name__ == "__main__":
    main()
