#!/usr/bin/env python3
"""Report how much data the site ships, so we know when to move some of it elsewhere.

    python scripts/data-size-report.py            # sizes by folder, by file type, and the largest files
    python scripts/data-size-report.py --top 40   # list more of the largest files
    python scripts/data-size-report.py --visit-mb 5   # change the typical transfer per visit used in the traffic estimate

It reads the files git tracks under public/ (these are copied into the published site as they are) and the data
files under src/ (these are bundled into the JavaScript). If a production build exists in dist/, it also reports
what was actually published and the compressed size of each script. Run `npm run build` first for that part.

The limits come from plan-files/PERFORMANCE.md: GitHub Pages caps the published site at 1 GB and soft-limits
bandwidth at 100 GB a month. MOVE_AT is the point where that file says to revisit separate media hosting.
"""
import argparse
import gzip
import subprocess
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MB = 1024 * 1024
GB = 1024 * MB
PAGES_CAP = 1 * GB          # published-site cap on GitHub Pages
MOVE_AT = 750 * MB          # revisit separate media hosting at this size
BANDWIDTH_SOFT = 100 * GB   # soft monthly bandwidth limit on GitHub Pages

KINDS = {
    '3D models': {'.glb', '.gltf', '.bin', '.obj', '.fbx', '.stl', '.ktx2'},
    'Images': {'.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg', '.tif', '.tiff', '.ktx'},
    'Video': {'.mp4', '.webm', '.mov', '.m4v'},
    'Audio': {'.mp3', '.ogg', '.wav', '.m4a', '.flac', '.opus'},
    'Data (JSON, text)': {'.json', '.csv', '.txt', '.xml', '.md'},
}
# Files that git tracks but that are not content: they never ship, so they are left out of the totals.
SKIP_PARTS = {'__pycache__', 'node_modules'}


def kind_of(path):
    suffix = path.suffix.lower()
    for name, suffixes in KINDS.items():
        if suffix in suffixes:
            return name
    return 'Other'


def tracked_files(folder):
    """Files git tracks under a folder, or every file there outside a git checkout."""
    try:
        out = subprocess.run(['git', 'ls-files', '-z', '--', folder], cwd=ROOT, capture_output=True, check=True).stdout
        names = [n for n in out.decode('utf-8', 'replace').split('\0') if n]
        paths = [ROOT / n for n in names]
    except (OSError, subprocess.CalledProcessError):
        paths = [p for p in (ROOT / folder).rglob('*') if p.is_file()]
    return [p for p in paths if p.is_file() and not SKIP_PARTS.intersection(p.parts)]


def size_text(size):
    if size >= GB:
        return f'{size / GB:.2f} GB'
    if size >= MB:
        return f'{size / MB:.1f} MB'
    return f'{size / 1024:.0f} KB'


def table(rows, headers, widths):
    line = '  '.join(h.ljust(w) if i == 0 else h.rjust(w) for i, (h, w) in enumerate(zip(headers, widths)))
    print(line)
    print('  '.join('-' * w for w in widths))
    for row in rows:
        print('  '.join(str(c).ljust(w) if i == 0 else str(c).rjust(w) for i, (c, w) in enumerate(zip(row, widths))))


def group(files, key):
    sizes, counts = defaultdict(int), defaultdict(int)
    for path in files:
        k = key(path)
        sizes[k] += path.stat().st_size
        counts[k] += 1
    return sizes, counts


def print_groups(title, files, key, total):
    print(f'\n{title}')
    sizes, counts = group(files, key)
    rows = [(name, counts[name], size_text(size), f'{size / total * 100:.0f}%' if total else '0%')
            for name, size in sorted(sizes.items(), key=lambda item: -item[1])]
    table(rows, ('', 'files', 'size', 'share'), (34, 6, 10, 6))


def status(size):
    if size >= PAGES_CAP:
        return 'OVER the 1 GB Pages cap'
    if size >= MOVE_AT:
        return 'past the 750 MB point to move media elsewhere'
    return f'{size_text(MOVE_AT - size)} of room before the 750 MB point to move media elsewhere'


