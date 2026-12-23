"""Refresh evolving deep-space predictions for review, retaining older data on failure.

The cache builders use mission-specific sampling and frame definitions. This
driver checks that a rebuilt file preserves the existing coverage and target set.
Run from a clean review branch (the files are proposed through a pull request).
"""
import importlib
import json
import math
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
BODIES = ROOT / "src/scene/bodies"
ACTIVE = ("lucy", "psyche", "hera", "hayabusa2", "osiris-rex", "atlas-3i", "apophis")


def series(data):
    if isinstance(data, list):
        return {"craft": data}
    return {"craft": data["craft"], **{
        name: target["rows"] for name, target in data["targets"].items()
    }}


def validate(previous, proposed):
    old, new = series(previous), series(proposed)
    if old.keys() != new.keys():
        raise ValueError("target coverage changed")
    for name, rows in new.items():
        before = old[name]
        if not before and not rows:
            continue
        if len(rows) < 2 or not before or rows[0][0] > before[0][0] or rows[-1][0] < before[-1][0]:
            raise ValueError(f"{name}: cached time span shrank")
        if any(len(row) != 7 or not all(math.isfinite(v) for v in row) for row in rows):
            raise ValueError(f"{name}: invalid vector")
        if any(a[0] >= b[0] for a, b in zip(rows, rows[1:])):
            raise ValueError(f"{name}: unordered epochs")
        if len(rows) < len(before) * 0.98:
            raise ValueError(f"{name}: unexpected reduction in samples")


def refresh(path, rebuild):
    before = path.read_bytes()
    try:
        rebuild()
        after = path.read_bytes()
        validate(json.loads(before), json.loads(after))
        return "updated" if after != before else "unchanged"
    except Exception as error:
        path.write_bytes(before)
        print(f"Refresh failed for {path.name}: {type(error).__name__}: {error}", file=sys.stderr)
        return "kept existing data; inspect the run log"


def main():
    solar = importlib.import_module("cache-solar-probe-ephemeris")
    modules = [solar]
    if (ROOT / "scripts/cache-jupiter-cruise-ephemeris.py").exists():
        modules.append(importlib.import_module("cache-jupiter-cruise-ephemeris"))
    else:
        print("Jupiter cruise cache builder unavailable on this revision; check Europa Clipper and JUICE manually.")
    small = importlib.import_module("cache-small-body-ephemeris")
    print("## Deep-space prediction refresh")
    jobs = []
    for module in modules:
        for craft in module.CRAFT:
            jobs.append((BODIES / f"{craft[0]}-ephemeris.json",
                         lambda module=module, craft=craft: module.cache_craft(*craft)))
    for mission in small.MISSIONS:
        if mission["id"] in ACTIVE:
            jobs.append((BODIES / "small-body" / (mission["id"] + ".json"),
                         lambda mission=mission: small.cache(mission)))
    results = []
    for path, rebuild in jobs:
        if not path.exists():
            results.append(f"- {path.stem}: catalog file unavailable")
            continue
        results.append(f"- {path.stem}: {refresh(path, rebuild)}")
    print("\n".join(results))
    return 1 if not any(result.endswith(("updated", "unchanged")) for result in results) else 0


if __name__ == "__main__":
    sys.exit(main())
