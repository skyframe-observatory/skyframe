"""Prepare replay-ready Roman and Webb images from the public NASA galleries."""
import argparse
import csv
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from html.parser import HTMLParser
from io import BytesIO
import json
from math import cos, degrees, hypot, isfinite, radians, sin
import os
from pathlib import Path
import re
from urllib.parse import urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src" / "telescopes" / "telescope-observations.json"
ASSETS = ROOT / "public" / "telescopes"
NASA = "https://science.nasa.gov"
GALLERIES = {
    "roman": (
        NASA + "/mission/roman-space-telescope/images/",
        NASA + "/mission/roman-space-telescope/first-images/",
    ),
    "webb": (NASA + "/mission/webb/multimedia/images/",),
}
# These three Roman releases are defined separately in observation.ts.
EXISTING_ROMAN_RELEASES = {
    "fornax-a", "carina-nebula-complex", "large-magellanic-cloud",
    "abell-3128", "galactic-center", "orion-nebula",
}
IMAGE_HOST = "assets.science.nasa.gov"
MAX_IMAGE = 24 * 1024 ** 2
NUMBER = r"[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][-+]?\d+)?"
RELEASE_PATH = re.compile(r"/asset/(roman|webb)/([a-z0-9-]+)/?")
INSTRUMENTS = {"NIRCAM": "NIRCam", "MIRI": "MIRI", "NIRISS": "NIRISS"}


class ReviewRequired(ValueError):
    """The release can be reviewed, but cannot be matched automatically."""


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.links = []
        self.meta = {}
        self.feed(source)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag == "meta" and attrs.get("content"):
            key = attrs.get("property") or attrs.get("name")
            self.meta[key] = attrs["content"]


def download(url, data=None, content_type=None, limit=12 * 1024 ** 2):
    headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    if content_type:
        headers["Content-Type"] = content_type
    with urlopen(Request(url, data=data, headers=headers), timeout=30) as response:
        if urlsplit(response.geturl()).hostname != urlsplit(url).hostname:
            raise ReviewRequired("Source redirected to a different host")
        blob = response.read(limit + 1)
    if len(blob) > limit:
        raise ReviewRequired("Source exceeded the download size limit")
    return blob


def post_json(url, payload, form=False):
    body = urlencode({"request": json.dumps(payload)}).encode() if form else json.dumps(payload).encode()
    return json.loads(download(url, body, "application/x-www-form-urlencoded" if form else "application/json"))


def nasa_release(url):
    host = urlsplit(url)
    match = RELEASE_PATH.fullmatch(host.path)
    if host.scheme != "https" or host.netloc != "science.nasa.gov" or not match:
        raise ValueError("Expected an official NASA Roman or Webb image URL")
    telescope, slug = match.groups()
    return telescope, slug, f"{NASA}/asset/{telescope}/{slug}/"


def discover(report):
    found = []
    for telescope, galleries in GALLERIES.items():
        count = len(found)
        for gallery in galleries:
            try:
                page = Page(download(gallery).decode("utf-8"))
                found.extend(nasa_release(urljoin(gallery, url))[2] for url in page.links
                             if urlsplit(urljoin(gallery, url)).netloc == "science.nasa.gov"
                             and RELEASE_PATH.fullmatch(urlsplit(urljoin(gallery, url)).path))
            except (OSError, ReviewRequired):
                report.append(f"- Could not read the [{telescope} gallery]({gallery}).")
        if len(found) == count:
            report.append(f"- No image links were found in the {telescope} gallery.")
    return list(dict.fromkeys(found))


def utc(text):
    value = datetime.fromisoformat(text.replace("Z", "+00:00"))
    return value.astimezone(timezone.utc) if value.tzinfo else value.replace(tzinfo=timezone.utc)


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
    return dict(dimension=dimension, pixel=pixel, sky=sky, cd=cd)


