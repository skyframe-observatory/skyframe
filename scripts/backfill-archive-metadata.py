"""Fill product version and the matching exposure list on existing catalog entries."""
from __future__ import annotations

import json
import re
from datetime import datetime, timedelta, timezone
from math import cos, hypot, radians
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src" / "telescopes" / "telescope-observations.json"


def download(url, data=None, content_type=None):
    headers = {"User-Agent": "SkyFrameObservatory/catalog-refresh"}
    if content_type:
        headers["Content-Type"] = content_type
    with urlopen(Request(url, data=data, headers=headers), timeout=60) as response:
        return response.read()


def mast_program(collection, program):
    payload = dict(service="Mast.Caom.Filtered", format="json", pagesize=2000, params=dict(
        columns="*",
        filters=[
            {"paramName": "proposal_id", "values": [str(program)]},
            {"paramName": "obs_collection", "values": [collection]},
        ],
    ))
    body = urlencode({"request": json.dumps(payload)}).encode()
    data = json.loads(download("https://mast.stsci.edu/api/v0/invoke", body, "application/x-www-form-urlencoded"))
    return data.get("data") or []


def stamp(row):
    if row.get("t_min") not in (None, ""):
        time = datetime(1858, 11, 17, tzinfo=timezone.utc) + timedelta(days=float(row["t_min"]))
        return time.isoformat(timespec="milliseconds").replace("+00:00", "Z")
    return None


def product_version(row, fallback):
    for key in ("calib_level", "productLevel", "dataRights"):
        if row.get(key) not in (None, ""):
            if key == "calib_level":
                return f"MAST calibration level {row[key]}"
            if key == "productLevel":
                return f"MAST product level {row[key]}"
    return fallback


def field_radius(wcs):
    width, height = wcs["dimension"]
    a, b, c, d = wcs["cd"]
    return max(0.02, hypot(width * a, width * b) + hypot(height * c, height * d))


def matching_exposures(rows, reference_id, collection, wcs):
    chosen = []
    radius = field_radius(wcs)
    center = wcs["sky"]
    prefer_long = reference_id.startswith(("hst_", "jw", "jwst"))
    for row in rows:
        try:
            if collection == "HST" and (row.get("obs_collection") != "HST" or row.get("dataproduct_type") != "image"):
                continue
            if collection == "JWST":
                mode = (row.get("instrument_name") or "").upper()
                if not mode.endswith("/IMAGE"):
                    continue
            obs = row.get("obs_id") or row.get("fileSetName")
            if not obs or (row.get("filters") or row.get("optical_element")) == "detection":
                continue
            if prefer_long and "_" not in obs and obs != reference_id:
                continue
            ra, dec = float(row["s_ra"]), float(row["s_dec"])
            offset = hypot(((ra - center[0] + 180) % 360 - 180) * cos(radians(center[1])), dec - center[1])
            if offset > radius and obs != reference_id:
                continue
            start = stamp(row)
            if not start:
                continue
            item = {"id": obs, "start": start}
            band = row.get("filters") or row.get("optical_element")
            if band:
                item["filter"] = band
            instrument = row.get("instrument_name") or row.get("detector")
            if instrument:
                item["instrument"] = instrument
            chosen.append(item)
        except (TypeError, ValueError, OverflowError, KeyError):
            continue
    unique = {}
    for item in chosen:
        unique.setdefault(item["id"], item)
    ordered = list(unique.values())
    ordered.sort(key=lambda item: (item["id"] != reference_id, item["start"], item["id"]))
    return ordered


def local_version(entry):
    telescope = entry["telescope"]
    reference = (entry.get("reference") or {}).get("id") or ""
    if telescope == "chandra":
        match = re.search(r"N\d{3}", reference)
        return match.group(0) if match else reference
    if telescope == "euclid":
        match = re.search(r"__([0-9T.Z]+)", reference)
        return match.group(1) if match else reference
    if telescope == "tess":
        match = re.search(r"-(\d{4})-s_ffic$", reference)
        return match.group(1) if match else reference
    if telescope == "roman":
        return "MAST product level 2"
    if telescope == "hubble":
        return "HST calibrated exposure"
    if telescope == "webb":
        return "JWST calibrated exposure"
    return reference


def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    cache = {}
    updated = 0
    for entry in catalog:
        reference = entry.get("reference") or {}
        if not entry.get("productVersion"):
            entry["productVersion"] = local_version(entry)
            updated += 1
        telescope = entry["telescope"]
        if entry.get("exposures") and telescope not in {"hubble", "webb"}:
            continue
        program = str(entry.get("program") or "").split("·")[0].strip()
        collection = {"hubble": "HST", "webb": "JWST"}.get(telescope)
        exposures = []
        if collection and program.isdigit():
            key = (collection, program)
            if key not in cache:
                try:
                    cache[key] = mast_program(collection, program)
                    print(f"MAST {collection} {program}: {len(cache[key])} rows")
                except OSError as error:
                    print(f"MAST {collection} {program} unavailable: {error}")
                    cache[key] = []
            exposures = matching_exposures(cache[key], reference.get("id"), collection, entry["wcs"])
            if exposures:
                sample = next((row for row in cache[key] if (row.get("obs_id") or "") == reference.get("id")), None)
                if sample:
                    entry["productVersion"] = product_version(sample, entry["productVersion"])
        if not exposures and reference.get("id"):
            exposures = [{
                "id": reference["id"],
                "start": reference.get("start") or "",
                **({"instrument": entry["instrument"]} if entry.get("instrument") else {}),
                **({"filter": entry["filters"]} if entry.get("filters") else {}),
            }]
        entry["exposures"] = exposures
        updated += 1
    CATALOG.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Updated metadata on {updated} catalog fields")


if __name__ == "__main__":
    main()
