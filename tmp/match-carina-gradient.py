"""Match remaining Carina close-ups using edge structure."""
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy.signal import fftconvolve

ROOT = Path(__file__).resolve().parents[1]


def edges(image):
    gray = np.asarray(image.convert("L").filter(ImageFilter.GaussianBlur(radius=0.8)), dtype=np.float64)
    gy, gx = np.gradient(gray)
    return np.hypot(gx, gy)


def resize_f(array, size):
    return np.asarray(
        Image.fromarray(array.astype(np.float32), mode="F").resize(size, Image.Resampling.BILINEAR),
        dtype=np.float64,
    )


def ncc_map(image, template):
    th, tw = template.shape
    if th > image.shape[0] or tw > image.shape[1] or min(th, tw) < 20:
        return None
    t = template - template.mean()
    t_norm = np.sqrt((t * t).sum())
    if t_norm < 1e-6:
        return None
    ones = np.ones_like(t)
    corr = fftconvolve(image, t[::-1, ::-1], mode="valid")
    area = float(th * tw)
    sum_i = fftconvolve(image, ones, mode="valid")
    sum_i2 = fftconvolve(image * image, ones, mode="valid")
    var = np.maximum(sum_i2 - (sum_i * sum_i) / area, 1e-6)
    score = corr / (np.sqrt(var) * t_norm)
    y, x = np.unravel_index(np.argmax(score), score.shape)
    return float(score[y, x]), int(x), int(y), tw, th


parent_img = Image.open(ROOT / "tmp/carina-original.jpg").convert("RGB")
parent = edges(parent_img)
coarse_w = 1500
coarse_h = int(round(parent_img.size[1] * coarse_w / parent_img.size[0]))
coarse = resize_f(parent, (coarse_w, coarse_h))
factor = parent_img.size[0] / coarse_w
print("parent", parent_img.size, flush=True)

crops = {
    "roman-star-formation-comparison": ROOT / "tmp/roman-closeups/Roman-Carina-Cosmic-Cliffs-Close-Up.jpg",
    "roman-carina-background-galaxy": ROOT / "tmp/roman-closeups/Roman-Carina-Background-Galaxy.jpg",
    "roman-carina-embedded-stars": ROOT / "tmp/roman-closeups/Roman-Carina-Embedded-Stars.jpg",
}
only = sys.argv[1:]
if only:
    crops = {key: path for key, path in crops.items() if key in only}

for crop_id, path in crops.items():
    crop_img = Image.open(path).convert("RGB")
    crop = edges(crop_img)
    print(f"\n{crop_id} {crop_img.size}", flush=True)
    best = None
    for scale in np.geomspace(0.04, 0.8, 72):
        h = int(round(crop.shape[0] * scale / factor))
        w = int(round(crop.shape[1] * scale / factor))
        if h >= coarse.shape[0] or w >= coarse.shape[1] or min(h, w) < 18:
            continue
        found = ncc_map(coarse, resize_f(crop, (w, h)))
        if not found:
            continue
        score, x, y, tw, th = found
        if best is None or score > best[0]:
            best = (score, float(scale), x, y, tw, th)
            print(f"  coarse scale {scale:.4f} score {score:.3f} at {x},{y} size {tw}x{th}", flush=True)
    score, scale, x, y, tw, th = best
    x, y, tw, th = int(round(x * factor)), int(round(y * factor)), int(round(tw * factor)), int(round(th * factor))
    refined = (score, scale, x, y, tw, th)
    for scale2 in np.linspace(scale * 0.94, scale * 1.06, 17):
        h = int(round(crop.shape[0] * scale2))
        w = int(round(crop.shape[1] * scale2))
        if min(w, h) < 24 or h >= parent.shape[0] or w >= parent.shape[1]:
            continue
        pad = 30
        x0, y0 = max(0, x - pad), max(0, y - pad)
        x1 = min(parent.shape[1], x + tw + pad)
        y1 = min(parent.shape[0], y + th + pad)
        found = ncc_map(parent[y0:y1, x0:x1], resize_f(crop, (w, h)))
        if found and found[0] > refined[0]:
            refined = (found[0], float(scale2), x0 + found[1], y0 + found[2], found[3], found[4])
    score, scale, x, y, tw, th = refined
    print(f"REFINED score {score:.4f} scale {scale:.4f} box {x},{y} {tw}x{th}", flush=True)
    patch = parent_img.crop((x, y, min(parent_img.size[0], x + tw), min(parent_img.size[1], y + th)))
    patch = patch.resize((480, max(1, int(480 * patch.size[1] / max(1, patch.size[0])))))
    preview = crop_img.resize(patch.size)
    pair = Image.new("RGB", (patch.size[0] * 2 + 8, patch.size[1]))
    pair.paste(preview, (0, 0))
    pair.paste(patch, (patch.size[0] + 8, 0))
    pair.save(ROOT / "tmp/preview-crops" / f"edge-{crop_id}.jpg", quality=85)
