# Story 26 — Explore the Pluto system

Explore the Pluto system and replay New Horizons' flyby while retaining Pluto's dwarf-planet label.

## Plan

- **Moons.** Include Charon, Styx, Nix, Kerberos, and Hydra. Use a shared Pluto-system barycenter when positioning Pluto and Charon and validate the frame used for the smaller moons.
- **Mission inventory.** Use New Horizons' July 2015 flyby. Link the later Arrokoth encounter as a separate destination in mission history if that becomes part of SkyFrame.
- **Images.** Start with a Pluto close-up of Sputnik Planitia, a Charon image, and anything useful for the four small moons where the archive supplies enough detail. Retain published spacecraft positions and exposure time.

Use the [shared planet-system requirements](00-start-here.md#planet-system-expansion) for the full inventory, replay geometry, unavailable data, and progressive loading.

## Implementation steps

1. Build a Pluto-Charon view, then verify the positions of all five moons at the flyby epoch.
2. Add New Horizons' approach, closest approach, and departure within the documented observation window.
3. Replay one Pluto image and one Charon image. Add image cards for the small moons using the resolution and geometry actually available.

## Acceptance criteria

- All five moons are listed and can be selected. Pluto and Charon images resolve to different targets and their archived capture times within the New Horizons flyby.

## Sources

- [NASA Pluto moons](https://science.nasa.gov/dwarf-planets/pluto/moons/)
- [NASA Pluto and New Horizons](https://science.nasa.gov/dwarf-planets/pluto/facts/)
