"""List official image links on the Roman Carina close-up release page."""
from html.parser import HTMLParser
from urllib.request import Request, urlopen

URL = "https://science.nasa.gov/asset/roman/expanding-our-view-of-star-forming-regions/"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.meta = {}

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag in ("a", "img", "source") and (attrs.get("href") or attrs.get("src") or attrs.get("srcset")):
            self.links.append((tag, attrs.get("href") or attrs.get("src") or "", attrs.get("srcset") or "", attrs.get("alt") or ""))
        if tag == "meta" and attrs.get("content"):
            key = attrs.get("property") or attrs.get("name")
            self.meta[key] = attrs["content"]


request = Request(URL, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"})
html = urlopen(request, timeout=40).read().decode("utf-8", "replace")
page = Page()
page.feed(html)
print("og:image", page.meta.get("og:image"))
print("bytes", len(html))
seen = set()
for tag, href, srcset, alt in page.links:
    blob = " ".join(part for part in (href, srcset) if part)
    if "assets.science.nasa.gov" not in blob and "stsci" not in blob.lower():
        continue
    key = (tag, blob[:300], alt)
    if key in seen:
        continue
    seen.add(key)
    print(tag, alt[:80], blob[:400])
