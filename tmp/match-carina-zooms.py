"""Locate zoomed Carina close-ups on the mosaic preview with a high-pass match."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy.signal import fftconvolve

ROOT = Path(__file__).resolve().parents[1]


def highpass(image):
    blur = image.filter(ImageFilter.GaussianBlur(radius=1.4))
    sharp = np.asarray(image, dtype=np.float32) - np.asarray(blur, dtype=np.float32)
    return sharp


parent_img = Image.open(ROOT / "public/carina.jpg").convert("L")
parent = highpass(parent_img)
print("parent", parent.shape[1], parent.shape[0])

crops = [
    "roman-carina-jewel-box",
    "roman-star-formation-comparison",
    "roman-carina-active-jet",
    "roman-carina-background-galaxy",
    "roman-carina-planetary-nebula",
]


def ncc_map(image, template):
    th, tw = template.shape
    ih, iw = image.shape
    if th > ih or tw > iw or th < 16 or tw < 16:
        return None
    t = template - template.mean()
    t_norm = np.sqrt((t * t).sum())
    if t_norm < 1e-6:
        return None
    ones = np.ones_like(template)
    corr = fftconvolve(image, t[::-1, ::-1], mode="valid")
    area = float(th * tw)
    sum_i = fftconvolve(image, ones, mode="valid")
    sum_i2 = fftconvolve(image * image, ones, mode="valid")
    var = np.maximum(sum_i2 - (sum_i * sum_i) / area, 1e-6)
    score = corr / (np.sqrt(var) * t_norm)
    y, x = np.unravel_index(np.argmax(score), score.shape)
    return float(score[y, x]), int(x), int(y), tw, th


for crop_id in crops:
    crop_img = Image.open(ROOT / f"public/telescopes/{crop_id}.webp").convert("L")
    crop = highpass(crop_img)
    print(f"\n{crop_id} {crop.shape[1]}x{crop.shape[0]}")
    best = None
    for scale in np.geomspace(0.035, 0.45, 36):
        h = int(round(crop.shape[0] * scale))
        w = int(round(crop.shape[1] * scale))
        if h >= parent.shape[0] or w >= parent.shape[1] or min(h, w) < 18:
            continue
        small = np.asarray(
            Image.fromarray(crop).resize((w, h), Image.Resampling.BILINEAR),
            dtype=np.float32,
        )
        found = ncc_map(parent, small)
        if not found:
            continue
        score, x, y, tw, th = found
        if best is None or score > best[0]:
            best = (score, float(scale), x, y, tw, th)
            print(f"  scale {scale:.4f} score {score:.3f} at {x},{y} size {tw}x{th}")
    if not best:
        print("  no match")
        continue
    score, scale, x, y, tw, th = best
    refined = best
    for scale2 in np.linspace(scale * 0.92, scale * 1.08, 17):
        h = int(round(crop.shape[0] * scale2))
        w = int(round(crop.shape[1] * scale2))
        if h >= parent.shape[0] or w >= parent.shape[1] or min(w, h) < 16:
            continue
        small = np.asarray(
            Image.fromarray(crop).resize((w, h), Image.Resampling.BILINEAR),
            dtype=np.float32,
        )
        pad = 16
        x0 = max(0, x - pad)
        y0 = max(0, y - pad)
        x1 = min(parent.shape[1], x + tw + pad)
        y1 = min(parent.shape[0], y + th + pad)
        found = ncc_map(parent[y0:y1, x0:x1], small)
        if not found:
            continue
        score2, lx, ly, tw2, th2 = found
        if score2 > refined[0]:
            refined = (score2, float(scale2), x0 + lx, y0 + ly, tw2, th2)
    score, scale, x, y, tw, th = refined
    print(f"REFINED score {score:.4f} scale {scale:.4f} box {x},{y} {tw}x{th}")
    # Save the matched patch beside a resized close-up for a visual check.
    patch = parent_img.crop((x, y, x + tw, y + th)).resize((480, int(480 * th / tw)))
    preview = crop_img.resize(patch.size)
    pair = Image.new("L", (patch.size[0] * 2 + 8, patch.size[1]), 0)
    pair.paste(preview, (0, 0))
    pair.paste(patch, (patch.size[0] + 8, 0))
    out = ROOT / "tmp/preview-crops" / f"match-{crop_id}.jpg"
    pair.convert("RGB").save(out, quality=85)
    print("wrote", out.name)
