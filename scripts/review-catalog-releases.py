"""Discover official release candidates and check the bundled object inventory.

Candidates go into a review queue, with their source link. The queue is not
displayed by the app. A reviewer can establish image rights, capture time and
geometry before adding a replay or media item.
"""
import argparse
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html import unescape
from html.parser import HTMLParser
import json
import math
from pathlib import Path
import re
from urllib.parse import quote, urlencode, urljoin, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
BODIES = ROOT / "src/scene/bodies"
QUEUE = ROOT / "plan-files/RELEASE-REVIEW.md"
PHOTOJOURNAL = "https://science.nasa.gov/feed/photojournal/gallery/"
TOPICS = ("sun", "mercury", "venus", "earth", "mars", "jupiter", "saturn",
          "uranus", "neptune", "dwarf-planets", "small-bodies", "universe",
          "spacecraft-technology", "animation")
FEEDS = {
    **{f"NASA Photojournal / {topic}": PHOTOJOURNAL + topic + "/" for topic in TOPICS},
    "NASA": "https://www.nasa.gov/feed/",
    "JPL": "https://www.jpl.nasa.gov/feeds/news/",
    "ESA": "https://www.esa.int/rss/latest-news-homepage.rss",
    "ESA exploration": "https://www.esa.int/rss/human-and-robotic-exploration.rss",
    "ESA Earth observation": "https://www.esa.int/rss/earth-observation-programmes.rss",
    "Chandra": "https://chandra.harvard.edu/photo/xml/",
}
PAGES = {
    "SpaceX launches": ("https://www.spacex.com/launches", r"/launches/[^/]+/?"),
    "ESA/Hubble releases": ("https://esahubble.org/images/viewall/?sort=-release_date", r"/images/[a-z0-9-]*\d[a-z0-9-]*/?"),
    "ESA/Webb releases": ("https://esawebb.org/images/viewall/?sort=-release_date", r"/images/[a-z0-9-]*\d[a-z0-9-]*/?"),
    "NASA 3D model releases": ("https://science.nasa.gov/science-org-term/3d-model/", r"/3d-resources/[a-z0-9-]+/?"),
    "JAXA press releases": ("https://global.jaxa.jp/press/", r"/press/\d{4}/\d{2}/[^/]+\.html"),
}
MEDIA_TOPICS = ("Moon", "Sun", "Mercury", "Venus", "Earth observation", "Mars", "Jupiter",
                "Saturn", "Uranus", "Neptune", "Pluto", "dwarf planet", "asteroid",
                "comet", "Hubble", "James Webb Space Telescope", "Roman Space Telescope",
                "Chandra", "Euclid", "TESS", "International Space Station", "Space Shuttle",
                "Voyager", "Parker Solar Probe", "Solar Orbiter", "Europa Clipper", "JUICE",
                "SpaceX", "Artemis", "Lucy", "Psyche", "Hera", "Hayabusa2", "OSIRIS-APEX")


def download(url):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=20) as response:
        content = response.read(12 * 1024 * 1024 + 1)
    if len(content) > 12 * 1024 * 1024:
        raise ValueError("source too large")
    return content


def canonical(url):
    parts = urlsplit(url)
    if (parts.scheme not in ("https", "http") or not parts.hostname or
            parts.username or re.search(r"[\s()\[\]<>]", parts.path) or
            not any(parts.hostname == host or parts.hostname.endswith("." + host)
                    for host in ("nasa.gov", "esa.int", "harvard.edu", "esahubble.org", "esawebb.org", "spacex.com", "jaxa.jp"))):
        return ""
    return urlunsplit(("https", parts.netloc.lower(), parts.path.rstrip("/"), "", ""))


def clean(text):
    return " ".join(re.sub(r"<[^>]*>", " ", text or "").split())


def feed_items(blob, since):
    # NASA Science currently emits adjacent xmlns declarations without a space.
    # Repair that specific malformed opening tag, leaving item content untouched.
    root = ElementTree.fromstring(blob.replace(b'"xmlns:', b'" xmlns:', 1))
    items = root.findall("./channel/item") or root.findall("{*}entry")
    if not items:
        raise ValueError("no RSS or Atom entries")
    for item in items:
        link = item.find("{*}link")
        if link is None:
            continue
        url = canonical(link.get("href") or link.text or "")
        title = clean(item.findtext("{*}title"))
        date = item.findtext("{*}pubDate") or item.findtext("{*}published") or item.findtext("{*}updated")
        try:
            published = parsedate_to_datetime(date) if date else None
        except (TypeError, ValueError):
            try:
                published = datetime.fromisoformat(date.replace("Z", "+00:00"))
            except (AttributeError, ValueError):
                continue
        if published and published.tzinfo is None:
            published = published.replace(tzinfo=timezone.utc)
        if url and title and published and since <= published <= datetime.now(timezone.utc):
            yield url, title, published.date().isoformat()


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        if tag == "a" and (href := dict(attrs).get("href")):
            self.urls.append(href)


