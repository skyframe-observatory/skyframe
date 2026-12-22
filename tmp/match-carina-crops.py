"""Locate Carina release close-ups on the published mosaic preview."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.signal import fftconvolve

ROOT = Path(__file__).resolve().parents[1]
parent = np.asarray(Image.open(ROOT / "public/carina.jpg").convert("L"), dtype=np.float32)
print("parent", parent.shape[1], parent.shape[0])

crops = [
    "roman-carina-clouds",
    "roman-carina-jewel-box",
    "roman-star-formation-comparison",
    "roman-carina-active-jet",
    "roman-carina-background-galaxy",
    "roman-carina-planetary-nebula",
]


def ncc_map(image, template):
    """Normalized cross-correlation. Returns (score, x, y) for the best placement."""
    th, tw = template.shape
    ih, iw = image.shape
    if th > ih or tw > iw or th < 12 or tw < 12:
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
    crop = np.asarray(Image.open(ROOT / f"public/telescopes/{crop_id}.webp").convert("L"), dtype=np.float32)
    print(f"\n{crop_id} {crop.shape[1]}x{crop.shape[0]}")
    best = None
    # Close-ups may be 1:1 crops of the preview, or resized crops of a smaller region.
    for scale in np.linspace(0.18, 1.05, 30):
        h = int(round(crop.shape[0] * scale))
        w = int(round(crop.shape[1] * scale))
        if h >= parent.shape[0] or w >= parent.shape[1]:
            continue
        small = np.asarray(
            Image.fromarray(crop.astype(np.uint8)).resize((w, h), Image.Resampling.BILINEAR),
            dtype=np.float32,
        )
        found = ncc_map(parent, small)
        if not found:
            continue
        score, x, y, tw, th = found
        if best is None or score > best[0]:
            best = (score, scale, x, y, tw, th)
            print(f"  scale {scale:.3f} score {score:.3f} at {x},{y} size {tw}x{th}")
    if not best:
        print("  no match")
        continue
    score, scale, x, y, tw, th = best
    # Refine scale and position around the coarse peak.
    refined = best
    for scale2 in np.linspace(max(0.12, scale - 0.04), scale + 0.04, 17):
        h = int(round(crop.shape[0] * scale2))
        w = int(round(crop.shape[1] * scale2))
        if h >= parent.shape[0] or w >= parent.shape[1] or w < 12 or h < 12:
            continue
        small = np.asarray(
            Image.fromarray(crop.astype(np.uint8)).resize((w, h), Image.Resampling.BILINEAR),
            dtype=np.float32,
        )
        # Search a window around the coarse location on a local cutout.
        pad = 12
        x0 = max(0, x - pad)
        y0 = max(0, y - pad)
        x1 = min(parent.shape[1], x + tw + pad)
        y1 = min(parent.shape[0], y + th + pad)
        local = parent[y0:y1, x0:x1]
        found = ncc_map(local, small)
        if not found:
            continue
        score2, lx, ly, tw2, th2 = found
        if score2 > refined[0]:
            refined = (score2, scale2, x0 + lx, y0 + ly, tw2, th2)
    score, scale, x, y, tw, th = refined
    print(f"REFINED score {score:.4f} scale {scale:.4f} box {x},{y} {tw}x{th}")
