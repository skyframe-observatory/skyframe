"""Download NASA 3D craft GLBs for flight overlays (prefer textured science assets)."""
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlretrieve

ROOT = Path(__file__).resolve().parents[1]
NASA = "https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/"
ASSETS = "https://assets.science.nasa.gov/content/dam/science/"

# dest relative to public/ → github path under NASA-3D-Resources
GLBS = {
    "lunar/probes/apollo-lm.glb": "3D Models/Apollo Lunar Module/Apollo Lunar Module.glb",
    "jupiter/probes/galileo.glb": "3D Models/Galileo/Galileo.glb",
    "jupiter/probes/ulysses.glb": "3D Models/Ulysses/Ulysses.glb",
    "mars/probes/perseverance.glb": "3D Models/Mars 2020 Perseverance Rover/Mars 2020 Perseverance Rover.glb",
    "mars/probes/opportunity.glb": "3D Models/Mars Exploration Rover - Opportunity (MER-B)/Mars Exploration Rover - Opportunity (MER-B).glb",
    "mars/probes/mro.glb": "3D Models/Mars Reconnaissance Orbiter (MRO) (A)/Mars Reconnaissance Orbiter (MRO) (A).glb",
    "mars/probes/odyssey.glb": "3D Models/Mars Odyssey/Mars Odyssey.glb",
    "mars/probes/dawn.glb": "3D Models/Dawn/Dawn.glb",
    "mars/probes/rosetta.glb": "3D Models/Rosetta/Rosetta.glb",
    "mars/probes/insight.glb": "3D Models/InSight Cruise Lander/InSight Cruise Lander (panels deployed).glb",
    "mars/probes/ingenuity.glb": "3D Models/Ingenuity Mars Helicopter/Ingenuity Mars Helicopter.glb",
    "venus/probes/magellan.glb": "3D Models/Magellan/Magellan.glb",
    "sun/probes/parker-solar-probe.glb": "3D Models/Parker Solar Probe/Parker Solar Probe.glb",
}

# Prefer Mars Science / CDS textured GLBs over print-oriented GitHub variants.
TEXTURED = {
    "jupiter/probes/europa-clipper.glb": ASSETS + "psd/solar/2023/09/c/clipper_spacecraft.glb",
    "mars/probes/curiosity.glb": ASSETS + "psd/mars/resources/gltf_files/24584_Curiosity_static.glb",
    "mars/probes/maven.glb": (
        ASSETS
        + "cds/3d/resources/model/mars-atmosphere-and-volatile-evolution-(maven)-(b)/"
        + quote("Mars Atmosphere and Volatile EvolutioN (MAVEN) (B).glb")
    ),
}


def download(url: str, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    print("get", path.name)
    urlretrieve(url, path)
    size = path.stat().st_size
    if size < 1000:
        path.unlink(missing_ok=True)
        raise RuntimeError(f"too small: {url}")
    print(" ", size, "bytes")


def main() -> None:
    for dest, url in TEXTURED.items():
        path = ROOT / "public" / dest
        if path.exists() and path.stat().st_size > 1000:
            print("skip", dest)
            continue
        download(url, path)
    for dest, rel in GLBS.items():
        path = ROOT / "public" / dest
        if path.exists() and path.stat().st_size > 1000:
            print("skip", dest)
            continue
        parts = rel.split("/")
        url = NASA + "/".join(quote(part) for part in parts)
        download(url, path)


if __name__ == "__main__":
    main()
