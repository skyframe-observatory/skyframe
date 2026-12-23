import json
from pathlib import Path

c = json.loads(Path('src/telescopes/roman-components.json').read_text(encoding='utf-8'))
carina = c['observations']['carina']
print('carina keys', list(carina.keys()))
print('releaseFilters', carina.get('releaseFilters'))
visits = carina['visits']
print('visits type', type(visits).__name__, 'len', len(visits) if hasattr(visits, '__len__') else None)
if isinstance(visits, dict):
    sample_key = next(iter(visits))
    sample = visits[sample_key]
    print('sample key', sample_key)
    print('sample type', type(sample).__name__)
    if isinstance(sample, dict):
        print('sample keys', list(sample.keys()))
        print('sample', {k: sample[k] for k in sample if k != 'footprints' and k != 'detectors'})
    unused = [(k, v.get('filter'), v.get('release')) for k, v in visits.items() if isinstance(v, dict) and v.get('release') is False]
    print('unused visits', unused)
    filters = sorted({v.get('filter') for v in visits.values() if isinstance(v, dict)})
    print('filters', filters)
elif isinstance(visits, list) and visits:
    print('first', visits[0] if not isinstance(visits[0], dict) else {k: visits[0][k] for k in visits[0] if k not in ('footprints', 'detectors')})