def page_items(blob, page, pattern):
    parser = Links()
    raw = blob.decode("utf-8", "replace")
    parser.feed(raw)
    parser.urls.extend(re.findall(r"""\burl:\s*['"](/images/[a-z0-9-]+/)['"]""", raw))
    paths = []
    for link in parser.urls:
        url = canonical(urljoin(page, link))
        if urlsplit(url).hostname == urlsplit(page).hostname and re.fullmatch(pattern, urlsplit(url).path):
            if "starlink" not in url.lower():
                paths.append(url)
    if not paths:
        raise ValueError("no matching links")
    for url in list(dict.fromkeys(paths))[:15]:
        yield url, urlsplit(url).path.rsplit("/", 1)[-1], "archive listing"


def media_items(topic, since):
    params = urlencode({"q": topic, "media_type": "image,video,audio", "year_start": since.year,
                        "page_size": 40})
    collection = json.loads(download("https://images-api.nasa.gov/search?" + params))["collection"]
    for entry in collection["items"]:
        for record in entry.get("data", []):
            try:
                created = datetime.fromisoformat(record["date_created"].replace("Z", "+00:00"))
                if created.tzinfo is None:
                    created = created.replace(tzinfo=timezone.utc)
                if not since <= created <= datetime.now(timezone.utc):
                    continue
                ident = record["nasa_id"]
                title = clean(record["title"])
                if not ident or not title:
                    continue
                link = canonical("https://images.nasa.gov/details/" + quote(ident, safe=""))
                if link:
                    yield link, title, "library date " + created.date().isoformat()
            except (KeyError, TypeError, ValueError):
                continue


def pds_items(since):
    url = "https://pds.nasa.gov/datasearch/subscription-service/SS-Release.shtml"
    html = download(url).decode("utf-8", "replace")
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", html, re.S | re.I):
        cells = re.findall(r"<td\b[^>]*>(.*?)</td>", row, re.S | re.I)
        if len(cells) < 4:
            continue
        try:
            released = datetime.strptime(clean(cells[2]), "%Y.%m.%d").replace(tzinfo=timezone.utc)
        except ValueError:
            continue
        if not since.date() <= released.date() <= datetime.now(timezone.utc).date():
            continue
        links = Links()
        links.feed(cells[3])
        for href in links.urls:
            link = canonical(urljoin(url, href))
            if link:
                yield link, clean(unescape(cells[0])), released.date().isoformat()

