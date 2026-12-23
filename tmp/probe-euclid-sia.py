from urllib.parse import urlencode
from urllib.request import Request, urlopen

UA = {'User-Agent': 'SkyFrameObservatory/catalog-refresh'}
params = {
    'COLLECTION': 'euclid_DpdVisCalibratedQuadFrame',
    'POS': 'CIRCLE,264.765,66.903,0.3',
    'MAXREC': '8',
}
url = 'https://irsa.ipac.caltech.edu/SIA?' + urlencode(params)
print(url)
with urlopen(Request(url, headers=UA), timeout=60) as response:
    text = response.read(200_000).decode('utf-8', 'replace')
print(text[:4000])
print('--- urls ---')
for token in text.replace('"', ' ').replace("'", ' ').split():
    if token.startswith('http') and ('fits' in token.lower() or 'euclid' in token.lower()):
        print(token[:300])
