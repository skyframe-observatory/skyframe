"""Refine Carina close-up boxes on the 6000 px mosaic and save overlays."""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
parent = np.asarray(Image.open(ROOT / "tmp/carina-original.jpg").convert("L"), dtype=np.float64)
parent_rgb = Image.open(ROOT / "tmp/carina-original.jpg").convert("RGB")
height, width = parent.shape

seeds = {
    "roman-star-formation-comparison": (2667, 2517, 509, 297),
    "roman-carina-jewel-box": (4317, 2723, 789, 444),
    "roman-carina-active-jet": (3557, 1990, 195, 110),
    "roman-carina-background-galaxy": (5617, 3296, 135, 76),
    "roman-carina-planetary-nebula": (1148, 2572, 332, 188),
}


def ncc(a, b):
    a = a - a.mean()
    b = b - b.mean()
    denom = np.sqrt((a * a).sum() * (b * b).sum())
    return float((a * b).sum() / denom) if denom else -1.0


out = ROOT / "tmp/preview-crops"
for gid, (x, y, w, h) in seeds.items():
    web = Image.open(ROOT / f"public/telescopes/{gid}.webp").convert("L")
    best = None
    for dw in range(-3, 4):
        for dh in range(-3, 4):
            ww, hh = w + dw, h + dh
            templ = np.asarray(web.resize((ww, hh), Image.Resampling.LANCZOS), dtype=np.float64)
            for dy in range(-3, 4):
                for dx in range(-3, 4):
                    xx, yy = x + dx, y + dy
                    if xx < 0 or yy < 0 or xx + ww > width or yy + hh > height:
                        continue
                    score = ncc(parent[yy : yy + hh, xx : xx + ww], templ)
                    if best is None or score > best[0]:
                        best = (score, xx, yy, ww, hh)
    score, xx, yy, ww, hh = best
    print(f"{gid} score {score:.4f} box {xx} {yy} {ww} {hh}", flush=True)
    crop = parent_rgb.crop((xx, yy, xx + ww, yy + hh)).resize(web.size, Image.Resampling.LANCZOS)
    web_rgb = Image.open(ROOT / f"public/telescopes/{gid}.webp").convert("RGB")
    pair = Image.new("RGB", (web.size[0] * 2 + 8, web.size[1]), (255, 255, 255))
    pair.paste(web_rgb, (0, 0))
    pair.paste(crop, (web.size[0] + 8, 0))
    pair.resize((1200, int(1200 * pair.size[1] / pair.size[0]))).save(out / f"final-{gid}.jpg", quality=86)
