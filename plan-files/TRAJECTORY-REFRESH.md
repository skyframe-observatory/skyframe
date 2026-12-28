# Spacecraft trajectory refresh

The weekly PR-only refresh proposes ISS and JPL prediction updates; a failed source leaves that craft’s last usable samples in place. Merge reviews to keep the near-term predictions current.

## Cadence and retrieval

| Trigger | When | Behavior |
| --- | --- | --- |
| Weekly | Monday 14:17 UTC | Proposes ISS, telescope and Mars rover updates via PR |
| Monthly | Third day at 16:37 UTC | Proposes active deep-space trajectory updates via PR |
| Manual | Actions → Review spacecraft and rover data | Choose weekly or deep-space scope |
| Push to `main` | On every push | Build/deploy only |

Retrieval sources:

- **ISS** — NASA/JSC CCSDS OEM (`ISS.OEM_J2K_EPH.txt`), Earth-centered EME2000/ICRF, km and km/s, UTC
- **Hubble, Webb, Roman, Chandra, Euclid, TESS, Spitzer, Gaia, Kepler** — JPL Horizons vectors, Earth center `500@399`, ICRF, KM-S, UT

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
| Spitzer | Horizons `-79` | 6 h | 100 days | Earth-trailing heliocentric track | 2026-12-27 → 2027-04-06 |
| Gaia | Horizons `-139479` | 6 h | 100 days | Heliocentric disposal track after leaving L2 | 2026-12-28 → 2027-04-07 |
| Kepler | Horizons `-227` | 6 h | 100 days | Earth-trailing heliocentric track | 2026-12-28 → 2027-04-07 |

Roadster and Voyager use longer bundled heliocentric ephemerides (not replaced by the weekly PR refresh). Spot-checks still compare them to Horizons at Sun center `500@10`.

Parker Solar Probe (`-96`, coverage to Dec 2030) and Solar Orbiter (`-144`, to 2030-11-01) are bundled the same way, in `src/scene/bodies/parker-solar-probe-ephemeris.json` and `solar-orbiter-ephemeris.json`. Run `python scripts/cache-solar-probe-ephemeris.py` to rebuild them manually (also run by the monthly PR workflow; adaptive spacing, finer near each perihelion). Rebuild after each Solar Orbiter Venus flyby (`python scripts/cache-solar-probe-ephemeris.py --craft solar-orbiter`), since later dates are predictions that shift. The December 27, 2026 rebuild after Venus flyby 5 kept closest approach at 2026-12-24 22:58 UTC, 7,001 km from Venus’s center. The ESA SciFleet model is fetched with `python scripts/fetch-solar-orbiter-model.py`. The two files are lazy chunks, prefetched when the browser is idle.

Europa Clipper (`-159`, launch to the planned Jupiter arrival on April 11, 2030) and JUICE (`-28`, launch to July 21, 2031) are bundled in `src/scene/bodies/europa-clipper-ephemeris.json` and `juice-ephemeris.json`. Run `python scripts/cache-jupiter-cruise-ephemeris.py` to rebuild them manually (also run by the monthly PR workflow; 6 hour steps, 1 hour steps around each flyby). Both are still flying, so rebuild after each gravity assist; later dates are predictions that shift. The files are lazy chunks, prefetched when the browser is idle. The ESA JUICE SOC CAD model is fetched with `python scripts/fetch-juice-model.py`.

