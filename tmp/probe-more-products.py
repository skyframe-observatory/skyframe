from urllib.request import Request, urlopen

UA = {'User-Agent': 'SkyFrameObservatory/catalog-refresh'}


def get(url, limit=500_000):
    with urlopen(Request(url, headers=UA), timeout=40) as response:
        return response.read(limit).decode('utf-8', 'replace')


for obs in ('2681', '2682', '2704'):
    url = f'https://irsa.ipac.caltech.edu/ibe/data/euclid/q1/VIS/{obs}/'
    print('\n===', url)
    try:
        html = get(url)
        for line in html.splitlines():
            if 'EUC_VIS_SWL-DET' in line or 'href=' in line and '.fits' in line:
                print(line.strip()[:240])
    except Exception as error:
        print('FAIL', error)

print('\n=== TESS HEAD ===')
for name in [
    'tess2018212145942-s0001-1-2-0120-s_ffic.fits',
    'tess2018212145942-s0001-1-4-0120-s_ffic.fits',
    'tess2018212145942-s0001-2-1-0120-s_ffic.fits',
    'tess2018234235942-s0001-1-1-0120-s_ffic.fits',
]:
    url = 'https://mast.stsci.edu/api/v0.1/Download/file/?uri=mast:TESS/product/' + name
    try:
        with urlopen(Request(url, headers=UA, method='HEAD'), timeout=40) as response:
            print(response.status, response.headers.get('Content-Length'), name)
    except Exception as error:
        print('FAIL', name, error)
