"""Find ESA SciFleet Solar Orbiter download files and license."""
from pathlib import Path
import json
import re
from urllib.request import Request, urlopen

UA = {"User-Agent": "SkyFrameObservatory/1.0"}
OUT = Path(__file__).resolve().parent / "scifleet"


def fetch(url: str) -> bytes:
    with urlopen(Request(url, headers=UA), timeout=60) as response:
        return response.read()


def try_url(url: str) -> None:
    try:
        data = fetch(url)
        print("OK", url, len(data), data[:80])
    except Exception as error:
        print("FAIL", url, type(error).__name__, error)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    index = fetch("https://scifleet.esa.int/assets/index.313b998d.js").decode("utf-8", "replace")
    (OUT / "index.js").write_text(index, encoding="utf-8")
    print("index.js", len(index))
    for pattern in (
        r"solar[_-]?orbiter",
        r"downloads",
        r"LICENSE",
        r"\.json",
        r"satellites",
        r"fname",
    ):
        hits = re.findall(r".{0,50}" + pattern + r".{0,80}", index, re.I)
        print("PATTERN", pattern, "count", len(hits))
        for hit in hits[:8]:
            print(" ", hit.replace("\n", " ")[:160])

    for url in (
        "https://scifleet.esa.int/LICENSE.txt",
        "https://scifleet.esa.int/downloads/",
        "https://scifleet.esa.int/downloads/solar_orbiter/",
        "https://scifleet.esa.int/downloads/solar-orbiter/",
        "https://scifleet.esa.int/data/models.json",
        "https://scifleet.esa.int/models.json",
        "https://scifleet.esa.int/assets/models.json",
    ):
        try_url(url)


if __name__ == "__main__":
    main()
