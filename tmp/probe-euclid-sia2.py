from urllib.parse import urlencode
from urllib.request import Request, urlopen

UA = {'User-Agent': 'SkyFrameObservatory/catalog-refresh'}
queries = [
    'https://irsa.ipac.caltech.edu/SIA?' + urlencode({
        'COLLECTION': 'euclid_DpdVisCalibratedQuadFrame',
        'POS': '264.765,66.903',
        'SIZE': '0.3',
        'MAXREC': '5',
    }),
    'https://irsa.ipac.caltech.edu/SIA?' + urlencode({
        'collection': 'euclid_DpdVisCalibratedQuadFrame',
        'POS': 'CIRCLE 264.765 66.903 0.3',
        'MAXREC': '5',
        'RESPONSEFORMAT': 'votable',
    }),
    'https://irsa.ipac.caltech.edu/ibe/search/euclid/q1/VIS?' + urlencode({
        'POS': '264.765,66.903',
        'SIZE': '0.2',
    }),
]
for url in queries:
    print('\n===', url)
    try:
        with urlopen(Request(url, headers=UA), timeout=60) as response:
            text = response.read(80_000).decode('utf-8', 'replace')
        print(text[:1500])
    except Exception as error:
        print('FAIL', error)
