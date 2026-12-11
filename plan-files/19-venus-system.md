# Story 19 — Explore the Venus system

Explore Venus through radar-mapping orbiters, atmospheric probes, balloons, and surface landers.

## Implemented

The Missions drawer now includes surface and atmospheric missions, orbiters and flybys, attempted missions, and upcoming missions. Venera 13 and Magellan imagery can be opened fullscreen.

## Plan

- **Moons.** Venus has no known natural moons.
- **Mission inventory.** Start with Mariner 2, Magellan, Venus Express, and Akatsuki. Expand to the Mariner and Venera series, Pioneer Venus Orbiter and Multiprobe, Vega 1 and 2 including their balloons and landers, and documented flybys by other destination missions.
- **Future missions.** Give DAVINCI, VERITAS, and EnVision mission cards with sourced status and dates. Add a 3D position when the source covers the selected time.
- **Surface and images.** Pair a Venera panorama with its landing site and a Magellan radar image with its mapped surface region. Credit and label generated perspectives derived from radar.

Use the [shared planet-system requirements](00-start-here.md#planet-system-expansion) for the full inventory, replay geometry, unavailable data, and progressive loading.

## Implementation steps

1. Audit the mission list by agency, outcome, and phase. Give a multiprobe mission separate entries for its deployed craft.
2. Start with Magellan radar coverage and one Venera landing-site replay. Use official archives for the image and capture details.
3. Add known probe descent and Vega balloon paths only where the archive supports the timing and location. Otherwise use documented milestones.

## Acceptance criteria

- The Magellan and Venera entries distinguish radar imagery from a surface photograph, and the scene identifies an orbiter, a lander, and an atmospheric mission accurately for the selected era.

## Sources

- [NASA Venus exploration timeline](https://science.nasa.gov/venus/exploration/)
