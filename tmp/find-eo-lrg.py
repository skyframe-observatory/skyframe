from urllib.request import Request, urlopen
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
pages = [
    "https://science.nasa.gov/earth/earth-observatory/pennsylvanias-grand-canyon/",
    "https://science.nasa.gov/earth/earth-observatory/anak-krakatau-rumbles-again/",
    "https://science.nasa.gov/earth/earth-observatory/powerful-storms-continue-to-prowl-the-pacific/",
    "https://science.nasa.gov/earth/earth-observatory/home-reef-adds-on/",
    "https://science.nasa.gov/earth/earth-observatory/auroras-dancing-in-the-night/",
    "https://science.nasa.gov/earth/earth-observatory/green-aurora-seen-from-the-space-station-1920/",
]
for page in pages:
    html = urlopen(Request(page, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90).read().decode("utf-8", "replace")
    print("PAGE", page)
    urls = sorted(set(re.findall(r"https://assets\.science\.nasa\.gov/[^\"'\s]+", html)))
    for url in urls:
        url = url.replace("&amp;", "&")
        if any(token in url.lower() for token in ("_lrg.", "pinecreek", "krakatau", "polo", "homereef", "iss006", "iss003", "aurora")):
            if "_th." not in url.lower():
                print(" ", url[:220])
