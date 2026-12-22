# SkyFrame Observatory

SkyFrame Observatory is a desktop-first, interactive 3D Solar System explorer. Start at Earth, follow an orbit, or open an image to see the viewpoint and time associated with its capture.

## Explore the observatory

- Inspect the Sun, Moon, eight planets, and Pluto. Toggle orbit paths and use the overview views to compare distances.
- Browse Roman, Hubble, and Webb observations, then replay their sky fields using archive imagery and spacecraft position data. Composite images use a reference exposure or visit.
- Inspect the International Space Station and replay astronaut photography from its estimated capture position. The white frame shows the image along a viewing direction. Show capture location switches to an exterior view of that sightline. SkyFrame Observatory uses an approximate photo center when available and the point below the station when it is unavailable.
- Explore Apollo and Artemis mission profiles, lunar landing sites, and flight replays. The mission cards identify recorded, illustrative, and planned views.

Use **Missions** to browse or press **/** to search. Drag or use the arrow keys to look around, and scroll or use **+** and **-** to zoom. Select **Now** to return to Earth at the current time. The clock can switch between UTC and your local time zone. **Share replay** copies a link to the current image or selected exposure.

## Run locally

Use Node.js 22 and npm. Open the URL printed by Vite in desktop Chrome.

```sh
npm ci
npm run dev
```

Run `npm run typecheck` to check TypeScript, `npm run build` to generate the static site in `dist/`, and `npm run preview` to preview that build.

## Source layout

- [src/scene](src/scene) holds the 3D viewport, Solar System bodies, and coordinate transforms.
- [src/telescopes](src/telescopes) holds telescope and ISS models, trajectory readers, and observation catalogs.
- [src/missions](src/missions) holds the body galleries and [lunar mission replays](src/missions/lunar).
- [src/ui](src/ui) holds the search, clock, help, and readouts.
- [public](public) holds the imagery, 3D model files, and larger data assets.

## Data and credits

The app serves a curated catalog and bundled orbital samples. Current spacecraft views are predictions within the displayed coverage dates. The ISS orbit uses NASA/JSC ephemeris samples, loaded separately from the startup bundle. The ISS opens with NASA Model B. Select **Detailed model** in its mission panel to load the larger IGOAL model. Capture replays use archive data, and the gallery links to the original records and credits.

- Telescope imagery and observation metadata come from [MAST](https://mast.stsci.edu/), [AstroPix](https://www.astropix.org/), and mission archives. Telescope trajectories use [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/).
- ISS photography comes from the [Gateway to Astronaut Photography of Earth](https://eol.jsc.nasa.gov/), with [NASA/JSC trajectory data](https://www.nasa.gov/general/spaceflight-nasa-gov-has-been-retired/) and an [official NASA IGOAL model](https://science.nasa.gov/3d-resources/international-space-station-iss-d-igoal/).
- The Milky Way background uses the [NASA SVS deep sky map](https://svs.gsfc.nasa.gov/4851/). Individual mission galleries credit their planetary and lunar imagery.

## Deploy to GitHub Pages

1. In the repository, open **Settings ? Pages** and choose **GitHub Actions** as the source.
2. Push to `main` to run [Deploy SkyFrame Observatory to GitHub Pages](.github/workflows/deploy-pages.yml). You can also run it manually from **Actions** on `main`.
3. Open the published URL from the workflow run. The workflow builds using the Pages base path and uploads `dist/`.

### Refresh spacecraft trajectories

GitHub Actions refreshes ISS and JPL spacecraft predictions every Monday at 8:17 a.m. Central time. A scheduled run deploys only when trajectory data changes. For an extra refresh, open **Deploy SkyFrame Observatory to GitHub Pages** in **Actions**, select **Run workflow** on `main`, and enable **Refresh spacecraft trajectories**. The workflow checks NASA/JSC OEM data for the ISS and JPL Horizons data for Hubble, Webb, Roman, Chandra, Euclid, and TESS. It saves successful updates to `main` and deploys that revision. A failed refresh keeps the previous data for that spacecraft. The workflow summary lists each result. If every refresh fails, the site stays on its current deployment.

Cadence, coverage, prediction status, and alignment tolerances are documented in [plan-files/TRAJECTORY-REFRESH.md](plan-files/TRAJECTORY-REFRESH.md). Validate feeds with `python scripts/refresh-trajectories.py --check`, failure-preserve behavior with `python scripts/verify-trajectory-refresh.py`, and live vector alignment with `python scripts/spotcheck-trajectories.py`.

### Monthly Roman and Webb gallery review

**Review new Roman and Webb images** runs on the first of each month at 14:23 UTC. It checks recent official NASA release pages and adds up to eight replay-ready images to a review pull request. The importer requires image credit, an embedded sky footprint, a matching public MAST observation, and a JPL Horizons position. The run summary lists releases that need manual review. Merging the PR to `main` publishes the catalog through the existing Pages workflow.

Enable **Settings ? Actions ? General ? Workflow permissions ? Allow GitHub Actions to create and approve pull requests** if the organization allows it. The workflow uses the repository token to create or update the PR. It leaves approval and merging to a reviewer.

Run it on demand from **Actions ? Review new Roman and Webb images ? Run workflow** to check a different release window. For a local preview, install Pillow and run `python scripts/refresh-telescope-gallery.py --dry-run`. Use `--source` with an official NASA image page to check a particular release.

Roman visit lists, exposure footprints, and component previews come from `python scripts/refresh-roman-components.py` (needs Pillow, NumPy, and SciPy). It reads the MAST archive for programs 1060, 1059, and 1006, stops if any exposure does not fit the detector template, and keeps a preview only if it matches the published mosaic. `scripts/check-roman-footprints.ts` replays the app's footprint math against the cached archive polygons. `python scripts/validate-sky-registration.py --report` rechecks every image's sky registration and rewrites [plan-files/SKY-REGISTRATION.md](plan-files/SKY-REGISTRATION.md). Reviews done by eye for images the tests cannot decide live in `scripts/sky-registration-manual.json`. [plan-files/ARCHIVE-WORKFLOW.md](plan-files/ARCHIVE-WORKFLOW.md) describes how an image gets into the gallery for each mission, and `python scripts/catalog-coverage.py --write` refreshes its coverage table.

See the [project backlog](plan-files/BACKLOG.md) for open work and release checks. The latest Pages smoke-test notes are in [plan-files/SMOKE-TEST.md](plan-files/SMOKE-TEST.md).
