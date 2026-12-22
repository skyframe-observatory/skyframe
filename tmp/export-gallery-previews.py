"""Export small JPEG previews of gallery-only telescope photos."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
out = ROOT / "tmp/preview-crops/gallery"
out.mkdir(parents=True, exist_ok=True)
ids = [
    "chandra-crab", "chandra-casa", "chandra-m16", "chandra-orion", "chandra-catspaw",
    "chandra-eyes", "chandra-gcenter", "chandra-batshadow",
    "euclid-horsehead", "euclid-perseus", "euclid-ic342", "euclid-ngc6822",
    "euclid-ngc6397", "euclid-abell2390", "euclid-ngc6744",
    "tess-first-light", "tess-south", "tess-comet", "tess-toi700", "tess-2022", "tess-northern-mosaic",
    "hubble-v838", "webb-sn1987a-spectroscopy", "webb-ngc1672-comparison", "webb-phangs-19",
]
for gid in ids:
    image = Image.open(ROOT / f"public/telescopes/{gid}.webp").convert("RGB")
    image.thumbnail((700, 700))
    image.save(out / f"{gid}.jpg", quality=82)
    print(gid, Image.open(ROOT / f"public/telescopes/{gid}.webp").size)