def load_image(page):
    # Try the full, uncropped JPEG first, then the published JPEG renditions.
    og = urlsplit(page.meta.get("og:image", ""))
    filename = Path(og.path).name
    if og.hostname != IMAGE_HOST or not filename.lower().endswith((".jpg", ".jpeg", ".png")):
        raise ReviewRequired("No official still-image preview")
    links = [url for url in dict.fromkeys(page.links) if
             urlsplit(url).scheme == "https" and urlsplit(url).netloc == IMAGE_HOST
             and filename in urlsplit(url).path and
             urlsplit(url).path.lower().endswith((".jpg", ".jpeg", ".png"))
             and "crop" not in url.lower()]
    links.sort(key=lambda url: "/renditions/" in url)
    original = next((url for url in links if urlsplit(url).path.endswith("/" + filename)), None)
    original_tags = {}
    if original:
        # XMP is stored near the start of the original JPEG. Read just the header
        # when the science mosaic is much larger than a web preview needs to be.
        try:
            request = Request(original, headers={"Range": "bytes=0-1048575", "User-Agent": "SkyFrameObservatory/catalog-refresh"})
            with urlopen(request, timeout=25) as response:
                if urlsplit(response.geturl()).hostname == IMAGE_HOST:
                    original_tags = xmp_tags(response.read(1024 ** 2))
        except (OSError, ElementTree.ParseError):
            pass
    previews = [url for url in links if url != original]
    for url in previews[:3] + [page.meta["og:image"]] + ([original] if original else []):
        try:
            blob = download(url, limit=MAX_IMAGE)
            with Image.open(BytesIO(blob)) as image:
                xmp = image.info.get("xmp") or image.info.get("XML:com.adobe.xmp")
                embedded = xmp_tags(blob, xmp)
                tags = embedded if embedded.get("Spatial.ReferenceValue") else original_tags
                if image.width * image.height > 24_000_000:
                    continue
                if not tags.get("Credit"):
                    continue
                wcs = image_metadata(image, tags)
                # Use smaller on-demand assets in the site and retain the original link.
                image.thumbnail((2200, 2200), Image.Resampling.LANCZOS)
                preview = image.convert("RGB")
                return preview, tags, wcs
        except (OSError, ValueError, ElementTree.ParseError, Image.DecompressionBombError):
            continue
    raise ReviewRequired("No downloadable JPEG or PNG with credit and verified sky alignment")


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


def program_number(page, source):
    programs = set()
    for link in page.links:
        link = urlsplit(link)
        if link.hostname in {"archive.stsci.edu", "www.stsci.edu", "stsci.edu", "mast.stsci.edu"}:
            match = re.search(r"(?:^|&)id=(\d{4,5})(?:&|$)", link.query)
            if match and ("program-information" in link.path or "proposal_search" in link.path):
                programs.add(match[1])
    if not programs:
        text = re.sub(r"<[^>]+>", " ", source)
        programs.update(re.findall(r"\b(?:data from proposal|data from program|observations include those from programs?)\s*:?\s*(\d{4,5})", text, re.I))
    if len(programs) != 1:
        raise ReviewRequired("A single published observing program could not be identified")
    return programs.pop()


@lru_cache(maxsize=24)
def archive_rows(telescope, program):
    if telescope == "roman":
        request = dict(limit=800, offset=0, skip_count=True,
                       conditions=[{"program": program}, {"dataset_category": "detector"}, {"productLevel": "2"}],
                       select_cols=["fileSetName", "detector", "optical_element", "exposure_start_time", "s_region"])
        rows = post_json("https://mast.stsci.edu/search/roman/api/v0.1/search", request)["results"]
        if len(rows) == request["limit"]:
            raise ReviewRequired("Roman program exceeds the automatic search window")
        return rows
    filters = [{"paramName": field, "values": [value]}
               for field, value in (("proposal_id", program), ("obs_collection", "JWST"))]
    request = dict(service="Mast.Caom.Filtered", format="json", pagesize=2000,
                   params=dict(columns="*", filters=filters))
    rows = post_json("https://mast.stsci.edu/api/v0/invoke", request, form=True)["data"]
    if len(rows) >= request["pagesize"]:
        raise ReviewRequired("Webb program exceeds the automatic search window")
    return rows


def published_exposure_date(source):
    plain = " ".join(re.sub(r"<[^>]+>", " ", source).split())
    match = re.search(r"total exposure time\.\s+([A-Za-z]+ \d{1,2}, \d{4}|\d{1,2} [A-Za-z]+ \d{4})\s+Filters\b", plain, re.I)
    if match:
        for pattern in ("%B %d, %Y", "%b %d, %Y", "%d %B %Y", "%d %b %Y"):
            try:
                return datetime.strptime(match[1], pattern).date()
            except ValueError:
                continue
    return None


