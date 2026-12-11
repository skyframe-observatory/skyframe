# Story 21 — Explore the Mars system

Explore the two moons, orbiting instruments, landing sites, rover tracks, and flight paths of Mars missions.

## Implemented

- Phobos and Deimos are selectable from Mars and the Sun & Moons menu. Their scene positions use approximate JPL mean elements, and their mission pages include HiRISE imagery.
- The Mars mission catalog includes landing markers and selected images. Curiosity and Perseverance use dated NASA/JPL MMGIS snapshots for their latest published waypoints and simplified traverses. Weekly Pages refreshes attempt to update both snapshots.
- Selected rover photos can jump to an archived waypoint from the same or a nearby sol, labeled with the waypoint sol. Camera poses, terrain-level photo footprints, and orbital image replays still need source data.

- The Mars catalog includes 10 historical JPL Horizons tracks for selected orbiters, gravity assists, and rover approach windows. Each track records its solution, UTC coverage, Mars-centered ICRF frame, and uniform sample cadence. The replay clock and marker follow the archived window.

## Plan

- **Moons.** Add Phobos and Deimos as selectable bodies with separate ephemerides and sources. Link applicable spacecraft encounters and plan a JAXA MMX mission entry.
- **Surface inventory.** Start with Viking 1 and 2, Pathfinder and Sojourner, Spirit and Opportunity, Phoenix, Curiosity, InSight, Perseverance and Ingenuity, and Tianwen-1's lander and Zhurong. Extend the inventory to earlier Soviet missions and other attempted landings with agency-confirmed outcomes.
- **Orbital and flyby inventory.** Include the Mariners, Viking orbiters, Mars Global Surveyor, Mars Odyssey, Mars Express, Mars Reconnaissance Orbiter, MAVEN, Mars Orbiter Mission, Trace Gas Orbiter, Hope, and Tianwen-1. Add earlier or failed missions in the historical list with the documented outcome.
- **Images.** Use public rover-camera images and orbital products. Tie rover pictures to a published waypoint and camera pose where available, and orbital scenes to an instrument footprint.

Use the [shared planet-system requirements](00-start-here.md#planet-system-expansion) for the full inventory, replay geometry, unavailable data, and progressive loading.

## Implementation steps

1. Add both moons, then choose a verified lander site and a rover waypoint to validate planet-fixed mapping.
2. Add one orbital photo with an archived footprint and one ground panorama with a verified camera location.
3. Expand into rover traverse replay and Ingenuity flights where time-stamped paths exist. Connect Phobos and Deimos galleries to relevant mission encounters.

## Acceptance criteria

- Both moons can be inspected. Visitors can select a documented landing site or rover waypoint and replay one orbital image and one surface image with their source records.

## Sources

- [NASA Mars Exploration Program](https://science.nasa.gov/planetary-science/programs/mars-exploration/)
- [International Mars mission timeline](https://science.nasa.gov/wp-content/uploads/2024/08/07-mep-marsfuture-ianson-tagged.pdf#page=13)
- [NASA overview of JAXA MMX](https://science.nasa.gov/directorates/smd/planetary-science-division/nasa-to-help-unlock-mysteries-of-mars-moons-in-upcoming-mission/)
