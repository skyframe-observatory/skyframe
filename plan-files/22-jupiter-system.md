# Story 22 — Explore the Jupiter system

Explore Jupiter's moons, orbital missions, atmospheric probe, and gravity-assist encounters.

## Plan

- **Moons.** Start with Io, Europa, Ganymede, and Callisto. Add the inner group, including Amalthea, and the complete recognized irregular-moon inventory from the shared JPL catalog.
- **Mission inventory.** Cover the Galileo orbiter and atmospheric probe, Juno, Pioneer 10 and 11, Voyager 1 and 2, Ulysses, Cassini, and New Horizons. Include accessible cards for ESA's JUICE and NASA's Europa Clipper, with mission phases verified before publication.
- **Images.** Start with one JunoCam atmospheric replay and one Galileo moon image. Mark Jupiter's clouds or a documented atmospheric entry location where relevant. Use the moon's surface coordinates for actual moon images.

Use the [shared planet-system requirements](00-start-here.md#planet-system-expansion) for the full inventory, replay geometry, unavailable data, and progressive loading.

## Implementation steps

1. Build a four-moon overview and validate the orbital directions at a fixed epoch.
2. Add one Juno orbit segment, one Galileo moon encounter, and the Galileo atmospheric probe milestone.
3. Expand the satellite catalog with filters for inner, Galilean, and irregular moons. Add encounter-only replay windows for passing spacecraft.

## Acceptance criteria

- Visitors can select the four Galilean moons and find every recognized moon in the catalog. A Galileo moon replay and a Juno Jupiter replay show different targets and documented spacecraft positions.

## Sources

- [NASA Jupiter exploration](https://science.nasa.gov/jupiter/exploration/)
