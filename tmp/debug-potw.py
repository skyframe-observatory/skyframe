"""Show where the Hubble importer stops for potw2445a."""
import traceback
import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("hubble", ROOT / "scripts/add-hubble-gallery.py")
hubble = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hubble)
try:
    release = hubble.load_release("potw2445a")
    print("release", release["title"], release["image"].size, release["wcs"])
    print("credit", release["tags"].get("Credit"))
    print("released", release["released"])
except Exception:
    traceback.print_exc()
