"""Check whether unframed gallery sources publish sky alignment."""
from io import BytesIO
from urllib.request import Request, urlopen

from PIL import Image

CANDIDATES = {
    "hubble-arp273": "https://science.nasa.gov/image-detail/46646118205-6b0b936128-o/",
    "hubble-v838": "https://science.nasa.gov/asset/hubble/light-echo-from-star-v838-monocerotis/",
    "hubble-ngc1672": "https://science.nasa.gov/missions/hubble/hubble-captures-a-galaxy-with-many-lights/",
    "webb-ngc1672": "https://science.nasa.gov/asset/webb/webb-and-hubbles-views-of-spiral-galaxy-ngc-1672/",
    "euclid-horsehead": "https://www.esa.int/Science_Exploration/Space_Science/Euclid/Euclid_s_view_of_the_Horsehead_Nebula",
}


def get(url, limit=8 * 1024 ** 2):
    request = Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"})
    with urlopen(request, timeout=40) as response:
        return response.geturl(), response.read(limit)


for name, url in CANDIDATES.items():
    print("\n==", name, url)
    try:
        final, blob = get(url)
    except Exception as error:
        print(" page failed", error)
        continue
    text = blob.decode("utf-8", "replace")
    print(" final", final, "bytes", len(blob))
    for needle in ("og:image", "Spatial.ReferenceValue", "Credit", "esahubble.org/images"):
        print(" ", needle, needle.lower() in text.lower())
    # Print a few image URLs.
    import re
    urls = re.findall(r"https://[^\"']+\.(?:jpg|jpeg|png)", text, flags=re.I)
    for item in list(dict.fromkeys(urls))[:8]:
        print("  img", item[:180])