def dist_report(top):
    dist = ROOT / 'dist'
    if not dist.is_dir():
        print('\nPublished build (dist/): not found. Run `npm run build` to include this section.')
        return
    everything = [p for p in dist.rglob('*') if p.is_file()]
    files = [p for p in everything if 'node_modules' not in p.relative_to(dist).parts]
    stray = sum(p.stat().st_size for p in everything) - sum(p.stat().st_size for p in files)
    total = sum(p.stat().st_size for p in files)
    print(f'\nPublished build (dist/): {size_text(total)} in {len(files)} files')
    print(f'  Against the 1 GB Pages cap: {total / PAGES_CAP * 100:.0f}% used, {status(total)}.')
    if stray:
        print(f'  Left out: {size_text(stray)} of node_modules copied into dist/. That comes from an untracked '
              f'public/node_modules folder on this machine; the deploy build does not have it.')
    scripts = sorted((p for p in files if p.suffix in ('.js', '.css')), key=lambda p: -p.stat().st_size)
    rows = []
    for path in scripts[:top]:
        raw = path.read_bytes()
        rows.append((path.relative_to(dist).as_posix(), size_text(len(raw)), size_text(len(gzip.compress(raw, 6)))))
    print('\nLargest scripts and styles, raw and gzip (gzip is what a visitor downloads)')
    table(rows, ('', 'raw', 'gzip'), (46, 10, 10))


def main():
    parser = argparse.ArgumentParser(description='Report how much data the site ships.')
    parser.add_argument('--top', type=int, default=15, help='how many of the largest files to list (default 15)')
    parser.add_argument('--visit-mb', type=float, default=3.5,
                        help='typical transfer per visit in MB for the traffic estimate (default 3.5, the lab phone profile)')
    args = parser.parse_args()

    public = tracked_files('public')
    src_data = [p for p in tracked_files('src') if p.suffix.lower() in KINDS['Data (JSON, text)']]
    public_total = sum(p.stat().st_size for p in public)
    data_total = sum(p.stat().st_size for p in src_data)

    print('Data size report (sizes are on disk, before compression)')
    print(f'\npublic/ (copied into the published site as is): {size_text(public_total)} in {len(public)} files')
    print(f'  Against the 1 GB Pages cap: {public_total / PAGES_CAP * 100:.0f}% used, {status(public_total)}.')

    print_groups('public/ by folder', public, lambda p: p.relative_to(ROOT / 'public').parts[0]
                 if len(p.relative_to(ROOT / 'public').parts) > 1 else '(top level)', public_total)
    print_groups('public/ by file type', public, kind_of, public_total)

    print(f'\nLargest {args.top} files in public/')
    biggest = sorted(public, key=lambda p: -p.stat().st_size)[:args.top]
    table([(p.relative_to(ROOT).as_posix(), size_text(p.stat().st_size)) for p in biggest], ('', 'size'), (70, 10))

    print(f'\nsrc/ data files (bundled into the scripts, so they add to every visit unless loaded lazily): '
          f'{size_text(data_total)} in {len(src_data)} files')
    biggest_data = sorted(src_data, key=lambda p: -p.stat().st_size)[:min(args.top, 10)]
    table([(p.relative_to(ROOT).as_posix(), size_text(p.stat().st_size)) for p in biggest_data], ('', 'size'), (70, 10))

    dist_report(min(args.top, 10))

    visits = BANDWIDTH_SOFT / (args.visit_mb * MB)
    print(f'\nTraffic: at about {args.visit_mb:g} MB per visit, the 100 GB monthly soft limit allows roughly '
          f'{visits:,.0f} visits a month. Heavier models and videos only load when someone opens them.')
    print('\nIf something has to move, move the largest folder or type above first (usually models or video),')
    print('and keep catalogs, trajectories, and the app itself where they are.')


if __name__ == '__main__':
    main()
