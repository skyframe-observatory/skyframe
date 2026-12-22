"""Print Webb NGC 1672 alignment tags and compare the gallery preview."""
import importlib.util
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("gallery", ROOT / "scripts/refresh-telescope-gallery.py")
gallery = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gallery)

path = ROOT / "tmp/webb-ngc1672-official.png"
blob = path.read_bytes()
image = Image.open(path)
xmp = image.info.get("xmp") or image.info.get("XML:com.adobe.xmp")
tags = gallery.xmp_tags(blob, xmp)
for key in sorted(tags):
    if key.startswith("Spatial") or key in {"Credit", "Instrument", "Spectral.Bandpass", "ProposalID", "Date"}:
        print(f"{key}: {tags[key]}")
try:
    wcs = gallery.image_metadata(image, tags)
    print("wcs", wcs)
except Exception as error:
    print("wcs error", type(error).__name__, error)

official = image.convert("RGB")
local = Image.open(ROOT / "public/telescopes/webb-ngc1672-comparison.webp").convert("RGB")
resized = official.resize(local.size, Image.Resampling.LANCZOS)
diff = float(np.mean(np.abs(np.asarray(local, np.float32) - np.asarray(resized, np.float32))))
print("gallery", local.size, "mean abs", diff)
pair = Image.new("RGB", (local.size[0] * 2 + 8, local.size[1]), (255, 255, 255))
pair.paste(local, (0, 0))
pair.paste(resized, (local.size[0] + 8, 0))
pair.save(ROOT / "tmp/preview-crops/compare-webb-ngc1672.jpg", quality=86)
