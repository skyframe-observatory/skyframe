#!/usr/bin/env python3
"""Summarize what the telescope catalog covers and when it last changed.

    python scripts/catalog-coverage.py            # print the Markdown tables
    python scripts/catalog-coverage.py --write    # refresh the section in plan-files/ARCHIVE-WORKFLOW.md

The tables are derived from the catalog files, so they cannot drift from the data. The "catalog changed" date is
the last commit that touched the file, or the file's modification time outside a git checkout.
"""
import argparse
import json
import re
import subprocess
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / 'src' / 'telescopes' / 'telescope-observations.json'
ROMAN_DATA = ROOT / 'src' / 'telescopes' / 'roman-data.json'
ROMAN_COMPONENTS = ROOT / 'src' / 'telescopes' / 'roman-components.json'
ASSETS = ROOT / 'public' / 'telescopes'
DOC = ROOT / 'plan-files' / 'ARCHIVE-WORKFLOW.md'
START, END = '<!-- coverage:start -->', '<!-- coverage:end -->'
ORDER = ['roman', 'hubble', 'webb', 'chandra', 'euclid', 'tess', 'spitzer', 'kepler']
NAMES = {'roman': 'Roman', 'hubble': 'Hubble', 'webb': 'Webb', 'chandra': 'Chandra', 'euclid': 'Euclid', 'tess': 'TESS', 'spitzer': 'Spitzer', 'kepler': 'Kepler'}


def changed_on(path):
    try:
        result = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', str(path.relative_to(ROOT))], cwd=ROOT,
                                capture_output=True, text=True, check=True)
        if result.stdout.strip():
            return result.stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        pass
    return datetime.fromtimestamp(path.stat().st_mtime, timezone.utc).date().isoformat()


def render():
    catalog = json.loads(CATALOG.read_text(encoding='utf-8'))
    by_telescope = defaultdict(list)
    for item in catalog:
        by_telescope[item['telescope']].append(item)
    lines = ['| Telescope | Images | Earliest exposure (UTC) | Latest exposure (UTC) | With bundled preview | Detector previews | Distance known |',
             '| --- | ---: | --- | --- | ---: | ---: | ---: |']
    for key in ORDER:
        items = by_telescope.get(key, [])
        starts = sorted(item['reference']['start'][:10] for item in items)
        previews = sum((ASSETS / (item['id'] + '.webp')).exists() for item in items)
        lines.append('| {} | {} | {} | {} | {} | {} | {} |'.format(
            NAMES[key], len(items), starts[0] if starts else '', starts[-1] if starts else '', previews,
            sum(bool(item.get('detectorPreview')) for item in items),
            sum('distanceLy' in item for item in items)))
    lines.append('| **All** | **{}** | | | **{}** | **{}** | **{}** |'.format(
        len(catalog), sum((ASSETS / (item['id'] + '.webp')).exists() for item in catalog),
        sum(bool(item.get('detectorPreview')) for item in catalog), sum('distanceLy' in item for item in catalog)))
    lines += ['', 'Roman also has three mosaic releases that are defined in code rather than in the catalog file (Fornax A, '
              'Carina Nebula Complex, Large Magellanic Cloud), with these exposure-level records from the MAST Roman archive:', '',
              '| Mosaic | Program | Visits | Exposures | Latest visit end (UTC) |', '| --- | --- | ---: | ---: | --- |']
    roman = json.loads(ROMAN_DATA.read_text(encoding='utf-8'))
    components = json.loads(ROMAN_COMPONENTS.read_text(encoding='utf-8'))['observations']
    for key, label in (('fornax', 'Fornax A'), ('carina', 'Carina Nebula Complex'), ('lmc', 'Large Magellanic Cloud')):
        visits = roman['visits'][key]
        exposures = sum(len(visit['e']) for visit in components[key]['visits'].values())
        lines.append('| {} | {} | {} | {} | {} |'.format(
            label, components[key]['program'], len(visits), exposures, max(v['end'] for v in visits)[:19].replace('T', ' ')))
    lines += ['', 'Catalog file last changed: {}. Roman visit and footprint files last changed: {}.'.format(
        changed_on(CATALOG), changed_on(ROMAN_COMPONENTS))]
    return '\n'.join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--write', action='store_true', help='refresh the section in plan-files/ARCHIVE-WORKFLOW.md')
    args = parser.parse_args()
    text = render()
    if not args.write:
        print(text)
        return
    document = DOC.read_text(encoding='utf-8')
    if START not in document or END not in document:
        raise SystemExit('Add the {} and {} markers to {} first.'.format(START, END, DOC))
    pattern = re.compile(re.escape(START) + r'.*?' + re.escape(END), re.S)
    DOC.write_text(pattern.sub(lambda _: START + '\n' + text + '\n' + END, document), encoding='utf-8')
    print('updated', DOC)


if __name__ == '__main__':
    main()
