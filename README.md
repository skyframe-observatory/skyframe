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

### Refresh the ISS orbit

In **Actions ? Deploy SkyFrame Observatory to GitHub Pages**, select **Run workflow** on `main` and enable **Refresh NASA ISS orbit data before publishing**. The workflow checks the new coverage, saves the data to `main` when it changes, and deploys that revision. A failed download or validation stops the refresh without replacing the previous prediction. The refresh job needs permission to push the data update to `main`.

To check the NASA feed locally, run `python scripts/refresh-iss-orbit.py --check`.

See the [project roadmap](plan-files/00-start-here.md) and the [deployment story](plan-files/17-github-pages-deployment.md) for the planning history and release checks.
