"""Check published launch schedules and update the Upcoming mission catalog."""
import argparse
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import time
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src" / "missions" / "upcomingMissions.ts"
KNOWN_LISTS = (
    ROOT / "src" / "missions" / "lunar" / "lunarMissions.ts",
    ROOT / "src" / "missions" / "spaceXMissions.ts",
)
API = "https://ll.thespacedevs.com/2.3.0/launches/"
FILTERS = ("lsp__id=121", "lsp__id=44", "mission__agency__ids=44")
SCIENCE = {"planetary science", "astrophysics", "heliophysics", "solar physics", "lunar exploration"}
BODIES = (
    ("phobos", ("phobos",)),
    ("deimos", ("deimos",)),
    ("mercury", ("mercury",)),
    ("venus", ("venus",)),
    ("mars", ("mars", "martian")),
    ("jupiter", ("jupiter", "europa", "ganymede", "callisto")),
    ("saturn", ("saturn", "titan", "enceladus")),
    ("uranus", ("uranus",)),
    ("neptune", ("neptune", "triton")),
    ("pluto", ("pluto",)),
    ("moon", ("moon", "lunar")),
    ("sun", ("sun", "solar")),
)
MONTHS = "January February March April May June July August September October November December".split()
SKIP_NAME = re.compile(
    r"starlink|crew-\d|crs|cygnus|cargo|nrol|ussf|sda tranche|transporter|bandwagon|"
    r"amazon leo|globalstar|soyuz ms|progress|starship flight|oneweb|rideshare",
    re.I,
)
BLOCKED_HOSTS = ("thespacedevs.com", "wikipedia.org", "youtube.com", "youtu.be", "twitter.com", "x.com", "facebook.com")
KEEP_MILESTONE = re.compile(r"en route|in orbit|no earlier than|subject to change|pending|long-range", re.I)


def download(url):
    request = Request(url, headers={"User-Agent": "SkyFrameObservatory/upcoming-refresh"})
    for attempt in range(5):
        try:
            with urlopen(request, timeout=30) as response:
                if urlsplit(response.geturl()).hostname != "ll.thespacedevs.com":
                    raise OSError("Launch schedule redirected away from Launch Library")
                blob = response.read(2_000_000)
            return json.loads(blob)
        except HTTPError as error:
            if error.code != 429 or attempt == 4:
                raise
            time.sleep(15 * (attempt + 1))
    raise OSError("Launch schedule did not respond")


def pages(kind, limit=100, maximum=3):
    found = []
    for query in FILTERS:
        url = f"{API}{kind}/?format=json&ordering={'net' if kind == 'upcoming' else '-net'}&limit={limit}&{query}"
        for _ in range(maximum):
            time.sleep(1)
            data = download(url)
            found.extend(data.get("results") or [])
            url = data.get("next")
            if not url:
                break
    unique = {}
    for launch in found:
        unique[launch.get("id")] = launch
    return list(unique.values())


def window_end(net, precision):
    moment = datetime.fromisoformat(net.replace("Z", "+00:00")).astimezone(timezone.utc)
    name = (precision or "").lower()
    quarter = re.fullmatch(r"quarter ([1-4])", name)
    if quarter:
        month = int(quarter.group(1)) * 3
        year = moment.year + (1 if month == 12 else 0)
        return datetime(year, 1 if month == 12 else month + 1, 1, tzinfo=timezone.utc)
    half = re.fullmatch(r"year half ([12])", name)
    if half:
        return datetime(moment.year + (0 if half.group(1) == "1" else 1), 7 if half.group(1) == "1" else 1, 1, tzinfo=timezone.utc)
    if name == "year":
        return datetime(moment.year + 1, 1, 1, tzinfo=timezone.utc)
    if name == "month":
        year = moment.year + (1 if moment.month == 12 else 0)
        return datetime(year, 1 if moment.month == 12 else moment.month + 1, 1, tzinfo=timezone.utc)
    if name in {"day", "none", ""}:
        return datetime(moment.year, moment.month, moment.day, tzinfo=timezone.utc) + timedelta(days=1)
    if name == "hour":
        return moment + timedelta(hours=1)
    return moment


def inclusive_day(end):
    return (end - timedelta(milliseconds=1)).date().isoformat()


def skip_string(text, index):
    quote = text[index]
    index += 1
    while index < len(text):
        if text[index] == "\\":
            index += 2
            continue
        if text[index] == quote:
            return index + 1
        index += 1
    raise ValueError("Catalog string did not end")


