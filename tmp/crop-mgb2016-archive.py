from pathlib import Path

from PIL import Image, ImageOps, ImageEnhance, ImageFilter

src = Path("public/telescopes/chandra-mg-b2016-obs-28141.webp")
image = Image.open(src).convert("L")
width, height = image.size
cx, cy = width // 2, height // 2
for half, name in ((40, "tight"), (24, "tighter")):
    crop = image.crop((cx - half, cy - half, cx + half, cy + half))
    stretched = ImageOps.autocontrast(crop.filter(ImageFilter.GaussianBlur(0.6)))
    stretched = ImageEnhance.Contrast(stretched).enhance(2.4)
    out = Path(f"tmp/mgb2016-archive-{name}.png")
    stretched.resize((480, 480), Image.Resampling.NEAREST).save(out)
    print(name, out)
