# Story 20 — Explore the Earth system

Use Earth as the starting point for the Moon, space stations, space telescopes, and Earth observation missions.

## Plan

- **Moon.** Reuse the existing Moon view, including its Apollo and Artemis mission catalog. The original position story was verified against JPL Horizons at current and historical checkpoints, with differences of about 12 km. Use the same clock for Earth, lunar missions, and spacecraft views.
- **Existing spacecraft.** Bring the ISS, Hubble, Roman, Webb, and DSCOVR into the Earth mission overview through their existing views and galleries. Group Earth orbiters, Sun-Earth L1/L2 spacecraft, and outbound missions by their actual trajectories.
- **Expansion inventory.** Add Landsat, Terra, Aqua, Sentinel, and selected weather and climate spacecraft such as GOES. Add historic station or flight records for Skylab, Mir, Shuttle, and relevant crew or robotic missions as data permits. Define the supported catalog against agency records and retain search as it grows.
- **Images.** Keep ISS astronaut-photo replays and DSCOVR full-disk views. Add an Earth-observation replay with the sensor, observation time, viewpoint, and published footprint or approximate location.

Use the [shared planet-system requirements](00-start-here.md#planet-system-expansion) for the full inventory, replay geometry, unavailable data, and progressive loading.

## Implementation steps

1. Connect the Earth mission overview to the existing Moon, ISS, and telescope routes before adding any new assets.
2. Choose a calibrated Landsat or similar image with a published scene footprint and flight position. Validate its image view using the same clock.
3. Add mission filters for stations, telescopes, Earth science, weather, and historic craft. Load models and full-resolution imagery after selection.

## Acceptance criteria

- Earth links to all existing spacecraft views, places the Moon on the shared clock, and shows orbital category and capture metadata for the first Earth-science replay.

## Sources

- [NASA Earth science missions](https://science.nasa.gov/earth-science/missions/)
- [NASA and USGS Landsat](https://science.nasa.gov/mission/landsat/)
- [NASA DSCOVR](https://science.nasa.gov/mission/dscovr/)
