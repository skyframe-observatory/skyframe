from urllib.request import Request, urlopen

URLS = [
    "https://chandra.harvard.edu/photo/2026/winter/winter_oriona_lg.jpg",
    "https://chandra.harvard.edu/photo/2026/winter/winter_oriona.jpg",
    "https://chandra.harvard.edu/photo/2026/winter/winter_lg.jpg",
    "https://chandra.harvard.edu/photo/2026/doubleagn/doubleagn_xray_infrared_lg.jpg",
    "https://chandra.harvard.edu/photo/2026/sonify12/sonify12_rho_lg.jpg",
    "https://chandra.harvard.edu/photo/2026/sonify12/sonify12_carina_lg.jpg",
]
for url in URLS:
    try:
        with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=30) as response:
            blob = response.read(32)
            print(response.status, response.headers.get("Content-Type"), response.headers.get("Content-Length"), url)
    except Exception as error:
        print("FAIL", url, type(error).__name__, error)
