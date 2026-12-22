"""Match Roman Carina close-ups onto the 6000 px official mosaic."""
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy.signal import fftconvolve

ROOT = Path(__file__).resolve().parents[1]
parent_img = Image.open(ROOT / "tmp/carina-original.jpg").convert("L")
print("parent", parent_img.size, flush=True)


def highpass(image):
    # These close-ups are crops of the same published mosaic, so brightness
    # itself is the matching signal. A light blur reduces JPEG noise.
    blur = image.filter(ImageFilter.GaussianBlur(radius=0.6))
    return np.asarray(blur, dtype=np.float64)


def resize_f(array, size):
    return np.asarray(
        Image.fromarray(array.astype(np.float32), mode="F").resize(size, Image.Resampling.BILINEAR),
        dtype=np.float64,
    )


def ncc_map(image, template):
    th, tw = template.shape
    ih, iw = image.shape
    if th > ih or tw > iw or min(th, tw) < 20:
        return None
    image = np.asarray(image, dtype=np.float64)
    t = np.asarray(template - template.mean(), dtype=np.float64)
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
    peak = float(score[y, x])
    if not np.isfinite(peak) or peak > 1.05:
        raise RuntimeError(f"NCC score {peak} is outside [-1, 1]")
    return peak, int(x), int(y), tw, th


parent_full = highpass(parent_img)
coarse_w = 1500
coarse_h = int(round(parent_img.size[1] * coarse_w / parent_img.size[0]))
parent_coarse = resize_f(parent_full, (coarse_w, coarse_h))
factor = parent_img.size[0] / coarse_w
print("coarse", coarse_w, coarse_h, "factor", factor, flush=True)

crops = {
    "control-carina-clouds": ROOT / "public/telescopes/roman-carina-clouds.webp",
    "roman-star-formation-comparison": ROOT / "tmp/roman-closeups/Roman-Carina-Cosmic-Cliffs-Close-Up.jpg",
    "roman-carina-jewel-box": ROOT / "tmp/roman-closeups/Carina-Little-Jewel-Box-Close-Up.jpg",
    "roman-carina-active-jet": ROOT / "tmp/roman-closeups/Roman-Carina-Star-with-Active-Jet.jpg",
    "roman-carina-background-galaxy": ROOT / "tmp/roman-closeups/Roman-Carina-Background-Galaxy.jpg",
    "roman-carina-planetary-nebula": ROOT / "tmp/roman-closeups/Roman-Carina-Planetary-Nebula.jpg",
    "roman-carina-embedded-stars": ROOT / "tmp/roman-closeups/Roman-Carina-Embedded-Stars.jpg",
}
only = sys.argv[1:] 
if only:
    crops = {key: path for key, path in crops.items() if key in only}

for crop_id, path in crops.items():
    crop_img = Image.open(path).convert("L")
    crop = highpass(crop_img)
    print(f"\n{crop_id} {crop_img.size}", flush=True)
    best = None
    for scale in np.geomspace(0.03, 3.2, 96):
        # Scale is close-up pixels to 6000-mosaic pixels. Coarse search uses the reduced mosaic.
        h = int(round(crop.shape[0] * scale / factor))
        w = int(round(crop.shape[1] * scale / factor))
        if h >= parent_coarse.shape[0] or w >= parent_coarse.shape[1] or min(h, w) < 18:
            continue
        found = ncc_map(parent_coarse, resize_f(crop, (w, h)))
        if not found:
            continue
        score, x, y, tw, th = found
        if best is None or score > best[0]:
            best = (score, float(scale), x, y, tw, th)
            print(f"  coarse scale {scale:.4f} score {score:.3f} at {x},{y} size {tw}x{th}", flush=True)
    if not best:
        print("  no match", flush=True)
        continue
    score, scale, x, y, tw, th = best
    # Map coarse box onto the 6000 px mosaic and refine.
    x = int(round(x * factor))
    y = int(round(y * factor))
    tw = int(round(tw * factor))
    th = int(round(th * factor))
    refined = (score, scale, x, y, tw, th)
    for scale2 in np.linspace(scale * 0.94, scale * 1.06, 25):
        h = int(round(crop.shape[0] * scale2))
        w = int(round(crop.shape[1] * scale2))
        if min(w, h) < 24 or h >= parent_full.shape[0] or w >= parent_full.shape[1]:
            continue
        pad = 28
        x0, y0 = max(0, x - pad), max(0, y - pad)
        x1 = min(parent_full.shape[1], x + tw + pad)
        y1 = min(parent_full.shape[0], y + th + pad)
        found = ncc_map(parent_full[y0:y1, x0:x1], resize_f(crop, (w, h)))
        if not found:
            continue
        score2, lx, ly, tw2, th2 = found
        if score2 > refined[0]:
            refined = (score2, float(scale2), x0 + lx, y0 + ly, tw2, th2)
    score, scale, x, y, tw, th = refined
    print(f"REFINED score {score:.4f} scale {scale:.4f} box {x},{y} {tw}x{th}", flush=True)
    right = min(parent_img.size[0], x + tw)
    bottom = min(parent_img.size[1], y + th)
    patch = parent_img.crop((max(0, x), max(0, y), right, bottom))
    if patch.size[0] < 2 or patch.size[1] < 2:
        print("  empty patch", flush=True)
        continue
    patch = patch.resize((420, max(1, int(420 * patch.size[1] / patch.size[0]))))
    preview = crop_img.resize(patch.size)
    pair = Image.new("RGB", (patch.size[0] * 2 + 8, patch.size[1]), (0, 0, 0))
    pair.paste(preview.convert("RGB"), (0, 0))
    pair.paste(patch.convert("RGB"), (patch.size[0] + 8, 0))
    pair.save(ROOT / "tmp/preview-crops" / f"match6000-{crop_id}.jpg", quality=85)
    print("wrote", crop_id, flush=True)
