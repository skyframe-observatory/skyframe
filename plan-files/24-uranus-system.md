# Story 24 — Explore the Uranus system

Explore the Uranian moons and rings through the Voyager 2 encounter.

## Plan

- **Moons.** Start with Miranda, Ariel, Umbriel, Titania, and Oberon. Include the inner ring moons and distant irregular moons from the complete JPL catalog.
- **Mission inventory.** Use Voyager 2's 1986 encounter as the flight replay. Include an Uranus Orbiter and Probe concept card only if the status and source are clearly documented.
- **Images.** Start with a Voyager Miranda close-up and a Uranus disk or ring product. Add later Hubble and Webb images as remote observations with their own Earth-region viewpoints.

Use the [shared planet-system requirements](00-start-here.md#planet-system-expansion) for the full inventory, replay geometry, unavailable data, and progressive loading.

## Implementation steps

1. Align the moon geometry and rings with Uranus's tilted axis using a verified body orientation.
2. Check which Voyager 2 image records have timing, observer geometry, and an appropriate body-fixed target. Build a dated encounter for Miranda first.
3. Expand the moon list and add Uranus disk and ring observations from Voyager and remote telescopes.

## Acceptance criteria

- The Voyager 2 mission opens a dated encounter path. Moon positions respect the tilted system, and Voyager close-ups and remote observation cards each identify the location of their respective instruments.

## Sources

- [NASA Uranus exploration](https://science.nasa.gov/uranus/exploration/)
- [NASA Voyager planetary voyage](https://science.nasa.gov/mission/voyager/planetary-voyage/)
