# Story 00 — Define the first release

As a visitor, I want to choose a telescope near Earth and follow one of its images back to the moment and direction of its observation.

## First release

Design for curious visitors and keep technical details one click away. Show the verified historical telescope position when available. Use a labeled sky-only replay when the direction or footprint is verified and the historical position is unavailable.

Begin with the three [Roman First Images candidates](14-roman-first-images.md), investigating Fornax A first. Build one complete Roman journey first, using a public commissioning image with usable timing, an attributable preview and a verifiable sky footprint. Then add one verified replay each for Hubble and Webb as development milestones. Launch with three featured images with verified replays per mission, for nine total. A NASA showcase mosaic can be a featured entry once its component exposures and time range can be represented honestly. See [the archive story](01-public-archive.md) and [the replay story](05-observation-replay.md).

Each mission opens with three featured images at launch, prioritizing recent observations. Browse public observations opens the full list currently available on the site, with a link to MAST for wider archive coverage. Maintain featured picks and catalog entries manually at launch. Defer automated updates until catalog size or maintenance effort justifies them.

Show the Moon in the wider Earth–Moon–L2 view, with its position tied to the scene clock. See [the Moon story](11-moon.md).

Target desktop Chrome for the first release. Defer mobile optimization, touch-specific testing and other-browser validation to a later milestone.

## Build order

1. [Verify public archive data and choose reference observations](01-public-archive.md).
2. [Track telescope positions](02-telescope-positions.md) and [design the 3D Earth view](03-earth-view.md), including [orbit paths and visual direction](12-orbit-paths.md) and the [shared Milky Way backdrop](13-milky-way.md).
3. [Build the image browser](04-image-browser.md).
4. [Replay an observation](05-observation-replay.md) and [align the image with the sky](06-sky-footprint.md).
5. [Explain the image in the details panel](07-image-details.md) and [explore the exposures behind a mosaic](10-mosaic-exposures.md).
6. [Evaluate hosting and image performance](15-hosting-and-image-performance.md), [test a GitHub Pages preview](17-github-pages-deployment.md), then [expand the catalog and verify a release](08-release-and-expansion.md).

Record your choices in [the product decisions story](09-product-decisions.md).

## Repository plan

Start with one GitHub repository when you're ready. Keep the product stories, website, curated catalog and data validation together so changes to the replay experience and its data can be reviewed together. Revisit a split if the catalog pipeline needs independent ownership, deployments or access controls. Keep large source images and derived tiles outside Git. For implementation, evaluate a browser 3D renderer such as Three.js and a versioned catalog that the site can serve directly. Evaluate a small backend later if archive queries, trajectory caching or image delivery require one. The sky view and Earth view can share a selected mission and clock while using different coordinate transforms and camera scales.

## Implementation steps

1. Scaffold Vite, React, TypeScript and React Three Fiber in the repo.
2. Build the Fornax A walkthrough in desktop Chrome.
3. Add one verified replay each for Hubble and Webb.
4. Complete nine featured replays and run launch checks.

## Acceptance criteria

- The release scope names the three missions and distinguishes the first Roman milestone from full public catalog coverage.
- Each implementation story has a visible outcome and verifiable acceptance criteria.
- The first Roman milestone demonstrates the entire journey from telescope selection to source attribution.
