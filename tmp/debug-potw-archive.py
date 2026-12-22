"""Time the NGC 1672 archive match and Hubble position lookup."""
import importlib.util
import time
import traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("hubble", ROOT / "scripts/add-hubble-gallery.py")
hubble = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hubble)

release = hubble.load_release("potw2445a")
print("loaded", release["image"].size, flush=True)
start = time.time()
try:
    matched = hubble.archive_reference("potw2445a", release["wcs"], release["tags"], release["released"])
    print("archive", matched, "in", round(time.time() - start, 1), "s", flush=True)
except Exception:
    print("archive failed after", round(time.time() - start, 1), "s", flush=True)
    traceback.print_exc()
    raise SystemExit(1)
start = time.time()
try:
    position = hubble.telescope_vector(matched[0][1])
    print("horizons", position, "in", round(time.time() - start, 1), "s", flush=True)
except Exception:
    print("horizons failed after", round(time.time() - start, 1), "s", flush=True)
    traceback.print_exc()
