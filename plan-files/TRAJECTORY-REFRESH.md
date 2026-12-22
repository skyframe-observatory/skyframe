# Spacecraft trajectory refresh

Verified 2026-12-14. Scheduled Pages refreshes keep ISS and JPL predictions current; a failed source leaves that craft’s last usable samples in place.

## Cadence and retrieval

| Trigger | When | Behavior |
| --- | --- | --- |
| Schedule | Monday 08:17 America/Chicago (`cron: 17 8 * * 1`) | Runs `scripts/refresh-trajectories.py`, then Mars rover refresh |
| Manual | Actions → Deploy SkyFrame Observatory → **Refresh spacecraft trajectories** | Same refresh job on `main` |
| Push to `main` | On every push | Build/deploy only; trajectory refresh is skipped |

Retrieval sources:

- **ISS** — NASA/JSC CCSDS OEM (`ISS.OEM_J2K_EPH.txt`), Earth-centered EME2000/ICRF, km and km/s, UTC
- **Hubble, Webb, Roman, Chandra, Euclid, TESS** — JPL Horizons vectors, Earth center `500@399`, ICRF, KM-S, UT

Per-craft failure handling: exceptions are caught independently. Successful crafts are written; failed crafts keep the previous file contents. Exit code is non-zero only if every craft fails, or if `--check` sees any failure. Local verification: `python scripts/refresh-trajectories.py --check` and `python scripts/verify-trajectory-refresh.py`.

## Prediction status and coverage (by mission)

Horizons window starts on the UTC date of the refresh and extends for the listed horizon. Sample spacing matches the Horizons step. Coverage dates below are from the local refresh run on 2026-12-14 (Pages will show the latest committed samples after the weekly job).

| Mission | Source / target | Step | Horizon | Prediction role | Coverage after refresh |
| --- | --- | --- | --- | --- | --- |
| ISS | NASA OEM | ≤5 min gaps | OEM usable stop | Near-term ISS track | 2026-12-14 → 2026-12-29 |
| Hubble | Horizons `-48` | 2 min | 8 days | LEO prediction | 2026-12-15 → 2026-12-23 |
| Webb | Horizons `-170` | 6 h | 157 days | L2 halo prediction | 2026-12-15 → 2027-05-21 |
| Roman | Horizons `-211` | 3 h | 32 days | L2 halo prediction | 2026-12-15 → 2027-01-16 |
| Chandra | Horizons `-151` | 20 min | 10 days | HEO prediction | 2026-12-15 → 2026-12-25 |
| Euclid | Horizons `-680` | 6 h | 100 days | L2 prediction | 2026-12-15 → 2027-03-25 |
| TESS | Horizons `-95` | 1 h | 50 days | Elliptical Earth prediction | 2026-12-15 → 2027-02-03 |

Roadster and Voyager use longer bundled heliocentric ephemerides (not in the weekly Pages refresh). Spot-checks still compare them to Horizons at Sun center `500@10`.

Parker Solar Probe (`-96`, coverage to Dec 2030) and Solar Orbiter (`-144`, to 2030-11-20) are bundled the same way, in `src/scene/bodies/parker-solar-probe-ephemeris.json` and `solar-orbiter-ephemeris.json`. Run `python scripts/cache-solar-probe-ephemeris.py` by hand to rebuild them (adaptive spacing, finer near each perihelion). Rebuild after each Solar Orbiter Venus flyby, since later dates are predictions that shift. The two files are lazy chunks, prefetched when the browser is idle.

## Tolerances (marker / path alignment)

Hermite interpolation in `trajectory.ts` / `scripts/spotcheck-trajectories.py`. Spot-checks compare bundled samples to an independent live Horizons (or OEM) vector **at the same epoch** in matching frames and units.

| Mission | Frame / units | Spot-check tolerance | Notes |
| --- | --- | --- | --- |
| ISS | EME2000/ICRF, km | 5 km | Against live NASA OEM |
| Hubble | ICRF, km | 5 km | Fast LEO; compare at sample epoch |
| Webb, Roman, Euclid, TESS | ICRF, km | 25 km | Slow halo / high Earth orbits |
| Chandra | ICRF, km | 50 km | 20 min samples; elliptical HEO |
| Roadster | Heliocentric ICRF, km | 1000 km | Coarse day-scale path |
| Voyager 1 | Heliocentric ICRF, km | 2000 km | Day-step ephemeris |

2026-12-14 run: **18/18** current and historical epoch checks passed (`python scripts/spotcheck-trajectories.py`).

## Orbit path legibility

Scene paths already mix solid and dashed materials (`orbitLine`, `TelescopeOrbit`, `RomanOrbit`). The Orbits legend now labels each entry with color **and** a solid / dashed / dotted swatch plus text so paths stay distinguishable without relying on color alone.
