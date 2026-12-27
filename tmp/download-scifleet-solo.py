"""Download ESA SciFleet Solar Orbiter model files."""
from pathlib import Path
import re
from urllib.request import Request, urlopen

UA = {"User-Agent": "SkyFrameObservatory/1.0"}
OUT = Path(__file__).resolve().parent / "solar-orbiter-scifleet"
BASE = "https://scifleet.esa.int/downloads/solar_orbiter/"


def fetch(url: str) -> bytes:
    with urlopen(Request(url, headers=UA), timeout=120) as response:
        return response.read()


def main() -> None:
    OUT.mkdir(exist_ok=True)
    html = fetch(BASE).decode("utf-8", "replace")
    names = re.findall(r'href="([^"]+)"', html)
    print("files:")
    for name in names:
        if name in ("../", "/downloads/") or name.startswith("?"):
            continue
        print(" ", name)
        if name.endswith("/"):
            continue
        dest = OUT / name
        if dest.exists() and dest.stat().st_size > 1000:
            print("   skip", dest.stat().st_size)
            continue
        data = fetch(BASE + name)
        dest.write_bytes(data)
        print("   wrote", dest.stat().st_size)

    for url in (
        "https://scifleet.esa.int/LICENSE.txt",
        "https://scifleet.esa.int/assets/LICENSE.txt",
        "https://scifleet.esa.int/data/LICENSE.txt",
        "https://www.esa.int/ESA_Multimedia/Terms_and_conditions_of_use_of_images_and_videos_available_on_the_esa_website",
    ):
        try:
            data = fetch(url)
            print("LICENSE OK", url, len(data))
            print(data[:500])
        except Exception as error:
            print("LICENSE FAIL", url, error)


if __name__ == "__main__":
    main()
