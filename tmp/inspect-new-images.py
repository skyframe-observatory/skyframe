from pathlib import Path

from PIL import Image

paths = [
    Path("public/small-bodies/hera/didymos-aligned.jpg"),
    Path("public/small-bodies/hera/didymos-low-phase.jpg"),
    Path("public/small-bodies/hera/didymos-shadow.jpg"),
    Path("public/planet-gallery/mars-singing-canyon.webp"),
    Path("public/planet-gallery/mars-idubi.webp"),
    Path("public/planet-gallery/mars-mafotini.webp"),
    Path("public/planet-gallery/mars-pumbe.webp"),
    Path("public/telescopes/webb-cats-head-nircam.webp"),
    Path("public/telescopes/webb-cats-head-miri.webp"),
    Path("public/telescopes/webb-carina-pne.webp"),
    Path("public/telescopes/webb-carina-protostar.webp"),
    Path("public/telescopes/webb-carina-globule.webp"),
    Path("public/telescopes/webb-carina-pillars.webp"),
    Path("public/telescopes/webb-ngc602-nircam.webp"),
    Path("public/telescopes/webb-ngc602-miri-crop.webp"),
    Path("public/telescopes/heic2614b.webp"),
    Path("public/telescopes/weic2624a.webp"),
    Path("public/telescopes/weic2622e.webp"),
    Path("public/telescopes/potm2612a.webp"),
    Path("public/telescopes/chandra-orion-a-winter.webp"),
    Path("public/telescopes/chandra-ngc2264-winter.webp"),
]
out = Path("tmp/inspect")
out.mkdir(exist_ok=True)
for path in paths:
    image = Image.open(path)
    extrema = image.convert("L").getextrema()
    print(f"{path.name:40s} {image.size} {image.mode} luma {extrema} bytes {path.stat().st_size}")
    preview = image.convert("RGB")
    preview.thumbnail((640, 640))
    preview.save(out / (path.stem + ".jpg"), quality=80)
