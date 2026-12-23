import re
import urllib.request

url = 'https://chandra.harvard.edu/photo/2007/kepler/more.html'
req = urllib.request.Request(url, headers={'User-Agent': 'SkyFrameObservatory/catalog-refresh'})
with urllib.request.urlopen(req, timeout=60) as response:
    html = response.read().decode('utf-8', 'replace')
print('bytes', len(html))
for match in re.findall(r'href="([^"]+)"', html):
    if any(token in match.lower() for token in ('jpg', 'jpeg', 'tif', 'ps', 'kepler')):
        print(match)