def inventory():
    lines = ["## Bundled catalog verification", ""]
    errors = []
    for path in sorted(BODIES.glob("*-moons.json")):
        rows = json.loads(path.read_text(encoding="utf-8"))
        ids = [row["id"] for row in rows]
        if len(ids) != len(set(ids)) or any(not row.get("name") or row.get("orbitKm", 0) <= 0 or
                                           row.get("periodDays", 0) <= 0 for row in rows):
            errors.append(f"{path.name}: invalid or duplicate moon record")
        lines.append(f"- {path.stem}: {len(rows)} named/provisional moon records")
    lines.append("- Earth, Mars and Pluto: Moon, Phobos, Deimos and five Pluto satellites are defined in the system modules.")
    lines.append("- [JPL natural satellite discovery catalog](https://ssd.jpl.nasa.gov/sats/discovery.html) is the reference for additions.")
    def check(name, rows):
        if not rows:
            return
        if any(len(row) != 7 or not all(math.isfinite(value) for value in row) for row in rows) or any(
                a[0] >= b[0] for a, b in zip(rows, rows[1:])):
            errors.append(f"{name}: nonfinite or unordered state vectors")
            return
        end = (datetime(1970, 1, 1, tzinfo=timezone.utc) + timedelta(milliseconds=rows[-1][0])).date()
        live = (name.endswith("-ephemeris") or name in (
            "ISS", "Roman", "hubble", "webb", "chandra", "euclid", "tess", "spitzer", "gaia", "kepler", "lucy/craft",
            "psyche/craft", "hera/craft", "hayabusa2/craft", "osiris-rex/craft"))
        remaining = (end - datetime.now(timezone.utc).date()).days
        warning = " (coverage expires or expired within 14 days; review)" if live and remaining <= 14 else ""
        lines.append(f"- {name}: {len(rows):,} vectors through {end}{warning}")
    for path in sorted(BODIES.glob("*-ephemeris.json")):
        check(path.stem, json.loads(path.read_text(encoding="utf-8")))
    for path in sorted((BODIES / "small-body").glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        check(path.stem + "/craft", data["craft"])
        for name, target in data["targets"].items():
            check(path.stem + "/" + name, target["rows"])
    telescopes = ROOT / "src/telescopes"
    check("ISS", json.loads((telescopes / "iss-orbit.json").read_text()))
    check("Roman", json.loads((telescopes / "roman-data.json").read_text())["current"])
    for name, rows in json.loads((telescopes / "telescope-ephemerides.json").read_text()).items():
        if not name.endswith("Orbit"):
            check(name, rows)
    observations = json.loads((telescopes / "telescope-observations.json").read_text(encoding="utf-8"))
    for name in sorted({entry["telescope"] for entry in observations}):
        entries = [entry for entry in observations if entry["telescope"] == name]
        lines.append(f"- {name}: {len(entries)} cataloged observation releases")
        if len(entries) != len({entry["id"] for entry in entries}):
            errors.append(f"{name}: repeated observation ID")
    for path in sorted((ROOT / "src/missions").rglob("*-tracks.json")):
        tracks = json.loads(path.read_text(encoding="utf-8"))
        lines.append(f"- {path.stem}: {len(tracks)} recorded/reconstructed tracks")
        for name, track in tracks.items():
            rows = track["samples"]
            if (not rows or track["stepMs"] <= 0 or not 0 <= track["nearest"] < len(rows) or
                    any(len(row) != 6 or not all(math.isfinite(value) for value in row) for row in rows)):
                errors.append(f"{path.stem}/{name}: invalid encounter samples")
    catalogs = ROOT / "src/missions"
    closeups = json.loads((catalogs / "planet-closeups.json").read_text(encoding="utf-8"))
    for name, photos in closeups.items():
        lines.append(f"- {name}: {len(photos)} close-up images")
        if len(photos) != len({photo["id"] for photo in photos}):
            errors.append(f"{name}: duplicate close-up IDs")
        for photo in photos:
            for suffix in (".webp", "-thumb.webp"):
                if not (ROOT / "public/planet-gallery" / (photo["id"] + suffix)).is_file():
                    errors.append(f"{name}/{photo['id']}: missing gallery asset {suffix}")
    for name in ("solar-photos.json", "moon-selected-photos.json", "shuttle/shuttleFlights.json",
                 "smallBodies/small-body-media.json"):
        data = json.loads((catalogs / name).read_text(encoding="utf-8"))
        lines.append(f"- {name}: {len(data)} catalog entries or object groups")
    stars = json.loads((ROOT / "src/scene/constellations.json").read_text(encoding="utf-8"))
    lines.append(f"- Constellation catalog: {len(stars)} top-level records")
    lines.extend(["", *[f"- Error: {error}" for error in errors]])
    return lines, errors


def satellite_review():
    url = "https://ssd.jpl.nasa.gov/sats/discovery.html"
    page = download(url).decode("utf-8", "replace")
    heading = r"Satellites of (?:Dwarf Planet )?(Mars|Jupiter|Saturn|Uranus|Neptune|Pluto):\s*(\d+)"
    counts = dict(re.findall(heading, clean(page)))
    if len(counts) != 6:
        raise ValueError("satellite inventory headings unavailable")
    lines, candidates = [], []
    published = {name: [] for name in counts}
    current = None
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", page, re.S | re.I):
        if match := re.search(heading, clean(row)):
            current = match[1]
            continue
        cells = [clean(unescape(cell)) for cell in re.findall(r"<t[dh]\b[^>]*>(.*?)</t[dh]>", row, re.S | re.I)]
        if current and len(cells) == 6 and re.search(r"\d{4}", cells[3]) and (cells[1] or cells[2]):
            published[current].append((cells[1], cells[2]))
    def identity(name):
        return re.sub(r"[^a-z0-9]", "", name.lower())
    for planet, count in counts.items():
        path = BODIES / (planet.lower() + "-moons.json")
        local_names = [row["name"] for row in json.loads(path.read_text(encoding="utf-8"))] if path.exists() else {
            "Mars": ["Phobos", "Deimos"], "Pluto": ["Charon", "Nix", "Hydra", "Kerberos", "Styx"]}[planet]
        local = len(local_names)
        lines.append(f"- {planet}: bundled {local}, JPL/IAU {count}")
        if len(published[planet]) == int(count):
            known = {identity(name) for name in local_names}
            for name, designation in published[planet]:
                if not any(identity(alias) in known for alias in (name, designation) if alias):
                    # Provisional designations in a row can include alternate aliases.
                    label = name or designation
                    lines.append(f"  - Review missing or renamed satellite {label}")
                    candidates.append(f"- [ ] {planet}: review missing or renamed satellite {label} ([JPL satellite discoveries]({url}))")
        if local != int(count):
            candidates.append(f"- [ ] Compare {planet} moon inventory (bundled {local}, JPL/IAU {count}): [JPL satellite discoveries]({url})")
    return lines, candidates


def known_links(include_queue=True):
    known = set()
    for path in (ROOT / "src").rglob("*"):
        if path.suffix in (".ts", ".tsx", ".json") and path.stat().st_size < 4_000_000:
            content = path.read_text(encoding="utf-8")
            known.update(canonical(url) for url in re.findall(r'https?://[^\s"\'<>\x60)]+', content))
    if include_queue and QUEUE.exists():
        known.update(canonical(url) for url in re.findall(r'https?://[^\s)<>]+', QUEUE.read_text(encoding="utf-8")))
    return known


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--offline", action="store_true", help="Only verify the bundled inventory")
    parser.add_argument("--dry-run", action="store_true", help="Discover candidates without writing the review queue")
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()
    report, errors = inventory()
    if not args.offline:
        known = known_links()
        since = datetime.now(timezone.utc) - timedelta(days=45)
        report.extend(["", "## Official release discovery", ""])
        additions = []
        queue_notes = []
        try:
            satellite_lines, queue_notes = satellite_review()
            report.extend(satellite_lines)
        except (OSError, ValueError, KeyError):
            report.append("- JPL/IAU satellite inventory: source unavailable or unrecognized")
        for label, url in FEEDS.items():
            try:
                items = list(feed_items(download(url), since))
                report.append(f"- {label}: {len(items)} recent releases")
            except (OSError, ValueError, ElementTree.ParseError):
                report.append(f"- {label}: source unavailable or unrecognized")
                continue
            for link, title, date in items[:12]:
                if link not in known:
                    known.add(link)
                    additions.append((label, link, title, date))
        for label, (url, pattern) in PAGES.items():
            try:
                items = list(page_items(download(url), url, pattern))
                report.append(f"- {label}: {len(items)} archive links")
            except (OSError, ValueError):
                report.append(f"- {label}: source unavailable or unrecognized")
                continue
            for link, title, date in items:
                if link not in known:
                    known.add(link)
                    additions.append((label, link, title, date))
        # Search the documented NASA Image and Video Library as a second path
        # when a mission's Photojournal or agency page has no machine-readable feed.
        for topic in MEDIA_TOPICS:
            label = "NASA media / " + topic
            try:
                items = list(media_items(topic, since))
                report.append(f"- {label}: {len(items)} recent library records")
            except (OSError, ValueError, KeyError):
                report.append(f"- {label}: source unavailable or unrecognized")
                continue
            for link, title, date in items[:6]:
                if link not in known:
                    known.add(link)
                    additions.append((label, link, title, date))
        try:
            items = list(pds_items(since))
            report.append(f"- NASA Planetary Data System: {len(items)} recent archive release links")
            for link, title, date in items:
                if link not in known:
                    known.add(link)
                    additions.append(("NASA PDS", link, title, date))
        except (OSError, ValueError):
            report.append("- NASA Planetary Data System: source unavailable or unrecognized")
        if (additions or queue_notes) and not args.dry_run:
            previous = QUEUE.read_text(encoding="utf-8") if QUEUE.exists() else (
                "# Official release review queue\n\n"
                "Candidate links for human review. Check rights, credits, capture dates, "
                "object identity and replay geometry before importing. Remove a line after "
                "its release has been incorporated. Keep declined links in the file so they "
                "are not queued again.\n")
            lines = [note for note in queue_notes if note not in previous]
            for label, link, title, date in additions:
                title = re.sub(r"[\[\]<>\x60]", "", title)[:180]
                lines.append(f"- {label} ({date}): [{title}]({link})")
            if lines:
                QUEUE.write_text(previous.rstrip() + "\n\n" + "\n".join(lines) + "\n", encoding="utf-8")
        report.append(f"\nNew review candidates: {len(additions)}")
    text = "\n".join(report) + "\n"
    print(text)
    if args.report:
        args.report.write_text(text, encoding="utf-8")
    return bool(errors)


if __name__ == "__main__":
    raise SystemExit(main())
