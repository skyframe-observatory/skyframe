import json
from urllib.request import Request, urlopen
from urllib.parse import urlencode

UA = {'User-Agent': 'SkyFrameObservatory/catalog-refresh'}


def get(url, limit=2_000_000):
    with urlopen(Request(url, headers=UA), timeout=40) as response:
        return response.read(limit).decode('utf-8', 'replace')


print('=== Chandra FTP ===')
for obsid in (1996, 1318, 3837, 352, 6714, 173, 144):
    last = str(obsid)[-1]
    url = f'https://cxc.cfa.harvard.edu/cdaftp/byobsid/{last}/{obsid}/primary/'
    try:
        html = get(url)
        names = [line for line in html.splitlines() if 'cntr_img' in line or 'evt2' in line or '.fits' in line]
        print(obsid, url, 'ok', len(html))
        for line in names[:12]:
            print(' ', line.strip()[:200])
    except Exception as error:
        print(obsid, 'FAIL', type(error).__name__, error)

print('=== Euclid IBE ===')
try:
    html = get('https://irsa.ipac.caltech.edu/ibe/data/euclid/q1/VIS/')
    print(html[:1500])
except Exception as error:
    print('euclid FAIL', error)

print('=== TESS MAST search sector 1 camera 1 ===')
payload = {
    'service': 'Mast.Caom.Filtered',
    'format': 'json',
    'pagesize': 20,
    'params': {
        'columns': '*',
        'filters': [
            {'paramName': 'obs_collection', 'values': ['TESS']},
            {'paramName': 'sequence_number', 'values': ['1']},
            {'paramName': 'dataproduct_type', 'values': ['image']},
        ],
    },
}
try:
    body = urlencode({'request': json.dumps(payload)}).encode()
    with urlopen(Request('https://mast.stsci.edu/api/v0/invoke', data=body, headers={**UA, 'Content-Type': 'application/x-www-form-urlencoded'}), timeout=40) as response:
        data = json.loads(response.read())
    rows = data.get('data') or []
    print('rows', len(rows))
    for row in rows[:8]:
        print({k: row.get(k) for k in ('obs_id', 'obsid', 't_min', 's_ra', 's_dec', 'instrument_name', 'filters', 'jpegURL', 'dataURL')})
except Exception as error:
    print('tess FAIL', error)
