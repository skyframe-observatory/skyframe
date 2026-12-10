# Story 25 — Explore the Neptune system

Explore Neptune and its moons through Voyager 2 and telescope observations.

## Plan

- **Moons.** Start with retrograde Triton, then add Proteus, Nereid, and the inner and outer moon groups from the complete JPL catalog.
- **Mission inventory.** Build the 1989 Voyager 2 Neptune and Triton encounters. Identify any future mission concepts as proposals with their status confirmed from the source.
- **Images.** Start with Voyager's Great Dark Spot, a Triton close-up, and documented ring imagery. Add later Hubble or Webb images as remote observations when they add a useful comparison.

Use the [shared planet-system requirements](00-start-here.md#planet-system-expansion) for the full inventory, replay geometry, unavailable data, and progressive loading.

## Implementation steps

1. Validate Triton's retrograde motion and Neptune's orientation in the same epoch as the Voyager pass.
2. Build Neptune and Triton replay points from archived Voyager timing and observer geometry.
3. Add the remaining recognized moons and remote image comparisons. Link a documented atmosphere feature to the observation era in which it was visible.

## Acceptance criteria

- Visitors can navigate from Neptune to Triton, replay both Voyager encounter points, and distinguish historical atmospheric imagery from the present-time planet view.

## Sources

- [NASA Voyager Neptune encounter](https://science.nasa.gov/mission/voyager/planetary-voyage/)
