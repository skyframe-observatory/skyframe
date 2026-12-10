# SkyFrame Observatory backlog

## Current baseline

SkyFrame Observatory opens on an interactive Earth view and includes Roman, Hubble, Webb, and the ISS. The site has telescope and astronaut photo replays, Solar System galleries, Apollo and Artemis mission views, and a GitHub Pages deployment. The original goal of nine featured telescope replays has been met.

Design for curious visitors and keep technical details one click away. Target desktop Chrome with mouse and keyboard. Curate the catalog manually and publish the app and data from one repository. Use source-backed spacecraft positions, label predictions and approximate image geometry, and keep archive links available. The ISS has a manual trajectory refresh. See the deployment story for the remaining operational checks.

## Active stories

1. **Check the hosted release.** Run through the [release checklist](08-release-and-expansion.md) in desktop Chrome, verify shared observation and exposure links on Pages, and document the deployed revision and rollback procedure. Include keyboard, reduced motion, and the fallback when 3D is unavailable. [Replay](05-observation-replay.md) · [Deployment](17-github-pages-deployment.md)
2. **Keep position coverage current.** Verify the first ISS workflow run, check stale or unavailable states, and plan refreshes for Roman, Hubble, and Webb. Improve the alignment between markers and drawn paths. [Telescope positions](02-telescope-positions.md) · [Orbit paths](12-orbit-paths.md)
3. **Measure loading and rendering on Pages.** Compare Earth startup, the lightweight ISS view, the optional detailed ISS model, and a representative telescope replay. Set budgets from the results before deciding whether separate media storage is needed. [Hosting and performance](15-hosting-and-image-performance.md)
4. **Expand and verify the catalogs.** Add public images where the capture time, attribution, and replay metadata can be documented. Improve gallery browsing, archive links, and accessible technical details. [Public archives](01-public-archive.md) · [Image browser](04-image-browser.md) · [Image details](07-image-details.md)
5. **Improve image alignment and exposure coverage.** Check sky footprints and Milky Way registration independently, verify more Roman mosaic components, and investigate remaining First Images products. [Sky footprint](06-sky-footprint.md) · [Milky Way](13-milky-way.md) · [Mosaic exposures](10-mosaic-exposures.md) · [Roman releases](14-roman-first-images.md) · [Fornax A reference](16-fornax-a-replay-reference.md)
6. **Keep improving the lunar views.** Verify current and replay-era Moon positions against an independent ephemeris, and retain the lunar story for further data and surface context. [Moon](11-moon.md)