def parse_catalog(text):
    start = text.index("export const upcomingMissions")
    opening = text.index("{", start)
    depth = 0
    body = None
    missions = []
    arrays = {}
    index = opening
    object_start = None
    while index < len(text):
        char = text[index]
        if char in {"'", '"', "`"}:
            index = skip_string(text, index)
            continue
        if char == "{":
            depth += 1
            if depth == 2:
                object_start = index
            index += 1
            continue
        if char == "}":
            if depth == 2 and object_start is not None:
                chunk = text[object_start:index + 1]
                ident = re.search(r"\bid:\s*'([^']+)'", chunk)
                name = re.search(r"\bname:\s*'([^']+)'", chunk)
                until = re.search(r"\buntil:\s*'(\d{4}-\d{2}-\d{2})'", chunk)
                milestone = re.search(r"\bmilestone:\s*'([^']*)'", chunk)
                missions.append({
                    "body": body, "start": object_start, "end": index + 1, "id": ident.group(1) if ident else "",
                    "name": name.group(1) if name else "", "until": until.group(1) if until else "",
                    "milestone": milestone.group(1) if milestone else "",
                })
                object_start = None
            depth -= 1
            index += 1
            if depth == 0:
                return missions, arrays, index - 1
            continue
        if char == "]" and depth == 1 and body:
            arrays[body] = index
        if depth == 1 and char.isalpha():
            token = re.match(r"[A-Za-z]+", text[index:]).group(0)
            after = text[index + len(token):index + len(token) + 8]
            if after.lstrip().startswith(":"):
                body = token
            index += len(token)
            continue
        index += 1
    raise ValueError("Upcoming catalog could not be read")


def quoted(value):
    return "'" + value.replace("\\", "\\\\").replace("'", "\\'") + "'"


def mission_block(mission):
    return (
        "    {\n"
        f"      id: {quoted(mission['id'])}, name: {quoted(mission['name'])}, agency: {quoted(mission['agency'])},\n"
        f"      milestone: {quoted(mission['milestone'])},\n"
        f"      until: {quoted(mission['until'])},\n"
        f"      description: {quoted(mission['description'])},\n"
        f"      source: {quoted(mission['source'])},\n"
        "    },\n"
    )


def replace_until(chunk, day):
    if re.search(r"\buntil:\s*'[^']*'", chunk):
        return re.sub(r"\buntil:\s*'[^']*'", f"until: '{day}'", chunk, count=1)
    return re.sub(r"(milestone:\s*'[^']*',\n)", rf"\1      until: '{day}',\n", chunk, count=1)


def known_names(catalog):
    names = [mission["name"] for mission in catalog if mission["name"]]
    for path in KNOWN_LISTS:
        names.extend(re.findall(r"\bname:\s*'([^']+)'", path.read_text(encoding="utf-8")))
    return names


def same_mission(existing, candidate):
    def words(value):
        return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()
    right = words(candidate)
    left = words(existing)
    if len(left) >= 4 and left in right:
        return True
    acronym = re.search(r"\(([A-Za-z0-9-]{3,})\)", existing)
    return bool(acronym and re.search(rf"\b{re.escape(acronym.group(1).lower())}\b", right))


def destination(name, description):
    def hits(value):
        found = []
        for body, words in BODIES:
            if any(re.search(rf"\b{re.escape(word)}\b", value, re.I) for word in words):
                found.append(body)
        return found
    named = hits(name)
    if len(set(named)) == 1:
        return named[0]
    described = hits(description[:500])
    if not named and len(set(described)) == 1:
        return described[0]
    return None


def official_source(mission):
    pages = []
    for item in mission.get("info_urls") or []:
        url = item.get("url") or ""
        parts = urlsplit(url)
        host = parts.hostname or ""
        kind = ((item.get("type") or {}).get("name") or "")
        if parts.scheme != "https" or any(host == blocked or host.endswith("." + blocked) for blocked in BLOCKED_HOSTS):
            continue
        if kind and kind != "Official Page":
            continue
        pages.append(url)
    def rank(url):
        host = urlsplit(url).hostname or ""
        preferred = ("nasa.gov", "esa.int", "jaxa.jp", "isro.gov.in", "gov.cn", "jhuapl.edu")
        return min((index for index, domain in enumerate(preferred) if host == domain or host.endswith("." + domain)), default=len(preferred))
    return min(pages, key=rank) if pages else ""


def brief(text):
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= 420:
        return text
    sentence = text.rfind(". ", 0, 420)
    return text[:sentence + 1] if sentence >= 120 else text[:420].rstrip() + "…"


def milestone_label(net, precision):
    moment = datetime.fromisoformat(net.replace("Z", "+00:00")).astimezone(timezone.utc)
    name = (precision or "").lower()
    quarter = re.fullmatch(r"quarter ([1-4])", name)
    if quarter:
        return f"Planned · Q{quarter.group(1)} {moment.year} launch target"
    if name == "year half 1":
        return f"Planned · First half of {moment.year} launch target"
    if name == "year half 2":
        return f"Planned · Second half of {moment.year} launch target"
    if name == "year":
        return f"Planned · {moment.year} launch target"
    if name == "month":
        return f"Planned · {MONTHS[moment.month - 1]} {moment.year} launch target"
    if name in {"day", "hour", "minute", "second"}:
        return f"Planned · Launch targeted for {moment.day} {MONTHS[moment.month - 1]} {moment.year}"
    return f"Planned · {MONTHS[moment.month - 1]} {moment.year} launch target"


def agency_label(launch):
    names = []
    for agency in (launch.get("mission") or {}).get("agencies") or []:
        name = agency.get("abbrev") or agency.get("name")
        if name and name not in names:
            names.append(name)
    if names:
        return " / ".join(names[:3])
    provider = (launch.get("launch_service_provider") or {}).get("name")
    return provider or "See source"


