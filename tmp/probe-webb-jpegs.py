from urllib.request import Request, urlopen

urls = [
    "https://cdn.esawebb.org/archives/images/publicationjpg/potm2611a.jpg",
    "https://cdn.esawebb.org/archives/images/large/potm2611b.jpg",
    "https://cdn.esawebb.org/archives/images/large/potm2611c.jpg",
    "https://cdn.esawebb.org/archives/images/large/potm2611d.jpg",
    "https://cdn.esawebb.org/archives/images/large/potm2611e.jpg",
    "https://cdn.esawebb.org/archives/images/publicationjpg/potm2610a.jpg",
    "https://cdn.esawebb.org/archives/images/large/potm2612b.jpg",
    "https://cdn.esawebb.org/archives/images/large/potm2612c.jpg",
    "https://cdn.esawebb.org/archives/images/large/weic2622d.jpg",
    "https://cdn.esawebb.org/archives/images/publicationjpg/weic2622c.jpg",
]
for url in urls:
    try:
        with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}, method="HEAD"), timeout=30) as response:
            print(response.status, response.headers.get("Content-Length"), url)
    except Exception as error:
        print("FAIL", type(error).__name__, error, url)
