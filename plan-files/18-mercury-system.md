# Story 18 — Explore the Mercury system

Explore Mercury through its flybys, orbital mapping, and spacecraft milestones.

## Implemented

The Missions drawer now includes Mariner 10, MESSENGER, and BepiColombo, with separate MPO and Mio entries. Mariner 10 and BepiColombo images join the existing MESSENGER imagery.

## Plan

- **Moons.** Mercury has no known natural moons. Show the Mercury system and its spacecraft history directly.
- **Mission inventory.** Start with Mariner 10's Mercury flybys, MESSENGER's flybys and orbital mission, and ESA/JAXA's BepiColombo. Catalog BepiColombo's Mercury Planetary Orbiter and Mio separately, with their combined cruise, flybys, and separated phases tied to documented dates.
- **Surface and images.** Start with MESSENGER views of Caloris Basin and Debussy Crater. Add the documented MESSENGER impact location as an end-of-mission marker when a usable location source is available.

Use the [shared planet-system requirements](00-start-here.md#planet-system-expansion) for the full inventory, replay geometry, unavailable data, and progressive loading.

## Implementation steps

1. Check the Mercury mission inventory, distinguish arrival phases, and verify BepiColombo status before publication.
2. Start with a MESSENGER image replay using its capture time, spacecraft position, and surface footprint if available.
3. Add a Mariner 10 encounter with a finite flyby path. Extend the timeline to the BepiColombo phases after trajectory checks.

## Acceptance criteria

- Mercury has a usable mission list with the flyby, orbit, and impact states easy to tell apart. A MESSENGER image restores the correct capture time and sourced Mercury location.

## Sources

- [NASA BepiColombo and earlier Mercury visitors](https://science.nasa.gov/mission/bepicolombo/)