def archive_reference(telescope, program, wcs, tags, published, exposure_date):
    rows = []
    instrument_names = tags.get("Instrument", "").upper()
    allowed = {name for name in INSTRUMENTS if name in instrument_names}
    for row in archive_rows(telescope, program):
        try:
            if telescope == "roman":
                region = row.get("s_region") or ""
                if not region.upper().startswith("POLYGON ICRS") or not (row.get("detector") or "").upper().startswith("WFI"):
                    continue
                coords = list(map(float, re.findall(NUMBER, region)))
                if len(coords) != 8:
                    continue
                # Average the corners around the release RA, including footprints across RA 0.
                ra = (wcs["sky"][0] + sum((value - wcs["sky"][0] + 180) % 360 - 180 for value in coords[::2]) / 4) % 360
                dec = sum(coords[1::2]) / 4
                time = utc(row["exposure_start_time"])
                end = utc(row["exposure_end_time"]) if row.get("exposure_end_time") else None
                duration = float(row["exposure_time"]) if row.get("exposure_time") not in (None, "") else None
                obs, band, instrument = row["fileSetName"], row["optical_element"], "Wide Field Instrument"
            else:
                mode = (row.get("instrument_name") or "").upper()
                name, _, channel = mode.partition("/")
                if channel != "IMAGE" or name not in INSTRUMENTS or (allowed and name not in allowed):
                    continue
                ra, dec = float(row["s_ra"]), float(row["s_dec"])
                time = datetime(1858, 11, 17, tzinfo=timezone.utc) + timedelta(days=float(row["t_min"]))
                end = datetime(1858, 11, 17, tzinfo=timezone.utc) + timedelta(days=float(row["t_max"])) if row.get("t_max") not in (None, "") else None
                duration = float(row["t_exptime"]) if row.get("t_exptime") not in (None, "") else None
                obs, band, instrument = row["obs_id"], row["filters"], INSTRUMENTS[name]
            separation = angular_offset(ra, dec, wcs["sky"])
            if inside_footprint(ra, dec, wcs) and time <= published and obs and band and band != "detection":
                rows.append((separation, time, obs, band, instrument, end, duration))
        except (KeyError, ValueError, TypeError, OverflowError):
            continue
    if exposure_date is not None:
        rows = [row for row in rows if row[1].date() == exposure_date]
    if not rows:
        raise ReviewRequired("No public archive exposure matches the release footprint and available date")
    if len({row[1].date() for row in rows}) > 1:
        raise ReviewRequired("Matching archive exposures span multiple dates without a single verified release date")
    if telescope == "webb" and not allowed and len({row[4] for row in rows}) > 1:
        raise ReviewRequired("Webb archive match spans multiple instruments without an image instrument tag")
    chosen = min(rows, key=lambda row: (round(row[0], 4), row[1], row[2]))
    exposures = []
    for _, time, obs, band, instrument, end, duration in sorted(rows, key=lambda row: (row[1], row[2])):
        exposure = dict(id=obs, start=time.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                        filter=band, instrument=instrument)
        if end:
            exposure["end"] = end.isoformat(timespec="milliseconds").replace("+00:00", "Z")
        if duration:
            exposure["duration"] = duration
        exposures.append(exposure)
    return chosen, exposures


def telescope_vector(telescope, time):
    target = "-211" if telescope == "roman" else "-170"
    jd = time.timestamp() / 86400 + 2440587.5
    params = dict(format="json", COMMAND=f"'{target}'", CENTER="'500@399'", TLIST=f"'{jd:.10f}'",
                  TLIST_TYPE="'JD'", EPHEM_TYPE="'VECTORS'", OBJ_DATA="'NO'", VEC_TABLE="'2'",
                  REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'", TIME_TYPE="'UT'", OUT_UNITS="'KM-S'",
                  CSV_FORMAT="'YES'", VEC_CORR="'NONE'")
    result = json.loads(download("https://ssd.jpl.nasa.gov/api/horizons.api?" + urlencode(params))).get("result", "")
    header, marker, table = result.partition("$$SOE")
    if not marker or "$$EOE" not in table or not all(value in header for value in ("Earth (399)", "ICRF", "KM-S", "JDUT", f"({target})")):
        raise ReviewRequired("JPL Horizons does not have the expected position at the reference time")
    row = next(csv.reader(table.partition("$$EOE")[0].strip().splitlines()))
    position = [round(float(value), 7) for value in row[2:5]]
    if (len(position) != 3 or not all(map(isfinite, position)) or
        abs(float(row[0]) - jd) * 86400 > .1 or not 800_000 < hypot(*position) < 2_400_000):
        raise ReviewRequired("JPL position did not pass time and distance checks")
    return position


def duplicate(candidate, current):
    def title(value):
        return re.sub(r"[^a-z0-9]", "", value.lower())
    for row in current:
        if row["telescope"] != candidate["telescope"]:
            continue
        if (row["id"] == candidate["id"] or row["source"].rstrip("/") == candidate["source"].rstrip("/") or
            (row.get("reference") or {}).get("id") == candidate["reference"]["id"]):
            return True
        if (title(row["name"]) == title(candidate["name"]) and
            angular_offset(*row["wcs"]["sky"], candidate["wcs"]["sky"]) < .02):
            return True
    return False


