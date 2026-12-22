"""List links and credit lines on the Roman Carina close-up page."""
import re
import urllib.request

url = "https://science.nasa.gov/asset/roman/expanding-our-view-of-star-forming-regions/"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
html = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
(open("tmp/roman-closeup-page.html", "w", encoding="utf-8")).write(html)
print("len", len(html))
for match in re.findall(r'href="([^"]+)"', html):
    low = match.lower()
    if any(token in low for token in ("asset/roman", "carina", "jewel", "galaxy", "jet", "embedded", "cliff", "nebula")):
        print(match)
print("--- credit snippets ---")
for match in re.findall(r".{0,40}[Cc]redit.{0,180}", html):
    text = re.sub(r"<[^>]+>", " ", match)
    text = re.sub(r"\s+", " ", text).strip()
    if text:
        print(text[:220])
