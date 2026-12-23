# SkyFrame Observatory

SkyFrame Observatory is a desktop-first, interactive 3D Solar System explorer. Start at Earth, follow an orbit, or open an image to see the viewpoint and time associated with its capture.

## Explore the observatory

- Inspect the Sun, Moon, eight planets, and Pluto. Toggle orbit paths and use the overview views to compare distances.
- Browse Roman, Hubble, Webb, Chandra, Euclid, and TESS observations, then replay their sky fields using archive imagery and spacecraft position data. Composite images use a reference exposure or visit.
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

All scheduled data updates are proposed in pull requests. The Pages workflow builds and deploys after changes reach `main`. Merge data refresh PRs promptly to keep short-window ISS, Hubble, and Chandra predictions current.

| Workflow | Schedule (UTC) | What it proposes |
| --- | --- | --- |
| [Review spacecraft and rover data](.github/workflows/refresh-trajectories.yml) | Mondays 14:17 | ISS, Hubble, Roman, Webb, Chandra, Euclid, TESS and the two Mars rover traverses |
| Same workflow, deep-space scope | Third day of each month 16:37 | Parker Solar Probe, Solar Orbiter, Europa Clipper, JUICE, Lucy, Psyche, Hera, Hayabusa2, OSIRIS-APEX, 3I/ATLAS and Apophis predictions |
| [Review upcoming missions](.github/workflows/refresh-upcoming.yml) | Wednesdays 15:17 | Launch and mission schedule changes, including official agency links |
| [Review new observatory releases](.github/workflows/review-catalog-releases.yml) | Thursdays 15:43 | NASA planetary close-ups with explicit target and credits; new release candidates from NASA, PDS, NASA 3D Resources, JPL, ESA, Chandra, Hubble, Webb, JAXA and SpaceX; bundled catalog and JPL moon-count checks |
| [Review new Roman, Webb and Hubble images](.github/workflows/refresh-telescope-gallery.yml) | First day of each month 14:23 | Replay-ready images with archive metadata and spacecraft geometry |

Each workflow can also be run manually from **Actions** on the default branch. A run without changes produces a summary and no new PR. Images, data and updates that require manual interpretation are queued in `plan-files/RELEASE-REVIEW.md`. Check the run summaries for unavailable sources, incomplete coverage and live-position spot-check results.

Cadence, coverage, prediction status, and alignment tolerances are documented in [plan-files/TRAJECTORY-REFRESH.md](plan-files/TRAJECTORY-REFRESH.md). Validate feeds with `python scripts/refresh-trajectories.py --check`, failure-preserve behavior with `python scripts/verify-trajectory-refresh.py`, and live vector alignment with `python scripts/spotcheck-trajectories.py`.

### Monthly telescope gallery review

**Review new Roman, Webb and Hubble images** checks recent official NASA and ESA/Hubble releases and adds up to eight Roman/Webb and four Hubble replay-ready images to a review pull request. The importers require image credit, an embedded sky footprint, a matching public MAST observation, and a JPL Horizons position. They also keep the product version and the matching exposure list. The same monthly review can add curated Chandra and TESS archive images. Euclid Q1 detector files are large, so those imports are run locally with `python scripts/add-archive-gallery.py --missions euclid`. The weekly release workflow can also add up to six NASA-only credited Photojournal close-ups with explicit planet and mission metadata. They open as stills in the gallery. Other releases are queued for manual media, rights and geometry checks. The NASA Image and Video Library search supplements the agency feeds; each search is bounded and source failures appear in the run summary.

Enable **Settings ? Actions ? General ? Workflow permissions ? Allow GitHub Actions to create and approve pull requests** if the organization allows it. The workflow uses the repository token to create or update the PR. It leaves approval and merging to a reviewer.

Run it on demand from **Actions → Review new Roman, Webb and Hubble images → Run workflow** to check a different release window. For a local preview, install Pillow and run `python scripts/refresh-telescope-gallery.py --dry-run`. Use `--source` with an official NASA image page to check a particular release. Use `python scripts/add-hubble-gallery.py --discover-recent 45 --dry-run` for Hubble. Use `python scripts/add-archive-gallery.py --dry-run` for Chandra, Euclid, and TESS. Run `python scripts/review-catalog-releases.py --offline` for a local catalog check or use `--dry-run` to check agency sources without writing the review queue.

Roman visit lists, exposure footprints, and component previews come from `python scripts/refresh-roman-components.py` (needs Pillow, NumPy, and SciPy). It reads the MAST archive for programs 1060, 1059, and 1006, stops if any exposure does not fit the detector template, and keeps a preview only if it matches the published mosaic. `scripts/check-roman-footprints.ts` replays the app's footprint math against the cached archive polygons. `python scripts/validate-sky-registration.py --report` rechecks every image's sky registration and rewrites [plan-files/SKY-REGISTRATION.md](plan-files/SKY-REGISTRATION.md). `python scripts/validate-sky-registration.py --self-test` checks synthetic fields that cross RA 0/360 or sit near a pole. Reviews done by eye for images the tests cannot decide live in `scripts/sky-registration-manual.json`. [plan-files/ARCHIVE-WORKFLOW.md](plan-files/ARCHIVE-WORKFLOW.md) describes how an image gets into the gallery for each mission, and `python scripts/catalog-coverage.py --write` refreshes its coverage table.

See the [project backlog](plan-files/BACKLOG.md) for open work and release checks. The latest Pages smoke-test notes are in [plan-files/SMOKE-TEST.md](plan-files/SMOKE-TEST.md).