def prepare(url, since, current, now):
    telescope, slug, url = nasa_release(url)
    key = f"{telescope}-{slug}"
    if (telescope == "roman" and slug in EXISTING_ROMAN_RELEASES or
        any(row["id"] == key or row["source"].rstrip("/") == url.rstrip("/") for row in current)):
        return None
    raw = download(url).decode("utf-8")
    page = Page(raw)
    published = utc(page.meta["article:published_time"])
    if not since <= published <= now:
        return None
    title = page.meta["og:title"].removesuffix(" - NASA Science").strip()
    if re.search(r"\b(?:annotated|compass|artist|illustration|context|comparison|animation|video|north.up)\b", slug.replace("-", " "), re.I):
        raise ReviewRequired("Context image or other release material needs manual review")
    program = program_number(page, raw)
    image, tags, wcs = load_image(page)
    (_, time, obs, band, instrument, end, duration), exposures = archive_reference(
        telescope, program, wcs, tags, published, published_exposure_date(raw)
    )
    bands = tags.get("Spectral.Bandpass", "")
    row = dict(id=key, telescope=telescope, name=title, program=program, source=url,
               description=" ".join(page.meta.get("og:description", "").split()[:25]) or title,
               wcs=wcs, window=time.date().isoformat() + " UTC (archive reference observation)",
               filters=bands if bands and "None" not in bands else band + " (archive reference band)",
               instrument=instrument, credit=tags["Credit"],
               productVersion="MAST product level 2" if telescope == "roman" else "JWST calibrated exposure",
               exposures=exposures,
               published=published.date().isoformat(),
               reference=dict(id=obs, start=time.isoformat(timespec="milliseconds").replace("+00:00", "Z")))
    if end:
        row["reference"]["end"] = end.isoformat(timespec="milliseconds").replace("+00:00", "Z")
    if duplicate(row, current):
        return None
    try:
        row["reference"]["position"] = telescope_vector(telescope, time)
    except ReviewRequired:
        pass
    assets = {}
    for suffix, size, quality in ((".webp", 2200, 88), ("-thumb.webp", 420, 81)):
        output = BytesIO()
        copy = image.copy()
        copy.thumbnail((size, size), Image.Resampling.LANCZOS)
        copy.save(output, "WEBP", quality=quality)
        assets[ASSETS / (key + suffix)] = output.getvalue()
    return row, assets


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lookback-days", type=int, default=45)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--source", action="append", type=lambda url: nasa_release(url)[2], help="Check an explicit NASA image release")
    parser.add_argument("--report", type=Path, help="Write a Markdown summary for the PR")
    args = parser.parse_args()
    if not 1 <= args.lookback_days <= 1000:
        parser.error("--lookback-days must be between 1 and 1000")
    now = datetime.now(timezone.utc)
    since = now - timedelta(days=args.lookback_days)
    current = json.loads(CATALOG.read_text(encoding="utf-8"))
    review, additions, staged = [], [], {}
    urls = args.source or discover(review)
    for url in urls:
        if len(additions) >= 8:
            review.append("- Reached the eight-image limit for this run. Other releases remain eligible on the next check.")
            break
        _, slug, _ = nasa_release(url)
        try:
            result = prepare(url, since, [*current, *additions], now)
            if result:
                row, assets = result
                if any(path.exists() for path in assets):
                    raise ReviewRequired("An asset already exists without a matching catalog entry")
                additions.append(row)
                staged.update(assets)
        except (ReviewRequired, OSError, ValueError, KeyError, TypeError) as error:
            # Do not mix remote response text into the PR or workflow commands.
            reason = str(error) if isinstance(error, ReviewRequired) else "Source or archive metadata unavailable"
            review.append(f"- [{slug}]({url}) — {reason}.")
    if additions and not args.dry_run:
        for path, content in staged.items():
            path.write_bytes(content)
        CATALOG.write_text(json.dumps([*current, *additions], indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    lines = ["## Roman and Webb image check", "", f"Checked {len(urls)} discovery links with a {args.lookback_days}-day release window.", "",
             f"### Replay-ready releases ({len(additions)})", ""]
    lines.extend(f"- [{row['id']}]({row['source']}) — program {row['program']}, reference {row['reference']['start']}." for row in additions)
    if not additions:
        lines.append("No new replay-ready images found.")
    if review:
        lines.extend(["", "### Needs review", "", *review])
    summary = "\n".join(lines) + "\n"
    print(summary)
    if args.report:
        args.report.write_text(summary, encoding="utf-8")
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with Path(os.environ["GITHUB_STEP_SUMMARY"]).open("a", encoding="utf-8") as report:
            report.write(summary)


if __name__ == "__main__":
    main()
