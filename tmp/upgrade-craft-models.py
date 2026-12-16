"""Replace print-STL craft with NASA's highest-quality textured GLBs where available."""
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlretrieve
import json
import struct

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"

DOWNLOADS = {
    "mars/probes/curiosity.glb": (
        "https://assets.science.nasa.gov/content/dam/science/psd/mars/resources/gltf_files/24584_Curiosity_static.glb"
    ),
    "mars/probes/maven.glb": (
        "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/"
        "mars-atmosphere-and-volatile-evolution-(maven)-(b)/"
        + quote("Mars Atmosphere and Volatile EvolutioN (MAVEN) (B).glb")
    ),
}


def inspect_glb(path: Path):
    data = path.read_bytes()
    chunk_len, _ = struct.unpack_from("<II", data, 12)
    js = json.loads(data[20 : 20 + chunk_len])
    return {
        "kb": round(path.stat().st_size / 1024, 1),
        "materials": len(js.get("materials", [])),
        "images": len(js.get("images", [])),
        "textures": len(js.get("textures", [])),
    }


def main() -> None:
    for dest, url in DOWNLOADS.items():
        out = PUBLIC / dest
        backup = out.with_suffix(out.suffix + ".bak")
        print("download", dest)
        urlretrieve(url, out)
        info = inspect_glb(out)
        print(" ", info)
        if info["kb"] < 100:
            raise SystemError(f"too small: {dest}")
        if dest.endswith("curiosity.glb") and info["images"] < 1:
            raise SystemError("Curiosity download lacks textures")
        if dest.endswith("maven.glb") and info["images"] < 1:
            raise SystemError("MAVEN download lacks textures")
        if backup.exists():
            backup.unlink()
    print("done")


if __name__ == "__main__":
    main()
