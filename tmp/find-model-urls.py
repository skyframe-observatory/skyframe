from urllib.request import urlopen, Request
import re

pages = [
    "https://science.nasa.gov/resource/curiosity-rover-3d-model/",
    "https://science.nasa.gov/resource/maven-orbiter-3d-model/",
    "https://science.nasa.gov/3d-resources/mars-atmosphere-and-volatile-evolution-maven-b/",
    "https://science.nasa.gov/resource/curiosity-3d-model/",
    "https://mars.nasa.gov/gltf_embed/24584/",
]

for url in pages:
    req = Request(url, headers={"User-Agent": "Mozilla/5.0"})
    html = urlopen(req, timeout=60).read().decode("utf-8", "replace")
    print("PAGE", url)
    found = set()
    for pattern in [
        r"https?://[^\"'\s>]+\.(?:glb|gltf|zip)",
        r"/[^\s\"']+\.(?:glb|gltf)",
        r"https?://assets\.science\.nasa\.gov/[^\"'\s>]+",
        r"https?://mars\.nasa\.gov/[^\"'\s>]+\.(?:glb|gltf)",
    ]:
        for m in re.findall(pattern, html, re.I):
            if any(x in m.lower() for x in [".glb", ".gltf", "download", "model", "curiosity", "maven"]):
                found.add(m.split("?")[0][:250])
    for item in sorted(found):
        print(" ", item)
    print()
