# Story 23 — Explore the Saturn system

Explore Saturn's rings and moons, the Cassini tour, and robotic exploration of Titan.

## Plan

- **Moons.** Start with Titan, Enceladus, Mimas, Tethys, Dione, Rhea, Iapetus, Hyperion, and Phoebe. Include ring-associated moons such as Pan, Daphnis, Atlas, Prometheus, and Pandora. Add the complete recognized inventory, including distant irregular moons, from the shared JPL catalog.
- **Mission inventory.** Cover Cassini, its detached Huygens probe and Titan landing, Pioneer 11, Voyager 1, and Voyager 2. Include Dragonfly as a future Titan mission with its published status and arrival plans.
- **Images.** Start with a Cassini Enceladus encounter and a Huygens descent or surface image. Include a Cassini ring image with observer position and viewing geometry. Treat ring images as views of an orbital plane.

Use the [shared planet-system requirements](00-start-here.md#planet-system-expansion) for the full inventory, replay geometry, unavailable data, and progressive loading.

## Implementation steps

1. Build an overview that shows the rings and principal moons without obscuring labels or altering physical orbital positions.
2. Replay a verified Cassini flyby and a Huygens landing or descent milestone, separating probe and orbiter trajectories.
3. Add the ring-associated moons and remaining recognized satellites. Label Cassini's final atmospheric entry and limit Pioneer and Voyager markers to encounter views.

## Acceptance criteria

- Visitors can open Titan and Enceladus from Saturn, replay Huygens separately from Cassini, and browse the full recognized moon list even when its markers are hidden.

## Sources

- [NASA Saturn exploration](https://science.nasa.gov/saturn/exploration/)
- [NASA Dragonfly](https://science.nasa.gov/mission/dragonfly/)