Comet and asteroid missions (the Comets & Asteroids section of Missions) are bundled per mission in `src/scene/bodies/small-body/<mission>.json`: the spacecraft, plus each target around its own encounter, with JPL Small-Body Database physical data. Run `python scripts/cache-small-body-ephemeris.py` to rebuild them. The monthly PR workflow refreshes selected active small-body and comet predictions individually and preserves previous coverage if validation fails. Lucy, Psyche, Hera, and Hayabusa2 (and OSIRIS-APEX) are still flying, so their later dates are predictions that shift; rebuild them after each course correction or flyby. Comet positions use Horizons apparition records, which are accurate only near the apparition they were fitted for. The famous comets and asteroids with no spacecraft (Halley, Hale-Bopp, Hyakutake, McNaught, NEOWISE, Tsuchinshan-ATLAS, Swift-Tuttle, Encke, Ikeya-Seki, ISON, the Great Comets of 1811 and 1882, Shoemaker-Levy 9, 'Oumuamua, Borisov, 3I/ATLAS, Apophis, Duende, Phaethon, Toutatis, Eros, Bennu, and Vesta) use the same files with an empty `craft` list, and the same script rebuilds them from its `OBJECTS` list. Their long coarse spans (Halley 1909 to 2070, the interstellar objects to 2030, Apophis 2004 to 2036) are only approximate away from the dense windows around each famous pass. 3I/ATLAS is still being observed, so refit it when new orbit solutions appear. Shoemaker-Levy 9 has one target per fragment (15 of them, from `SL9_FRAGMENTS` in the script), each cut a few hours after it reaches Jupiter; the impact times in `smallBodyObjects.ts` were found by following each Horizons orbit to Jupiter's equatorial radius, and are at Jupiter (Earth saw them about 41 minutes later). The predicted Halley 2061 (perihelion July 28 17:16 UTC, Earth July 29 11:13) and Apophis 2029 (April 13 21:45 UTC) times were re-checked against fresh Horizons solutions on December 22, 2026 and matched to the minute; re-check them after any big new orbit fit. The asteroid belt, Jupiter Trojans, Kuiper belt, and scattered disc dots come from SBDB orbital elements (`python scripts/cache-asteroid-belt.py`) and are propagated on the fly, so they need no refresh: each object follows its own Kepler orbit, which stays close for decades from the element date and drifts after a century or two (the Orbits panel says so). The Oort cloud is a generated model with no data. The five dwarf planets (Ceres, Eris, Haumea, Makemake, Sedna) are in the same per-object files and the same script; the trans-Neptunian ones are sampled every one to two years from 1600 to 2500, so their positions are good to a small fraction of a body's distance, and Ceres every 45 days from 1801 to 2100. Dysnomia is cached from JPL Horizons as an offset from Eris, every 6 hours from 2000-01-01 through 2029-12-31. Hiʻiaka and Namaka use the same spacing, sampled from the NAIF kernel `tnosat_v001b_20136108_jpl110_20221014.bsp` (Horizons no longer serves those two IDs). The script downloads that kernel and the leap-second file into `.cache/naif` when they are missing. The app adds each moon offset to the drawn dwarf planet, and hides the moon outside those dates. Makemake’s moon is not cached. The same script also writes src/scene/bodies/dwarf-orbits.json: osculating Kepler elements at 2026-01-01 (barycentric for the trans-Neptunian ones, since Sedna's heliocentric elements are badly distorted by the Sun's motion about the barycenter), which the Dwarf planet orbits toggle propagates on the fly; they need no refresh. Rebuild after a major orbit refit. The Eros and Bennu files run to 2060 and September 2135 (Horizons has no orbit for Bennu after the 2135 pass) and Ikeya-Seki, ISON and the Great Comets use -A fragment designations.

## Tolerances (marker / path alignment)

Hermite interpolation in `trajectory.ts` / `scripts/spotcheck-trajectories.py`. Spot-checks compare bundled samples to an independent live Horizons (or OEM) vector **at the same epoch** in matching frames and units.

| Mission | Frame / units | Spot-check tolerance | Notes |
| --- | --- | --- | --- |
| ISS | EME2000/ICRF, km | 5 km | Against live NASA OEM |
| Hubble | ICRF, km | 5 km | Fast LEO; compare at sample epoch |
| Webb, Roman, Euclid, TESS | ICRF, km | 25 km | Slow halo / high Earth orbits |
| Spitzer | ICRF, km | 50 km | Earth-trailing heliocentric orbit; 6 h samples |
| Gaia | ICRF, km | 50 km | Heliocentric disposal orbit; 6 h samples |
| Kepler | ICRF, km | 50 km | Earth-trailing heliocentric orbit; 6 h samples |
| Chandra | ICRF, km | 50 km | 20 min samples; elliptical HEO |
| Roadster | Heliocentric ICRF, km | 1000 km | Coarse day-scale path |
| Voyager 1 | Heliocentric ICRF, km | 2000 km | Day-step ephemeris |

2026-12-14 run: **18/18** current and historical epoch checks passed (`python scripts/spotcheck-trajectories.py`).

## Orbit path legibility

Scene paths already mix solid and dashed materials (`orbitLine`, `TelescopeOrbit`, `RomanOrbit`). The Orbits legend now labels each entry with color **and** a solid / dashed / dotted swatch plus text so paths stay distinguishable without relying on color alone.
