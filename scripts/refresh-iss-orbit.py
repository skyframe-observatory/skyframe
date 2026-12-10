"""Refresh the bundled ISS orbit from NASA/JSC's public CCSDS OEM feed."""
import argparse
from datetime import datetime, timezone
import json
from math import hypot, isfinite
from pathlib import Path
from urllib.request import urlopen

SOURCE = 'https://nasa-public-data.s3.amazonaws.com/iss-coords/current/ISS_OEM/ISS.OEM_J2K_EPH.txt'
DESTINATION = Path(__file__).resolve().parents[1] / 'src/telescopes/iss-orbit.json'


def epoch(value):
    return round(datetime.fromisoformat(value).replace(tzinfo=timezone.utc).timestamp() * 1000)


def parse_oem(text):
    rows = {}
    meta = {}
    in_meta = False
    for line in text.splitlines():
        if line == 'META_START':
            meta = {}
            in_meta = True
        elif line == 'META_STOP':
            if (meta.get('OBJECT_ID'), meta.get('REF_FRAME'), meta.get('TIME_SYSTEM'), meta.get('CENTER_NAME')) != (
                '1998-067-A', 'EME2000', 'UTC', 'Earth'
            ):
                raise ValueError('Expected an Earth-centered EME2000 ISS trajectory in UTC.')
            start = epoch(meta.get('USEABLE_START_TIME', meta['START_TIME']))
            stop = epoch(meta.get('USEABLE_STOP_TIME', meta['STOP_TIME']))
            in_meta = False
        elif in_meta and '=' in line:
            key, value = line.split('=', 1)
            meta[key.strip()] = value.strip()
        elif line[:4].isdigit() and line[4:5] == '-' and len(line.split()) == 7:
            stamp, *vector = line.split()
            time = epoch(stamp)
            if not meta or in_meta or not start <= time <= stop:
                continue
            state = [float(value) for value in vector]
            if not all(map(isfinite, state)) or not 6500 < hypot(*state[:3]) < 7100 or not 7 < hypot(*state[3:]) < 8.5:
                raise ValueError(f'Unphysical ISS state vector at {stamp}.')
            rows[time] = [time, *(round(value, 7) for value in state)]

    samples = [rows[time] for time in sorted(rows)]
    if len(samples) < 25 or any(b[0] - a[0] > 300_000 for a, b in zip(samples, samples[1:])):
        raise ValueError('ISS trajectory is incomplete or has gaps greater than five minutes.')
    return samples


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-file', type=Path, help='Validate a local OEM file instead of downloading.')
    parser.add_argument('--check', action='store_true', help='Validate without saving.')
    args = parser.parse_args()
    if args.source_file:
        text = args.source_file.read_text(encoding='utf-8')
    else:
        with urlopen(SOURCE, timeout=45) as response:
            text = response.read(3_000_000).decode('utf-8')

    samples = parse_oem(text)
    now = datetime.now(timezone.utc).timestamp() * 1000
    if not samples[0][0] <= now < samples[-1][0]:
        raise ValueError('The NASA trajectory does not cover the current time.')
    existing = json.loads(DESTINATION.read_text(encoding='utf-8'))
    if samples[-1][0] < existing[-1][0]:
        raise ValueError('The NASA trajectory ends before the bundled trajectory. Keeping existing data.')
    if not args.check and samples != existing:
        temporary = DESTINATION.with_suffix('.tmp')
        temporary.write_text(json.dumps(samples, separators=(',', ':')) + '\n', encoding='utf-8')
        temporary.replace(DESTINATION)
    end = datetime.fromtimestamp(samples[-1][0] / 1000, timezone.utc)
    print(f'Validated {len(samples)} NASA ISS samples through {end.isoformat()}.')


if __name__ == '__main__':
    main()
