"""Cache Sun-centered ICRF state vectors for Voyager 1 and Voyager 2 from JPL Horizons.

Samples run from just after launch through 2032 so the observatory clock can place
each spacecraft, including dates after the page was built. Daily steps keep the
planetary bends. The same script saves the NASA pictures shown on those paths.
"""
import csv
from datetime import datetime, timedelta, timezone
from io import BytesIO
import json
from math import hypot, isfinite
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"
AU_KM = 149_597_870.7
CRAFT = (
    ("voyager-1", -31, "Voyager 1", "1977-09-06", "2032-01-01"),
    ("voyager-2", -32, "Voyager 2", "1977-08-21", "2032-01-01"),
)
# Page URL, or a direct image URL when the NASA page hosts one file.
PICTURES = (
    ("v1-earth-moon", "https://science.nasa.gov/photojournal/crescent-shaped-earth-and-moon/"),
    ("v1-jupiter", "https://science.nasa.gov/photojournal/jupiter-great-red-spot/"),
    ("v1-saturn", "https://science.nasa.gov/photojournal/full-disk-color-image-of-crescent-saturn-with-rings-and-ring-shadows/"),
    ("v1-pale-blue-dot", "https://science.nasa.gov/wp-content/uploads/2024/04/pale-blue-dot-revised.jpg"),
    ("v2-io", "https://science.nasa.gov/photojournal/io-crescent-with-plumes/"),
    ("v2-saturn", "https://science.nasa.gov/photojournal/saturn-and-its-ring-system/"),
    ("v2-uranus", "https://science.nasa.gov/photojournal/uranus-rings/"),
    ("v2-neptune", "https://science.nasa.gov/photojournal/neptune-full-disk-view/"),
    ("v2-triton", "https://science.nasa.gov/photojournal/voyagers-parting-shot-of-triton/"),
)
GALLERY = ROOT / "public" / "voyager"
USER_AGENT = "SkyFrameObservatory/1.0 (voyager trajectory cache)"


def get(url):
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=120) as response:
        return response.read()


def horizons_chunk(target, name, start, stop):
    params = dict(
        format="json", COMMAND=f"'{target}'", OBJ_DATA="'NO'", CENTER="'500@10'",
        START_TIME=f"'{start}'", STOP_TIME=f"'{stop}'", STEP_SIZE="'1 d'",
        EPHEM_TYPE="'VECTORS'", VEC_TABLE="'2'", REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'",
        TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_CORR="'NONE'",
    )
    data = json.loads(get(HORIZONS + "?" + urlencode(params)))
    result = data.get("result", "")
    match = re.search(r"Target body name: (.+?)\s+\{source: ([^}]+)\}", result)
    if not match or name.lower() not in match[1].lower() or "$$SOE" not in result:
        raise ValueError(f"{name}: unexpected Horizons reply: {result[-500:]}")
    header, samples = result.split("$$SOE", 1)
    if "ICRF" not in header or "KM-S" not in header or "Sun" not in header:
        raise ValueError(f"{name}: expected Sun-centered ICRF kilometers")
    rows = []
    for row in csv.reader(samples.split("$$EOE")[0].strip().splitlines(), skipinitialspace=True):
        epoch = datetime.strptime(row[1].strip().removeprefix("A.D. "), "%Y-%b-%d %H:%M:%S.%f")
        stamp = round(epoch.replace(tzinfo=timezone.utc).timestamp() * 1000)
        vector = [float(value) for value in row[2:8]]
        if len(vector) != 6 or not all(isfinite(value) for value in vector):
            raise ValueError(f"{name}: invalid state vector")
        rows.append((stamp, vector))
    if len(rows) < 30:
        raise ValueError(f"{name}: too few samples between {start} and {stop}")
    return match[2], rows


def cache_craft(key, target, name, start, stop):
    cursor = datetime.fromisoformat(start).replace(tzinfo=timezone.utc)
    end = datetime.fromisoformat(stop).replace(tzinfo=timezone.utc)
    solution = None
    by_epoch = {}
    while cursor < end:
        chunk_end = min(cursor + timedelta(days=365 * 4), end)
        label_start = cursor.strftime("%Y-%b-%d %H:%M")
        label_stop = chunk_end.strftime("%Y-%b-%d %H:%M")
        found, rows = horizons_chunk(target, name, label_start, label_stop)
        solution = found
        for stamp, vector in rows:
            by_epoch[stamp] = vector
        print(key, label_start, "to", label_stop, len(rows), flush=True)
        cursor = chunk_end
    stamps = sorted(by_epoch)
    gaps = [b - a for a, b in zip(stamps, stamps[1:])]
    if any(gap != 86_400_000 for gap in gaps):
        raise ValueError(f"{key}: samples are not daily")
    samples = [[stamp, *[round(value, 3) for value in by_epoch[stamp]]] for stamp in stamps]
    launch = samples[1]
    distance = hypot(*launch[1:4]) / AU_KM
    if not 0.9 < distance < 1.2:
        raise ValueError(f"{key}: early sample is {distance:.3f} AU from the Sun, expected about 1")
    now = datetime(2026, 12, 11, tzinfo=timezone.utc).timestamp() * 1000
    current = min(samples, key=lambda sample: abs(sample[0] - now))
    print(key, solution, len(samples),
          f"{hypot(*current[1:4]) / AU_KM:.2f} AU",
          f"{hypot(*current[4:7]):.3f} km/s", flush=True)
    path = ROOT / "src" / "scene" / "bodies" / f"{key}-ephemeris.json"
    path.write_text(json.dumps(samples, separators=(",", ":")) + "\n", encoding="utf-8")
    print("wrote", path, path.stat().st_size, flush=True)


def largest_jpeg(page_url):
    if page_url.lower().endswith((".jpg", ".jpeg")):
        return page_url
    html = get(page_url).decode("utf-8", "replace")
    links = re.findall(r"https://assets\.science\.nasa\.gov/content/dam/[^\"'\s>]+\.jpe?g", html, re.I)
    if not links:
        links = re.findall(r"https://science\.nasa\.gov/wp-content/uploads/[^\"'\s>]+\.jpe?g", html, re.I)
    if not links:
        raise ValueError(f"no JPEG on {page_url}")
    return links[0]


def save_picture(key, url):
    source = largest_jpeg(url)
    image = Image.open(BytesIO(get(source))).convert("RGB")
    GALLERY.mkdir(parents=True, exist_ok=True)
    for suffix, size, quality in ((".webp", 1600, 86), ("-thumb.webp", 420, 81)):
        copy = image.copy()
        copy.thumbnail((size, size), Image.Resampling.LANCZOS)
        copy.save(GALLERY / f"{key}{suffix}", "WEBP", quality=quality)
    print("picture", key, image.size, source, flush=True)


def main():
    for craft in CRAFT:
        cache_craft(*craft)
    for key, url in PICTURES:
        try:
            save_picture(key, url)
        except Exception as error:
            print("PICTURE FAILED", key, error, flush=True)


if __name__ == "__main__":
    main()
