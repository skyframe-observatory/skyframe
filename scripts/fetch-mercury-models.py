"""Download public Mercury probe GLBs into public/mercury/probes/."""
from pathlib import Path
from urllib.request import urlretrieve

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "mercury" / "probes"
OUT.mkdir(parents=True, exist_ok=True)

NASA_RAW = "https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Models/"
MESSENGER = (
    "MErcury%20Surface%2C%20Space%20ENvironment%2C%20GEochemistry%2C%20and%20Ranging%20(MESSENGER)/"
    "MErcury%20Surface%2C%20Space%20ENvironment%2C%20GEochemistry%2C%20and%20Ranging%20(MESSENGER).glb"
)

# Official NASA GLB for MESSENGER. ESA Scifleet publishes BepiColombo as OBJ/FBX/etc
# (not GLB); no NASA GLB exists for Bepi or Mariner 10 as of this script.
CANDIDATES = {
    "messenger.glb": [NASA_RAW + MESSENGER],
}


def try_download(name: str, urls: list[str]) -> bool:
    path = OUT / name
    for url in urls:
        print("try", name, url)
        try:
            urlretrieve(url, path)
            size = path.stat().st_size
            if size < 500:
                path.unlink(missing_ok=True)
                print(" too small", size)
                continue
            print(" wrote", path, size)
            return True
        except Exception as exc:
            print(" fail", type(exc).__name__, exc)
    return False


def main():
    ok = True
    for name, urls in CANDIDATES.items():
        if not try_download(name, urls):
            ok = False
    if not ok:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
