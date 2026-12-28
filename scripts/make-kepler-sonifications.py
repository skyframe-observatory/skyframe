"""Turn Kepler light curves from MAST into short audio clips.

Each clip plays one observing quarter. The pitch follows the star's
brightness, so every transit is heard as a dip. Needs ffmpeg on the PATH.
"""
from __future__ import annotations

import re
import subprocess
import tempfile
import wave
from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen

import numpy as np
from astropy.io import fits

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "public" / "audio"
BASE = "https://archive.stsci.edu/pub/kepler/lightcurves/"
RATE = 44100
SECONDS = 24

# clip id -> (Kepler Input Catalog ID, quarter)
CLIPS = {
    "kepler-7-transits": (5780885, 3),
    "kepler-11-transits": (6541920, 3),
    "kepler-12-transits": (11804465, 3),
}


def get(url):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=120) as response:
        return response.read()


def light_curve(kepid, quarter):
    padded = f"{kepid:09d}"
    folder = f"{BASE}{padded[:4]}/{padded}/"
    names = sorted(set(re.findall(r'href="(kplr\d+-\d+_llc\.fits)"', get(folder).decode("utf-8", "replace"))))
    for name in names:
        with fits.open(BytesIO(get(folder + name))) as hdul:
            if hdul[0].header.get("QUARTER") != quarter:
                continue
            table = hdul[1].data
            time = np.array(table["TIME"], dtype=float)
            flux = np.array(table["PDCSAP_FLUX"], dtype=float)
            good = np.isfinite(time) & np.isfinite(flux) & (table["SAP_QUALITY"] == 0)
            return name, time[good], flux[good]
    raise SystemExit(f"No quarter {quarter} light curve for KIC {kepid}")


def render(time, flux):
    flux = flux / np.median(flux)
    low, high = np.percentile(flux, (0.5, 99.5))
    level = np.clip((flux - low) / (high - low), 0, 1)
    samples = RATE * SECONDS
    clock = np.linspace(time[0], time[-1], samples)
    curve = np.interp(clock, time, level)
    frequency = 220 * 2 ** (curve * 1.5)
    phase = 2 * np.pi * np.cumsum(frequency) / RATE
    tone = 0.7 * np.sin(phase) + 0.2 * np.sin(2 * phase) + 0.1 * np.sin(3 * phase)
    fade = np.minimum(1, np.minimum(np.arange(samples), samples - np.arange(samples)) / (RATE * 0.5))
    return (tone * fade * 0.35 * 32767).astype("<i2")


def main():
    for clip, (kepid, quarter) in CLIPS.items():
        name, time, flux = light_curve(kepid, quarter)
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "clip.wav"
            with wave.open(str(path), "wb") as output:
                output.setnchannels(1)
                output.setsampwidth(2)
                output.setframerate(RATE)
                output.writeframes(render(time, flux).tobytes())
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(path), "-b:a", "128k",
                            str(AUDIO / (clip + ".mp3"))], check=True)
        print(clip, name, f"{time[-1] - time[0]:.0f} days")


if __name__ == "__main__":
    main()
