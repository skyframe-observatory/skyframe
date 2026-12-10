# SkyFrame Observatory backlog

## Current baseline

SkyFrame Observatory opens on an interactive Earth view and includes Roman, Hubble, Webb, and the ISS. The site has telescope and astronaut photo replays, Solar System galleries, Apollo and Artemis mission views, and a GitHub Pages deployment. The original goal of nine featured telescope replays has been met.

Design for curious visitors and keep technical details one click away. Target desktop Chrome with mouse and keyboard. Curate the catalog manually and publish the app and data from one repository. Use source-backed spacecraft positions, label predictions and approximate image geometry, and keep archive links available. The ISS has a manual trajectory refresh. See the [release checklist](08-release-and-expansion.md) for the remaining operational checks.

## Active stories

1. **Check the hosted release.** Run through the [release checklist](08-release-and-expansion.md) in desktop Chrome, verify shared observation and exposure links on Pages, and document the deployed revision and rollback procedure. Include keyboard, reduced motion, and the fallback when 3D is unavailable. [Replay](05-observation-replay.md)
2. **Keep position coverage current.** Verify the first ISS workflow run, check stale or unavailable states, and plan refreshes for Roman, Hubble, and Webb. Improve the alignment between markers and drawn paths. [Telescope positions](02-telescope-positions.md) · [Orbit paths](12-orbit-paths.md)
3. **Measure loading and rendering on Pages.** Compare Earth startup, the lightweight ISS view, the optional detailed ISS model, and a representative telescope replay. Set budgets from the results before deciding whether separate media storage is needed. [Hosting and performance](15-hosting-and-image-performance.md)
4. **Expand and verify the catalogs.** Add public images where the capture time, attribution, and replay metadata can be documented. Improve gallery browsing, archive links, and accessible technical details. [Public archives](01-public-archive.md) · [Image details](07-image-details.md)
5. **Improve image alignment and exposure coverage.** Check sky footprints and Milky Way registration independently, verify more Roman mosaic components, and investigate remaining First Images products. [Sky footprint](06-sky-footprint.md) · [Milky Way](13-milky-way.md) · [Mosaic exposures](10-mosaic-exposures.md) · [Roman releases](14-roman-first-images.md) · [Fornax A reference](16-fornax-a-replay-reference.md)
6. **Keep improving the lunar views.** Expand lunar mission data and surface context through the [Earth system story](20-earth-system.md).

## Planet system expansion

Give each planet an Earth-style mission overview with **Moons**, **Spacecraft**, and **Photos**. The full catalog is the goal. A first release may start with a few well-documented objects per planet. Track every additional catalog entry, including named and provisionally designated natural satellites recognized by the IAU. Confirm spacecraft inventories against agency histories, including international missions, gravity assists, separate instruments or deployed vehicles with their own flight records, and failed missions with documented outcomes.

- Use the shared UTC clock for body positions and historical replays. Store the center body, reference frame, units, coverage, and whether the source provides reconstructed or predicted values. Show positions only within supported dates. Keep ended missions and flybys available through replay. Mark a documented landing site or last known rover location separately from a moving craft.
- Cross-link moons, images, and missions by stable IDs. Keep a searchable list for crowded systems. Let users filter markers by moon or mission type, toggle paths, and inspect selected objects. Use load-on-demand images and models. Credit and identify illustrative geometry where appropriate.
- For replays, store image source, credit, camera or instrument, capture time, and the target body. Show the observer's position and use verified pointing or surface footprints where available. When exact geometry is unavailable, label the view as approximate or open the image and notes without a position replay.
- Build a complete time-linked example before expanding each catalog. Verify one current or dated moon position and one spacecraft checkpoint against an independent source. Test search, shared links, and keyboard navigation in desktop Chrome.

Reuse the mission category and entry styles from the Mars and Moon catalogs when adding planet systems. Use category labels and expanded states alongside color.

### Planet plans

- [Mercury](18-mercury-system.md)
- [Venus](19-venus-system.md)
- [Earth](20-earth-system.md)
- [Mars](21-mars-system.md)
- [Jupiter](22-jupiter-system.md)
- [Saturn](23-saturn-system.md)
- [Uranus](24-uranus-system.md)
- [Neptune](25-neptune-system.md)
- [Pluto](26-pluto-system.md)

### Shared data sources

- [JPL recognized planetary satellites](https://ssd.jpl.nasa.gov/sats/discovery.html)
- [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/)
- [NAIF archived SPICE kernels](https://naif.jpl.nasa.gov/naif/data_pds_archived.html)
- [NASA Planetary Data System](https://pds.nasa.gov/)
