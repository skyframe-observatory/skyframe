"""Refresh and validate spacecraft predictions independently before a Pages build."""
import argparse
import csv
from datetime import datetime, timedelta, timezone
import json
from math import hypot, isfinite
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlencode
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'src/telescopes'
HORIZONS = 'https://ssd.jpl.nasa.gov/api/horizons.api'
TARGETS = {
    'hubble': (-48, '2 min', 120, 8, 6300, 7400),
    'webb': (-170, '6 h', 21600, 157, 900000, 2300000),
    'roman': (-211, '3 h', 10800, 32, 800000, 2400000),
    'chandra': (-151, '20 min', 1200, 10, 6500, 180000),
    'euclid': (-680, '6 h', 21600, 100, 750000, 2500000),
    'tess': (-95, '1 h', 3600, 50, 25000, 500000),
    'spitzer': (-79, '6 h', 21600, 100, 50_000_000, 450_000_000),
    'gaia': (-139479, '6 h', 21600, 100, 5_000_000, 250_000_000),
    'kepler': (-227, '6 h', 21600, 100, 50_000_000, 450_000_000),
}


def fetch_horizons(target, step, start, stop):
    params = dict(
        format='json', COMMAND=f"'{target}'", OBJ_DATA="'NO'", EPHEM_TYPE="'VECTORS'",
        CENTER="'500@399'", START_TIME=f"'{start}'", STOP_TIME=f"'{stop}'",
        STEP_SIZE=f"'{step}'", REF_PLANE="'FRAME'", REF_SYSTEM="'ICRF'",
        TIME_TYPE="'UT'", OUT_UNITS="'KM-S'", CSV_FORMAT="'YES'", VEC_TABLE="'2'",
    )
    with urlopen(HORIZONS + '?' + urlencode(params), timeout=60) as response:
        payload = json.load(response)
    result = payload.get('result', '')
    if '$$SOE' not in result or '$$EOE' not in result:
        raise ValueError(payload.get('error') or result.strip() or 'Horizons returned no vector table.')
    return result


def parse_vectors(result, target, seconds, min_range, max_range, now, previous_end):
    header, table = result.split('$$SOE', 1)
    header_checks = (
        rf'Target body name: .*\({re.escape(str(target))}\)',
        r'Center body name:\s*Earth \(399\)',
        r'Center-site name:\s*BODY CENTER',
        r'Reference frame\s*:\s*ICRF',
        r'Output units\s*:\s*KM-S',
        r'\bJDUT\s*,',
    )
    if not all(re.search(pattern, header) for pattern in header_checks):
        raise ValueError('Unexpected Horizons target, coordinate frame, units or time scale.')
    rows = []
    for fields in csv.reader(table.split('$$EOE', 1)[0].strip().splitlines()):
        jd = float(fields[0])
        values = [float(field) for field in fields[2:8]]
        if len(values) != 6 or not all(map(isfinite, values)) or not min_range < hypot(*values[:3]) < max_range:
            raise ValueError('Unexpected spacecraft state vector.')
        time = round((jd - 2440587.5) * 86400000)
        rows.append([time, *(round(value, 7) for value in values)])
    if len(rows) < 25 or any(abs(b[0] - a[0] - seconds * 1000) > 2 for a, b in zip(rows, rows[1:])):
        raise ValueError('Horizons samples are missing or out of order.')
    instant = now.timestamp() * 1000
    if not rows[0][0] <= instant < rows[-1][0] or rows[-1][0] < previous_end:
        raise ValueError('New samples do not cover the current time and existing end date.')
    return rows


def refresh_telescope(name, now, check):
    target, step, seconds, days, min_range, max_range = TARGETS[name]
    path, key = (DATA / 'roman-data.json', 'current') if name == 'roman' else (DATA / 'telescope-ephemerides.json', name)
    data = json.loads(path.read_text(encoding='utf-8'))
    previous = data[key]
    start = now.date()
    stop = start + timedelta(days=days)
    result = fetch_horizons(target, step, start, stop)
    samples = parse_vectors(result, target, seconds, min_range, max_range, now, previous[-1][0])
    if not check and samples != previous:
        data[key] = samples
        temporary = path.with_suffix('.tmp')
        temporary.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf-8')
        temporary.replace(path)
    end = datetime.fromtimestamp(samples[-1][0] / 1000, timezone.utc)
    return f'{len(samples)} samples through {end.isoformat()}'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Fetch and validate without saving.')
    args = parser.parse_args()
    status = []
    failed = 0
    now = datetime.now(timezone.utc)
    for name in ('iss', *TARGETS):
        try:
            if name == 'iss':
                command = [sys.executable, str(ROOT / 'scripts/refresh-iss-orbit.py')]
                if args.check:
                    command.append('--check')
                result = subprocess.run(command, capture_output=True, text=True, check=True)
                detail = result.stdout.strip().rstrip('.')
            else:
                detail = refresh_telescope(name, now, args.check)
            status.append(f'- {name.upper()}: {detail}')
        except (OSError, ValueError, KeyError, IndexError, subprocess.CalledProcessError) as error:
            failed += 1
            detail = (error.stderr or str(error)).strip().splitlines()[-1] if isinstance(error, subprocess.CalledProcessError) else ' '.join(str(error).split())
            status.append(f'- {name.upper()}: kept previous data ({detail[:400]})')
    summary = '\n'.join(status) + '\n'
    print(summary, end='')
    if summary_file := os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(summary_file, 'a', encoding='utf-8') as output:
            output.write('## Spacecraft trajectory refresh\n\n' + summary)
    return 1 if failed == len(status) or (args.check and failed) else 0


if __name__ == '__main__':
    sys.exit(main())