def apply_edits(text, edits):
    for start, end, replacement in sorted(edits, key=lambda item: item[0], reverse=True):
        text = text[:start] + replacement + text[end:]
    return text


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()
    today = datetime.now(timezone.utc).date()
    original = CATALOG.read_text(encoding="utf-8")
    catalog, arrays, catalog_end = parse_catalog(original)
    if len([mission for mission in catalog if mission["id"]]) < 20:
        raise ValueError("Upcoming catalog could not be read")
    upcoming = pages("upcoming")
    added, removed, slipped, review = [], [], [], []
    edits = []
    new_bodies = {}
    taken_ids = {mission["id"] for mission in catalog if mission["id"]}
    names = known_names(catalog)

    for mission in catalog:
        if not mission["id"] or not mission["until"] or KEEP_MILESTONE.search(mission["milestone"]):
            continue
        matches = [launch for launch in upcoming if same_mission(mission["name"], (launch.get("mission") or {}).get("name") or launch.get("name") or "")]
        future = []
        for launch in matches:
            precision = (launch.get("net_precision") or {}).get("name") or ""
            end = window_end(launch["net"], precision)
            if end.date() > today:
                future.append(inclusive_day(end))
        if future:
            revised = max(future)
            if revised != mission["until"]:
                chunk = original[mission["start"]:mission["end"]]
                edits.append((mission["start"], mission["end"], replace_until(chunk, revised)))
                slipped.append(f"- {mission['name']} now lists {revised}.")
            continue
        if datetime.fromisoformat(mission["until"]).date() < today:
            start = mission["start"]
            line = original.rfind("\n", 0, start) + 1
            if original[line:start].strip() == "":
                start = line
            finish = mission["end"]
            while finish < len(original) and original[finish] in " \t":
                finish += 1
            if finish < len(original) and original[finish] == ",":
                finish += 1
            if finish < len(original) and original[finish] == "\n":
                finish += 1
            edits.append((start, finish, ""))
            removed.append(f"- {mission['name']} — the published window ended {mission['until']}.")

    for launch in upcoming:
        mission = launch.get("mission") or {}
        name = mission.get("name") or ""
        description = mission.get("description") or ""
        kind = (mission.get("type") or "").lower()
        if not name or SKIP_NAME.search(name) or SKIP_NAME.search(launch.get("name") or "") or kind not in SCIENCE:
            continue
        if any(same_mission(existing, name) for existing in names):
            continue
        precision = (launch.get("net_precision") or {}).get("name") or ""
        try:
            end = window_end(launch["net"], precision)
        except (TypeError, ValueError):
            review.append(f"- {name} — launch date could not be read.")
            continue
        if end <= datetime.now(timezone.utc):
            continue
        if not (mission.get("info_urls")) and launch.get("id"):
            time.sleep(1)
            launch = download(f"{API}{launch['id']}/?format=json&mode=detailed")
            mission = launch.get("mission") or mission
            description = mission.get("description") or description
        body = destination(name, description)
        source = official_source(mission)
        if not body or not source or len(description.strip()) < 40:
            review.append(f"- {name} — needs a destination, official page, or description before it can be added.")
            continue
        if len(added) >= 6:
            review.append("- Reached the six-mission limit for this run. Other launches remain eligible next month.")
            break
        ident = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:48]
        while ident in taken_ids:
            ident += "-2"
        taken_ids.add(ident)
        record = {
            "id": ident, "name": name, "agency": agency_label(launch), "milestone": milestone_label(launch["net"], precision),
            "until": inclusive_day(end), "description": brief(description), "source": source,
        }
        if body not in arrays:
            new_bodies.setdefault(body, []).append(record)
        else:
            edits.append((arrays[body], arrays[body], mission_block(record)))
        added.append(f"- [{name}]({source}) — {record['milestone']}.")
        names.append(name)

    for body, records in new_bodies.items():
        block = f"  {body}: [\n" + "".join(mission_block(record) for record in records) + "  ],\n"
        edits.append((catalog_end, catalog_end, block))

    updated = apply_edits(original, edits) if edits else original
    if updated != original and not args.dry_run:
        CATALOG.write_text(updated, encoding="utf-8")
    lines = ["## Upcoming mission check", "", f"Checked Launch Library on {today.isoformat()} against the Upcoming catalog.", ""]
    lines.extend([f"### Added ({len(added)})", "", *(added or ["No new missions to add."]), ""])
    lines.extend([f"### Removed after the published window ({len(removed)})", "", *(removed or ["No dated launch targets have passed."]), ""])
    if slipped:
        lines.extend(["### Updated dates", "", *slipped, ""])
    if review:
        lines.extend(["### Needs review", "", *review[:12], ""])
    summary = "\n".join(lines).rstrip() + "\n"
    print(summary)
    if args.report:
        args.report.write_text(summary, encoding="utf-8")
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with Path(os.environ["GITHUB_STEP_SUMMARY"]).open("a", encoding="utf-8") as report:
            report.write(summary)


if __name__ == "__main__":
    main()
