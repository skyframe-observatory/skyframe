"""Cache Mariner 10's first Mercury flyby from the NAIF M10 SPK archive."""
from datetime import datetime, timezone
from math import hypot
from pathlib import Path
from urllib.request import urlretrieve

import spiceypy

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "missions" / "mercury" / "mercury-tracks.json"
SPK_URL = "https://naif.jpl.nasa.gov/pub/naif/M10/kernels/spk/M10_archive_1.bsp"
PCK_URL = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00010.tpc"
LSK_URL = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/lsk/naif0012.tls"
CACHE = ROOT / "scripts" / ".spice-cache"
START = datetime(1974, 3, 29, 20, 20, tzinfo=timezone.utc)
STOP = datetime(1974, 3, 29, 21, 15, tzinfo=timezone.utc)
STEP_S = 10
# Mercury mean radius km; closest approach was ~703 km altitude (~3143 km from center).
MIN_RANGE, MAX_RANGE = 3000, 4500


def download(url: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / Path(url).name
    if not path.exists() or path.stat().st_size < 1000:
        print("fetch", url)
        urlretrieve(url, path)
    return path


def main():
    spk, pck, lsk = map(download, (SPK_URL, PCK_URL, LSK_URL))
    spiceypy.kclear()
    spiceypy.furnsh(str(lsk))
    spiceypy.furnsh(str(pck))
    spiceypy.furnsh(str(spk))
    ids = [item for item in spiceypy.spkobj(str(spk))]
    print("spk bodies", ids)
    # M10 archive uses NAIF ID -76 (name may collide with MSL in modern pools).
    target = -76 if -76 in ids else next(item for item in ids if item < 0)
    # Archive includes Mercury barycenter (1), not Mercury body (199).
    center = 1 if 1 in ids else 199
    rows = []
    epochs = []
    cursor = START
    while cursor <= STOP:
        et = spiceypy.utc2et(cursor.strftime("%Y-%m-%dT%H:%M:%S"))
        state, _ = spiceypy.spkez(target, et, "J2000", "NONE", center)
        rows.append([round(float(value), 6) for value in state])
        epochs.append(int(cursor.timestamp() * 1000))
        cursor = datetime.fromtimestamp(cursor.timestamp() + STEP_S, timezone.utc)
    nearest = min(range(len(rows)), key=lambda index: hypot(*rows[index][:3]))
    closest = hypot(*rows[nearest][:3])
    if not MIN_RANGE < closest < MAX_RANGE:
        raise SystemExit(f"unexpected closest range {closest:.1f} km")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    import json
    payload = {
        "mariner-10-flyby-1": {
            "target": target,
            "solution": "NAIF M10_archive_1.bsp vs Mercury barycenter (1)",
            "start": epochs[0],
            "stepMs": STEP_S * 1000,
            "nearest": nearest,
            "samples": rows,
        }
    }
    OUT.write_text(json.dumps(payload, separators=(",", ":")) + "\n", encoding="utf-8")
    print(
        "wrote",
        OUT,
        "n=",
        len(rows),
        "nearest",
        datetime.fromtimestamp(epochs[nearest] / 1000, timezone.utc).isoformat(),
        f"{closest:.1f} km",
    )


if __name__ == "__main__":
    main()
