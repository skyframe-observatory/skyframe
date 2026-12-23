# Viewer performance

## Chrome lab run

The desktop run used a 1280 × 900 viewport at DPR 1 and a local production preview. The phone profile used Chrome emulation at 390 × 844 CSS pixels, DPR 3, 3× CPU slowdown, 5 Mb/s down, and 150 ms latency. Both used a fresh browser context with cache disabled. Headless Chrome used software WebGL, so these measurements help identify regressions and expensive assets. Confirm frame times and interaction targets on physical devices.

| Check | Baseline | After the first pass |
| --- | ---: | ---: |
| Desktop first successful Missions interaction | 1.69 s | 0.58 s |
| Desktop startup transfer | 17.03 MB | 9.72 MB |
| Phone profile first successful Missions interaction | 8.11 s | 7.92 s |
| Phone profile startup transfer | 7.82 MB | 7.82 MB |
| Phone profile first successful Missions interaction, after the chunk split | 7.92 s | 3.19 s (two runs, 3.19 s each) |
| Phone profile startup transfer, after the chunk split | 7.82 MB | 3.39 to 3.62 MB (two runs) |
| Phone profile initial JavaScript, after the chunk split | 3.45 MB | 1.61 MB (main 1.08 MB) |
| Desktop default ISS parts guide, click to visible marker | 20.18 s | 0.48 s |
| Phone profile ISS parts guide, click to visible marker | 2.20 s | 2.01 s |
| Desktop ISS asset requested by the default guide | 60.96 MB | 0.48 MB |
| Desktop Milky Way asset | 9.05 MB | 1.74 MB |
| Roman Fornax A replay image, per request | 2.68 MB JPEG | 0.90 MB WebP |
| Roman Fornax A replay image completed, throttled phone profile | 13.33 s | 4.70 s |

Startup transfer is the sum of completed resource transfers in the first 3.5 seconds after opening Missions on desktop and 11 seconds on the phone profile. The phone’s render buffer was 487 × 928. The first main script transferred about 3.45 MB compressed in both builds. The default ISS model has about 174,000 triangles and the detailed model has about 2.98 million. Explicitly loading the detailed desktop model still took 11.96 seconds before a marker appeared in this run. A software-WebGL drag on that model produced only three frame intervals in the sample, roughly 1.3 seconds each. Lightweight ISS and Earth animation callbacks were frequent, but software-rendered callback cadence does not establish what was presented by the display. Use a Chrome Performance trace on hardware for frame budgets.

Fornax A’s gallery thumbnail transferred about 12 KB. In both image runs, replay controls appeared about 0.2 seconds after clicking. The baseline timing in the table is from the earlier run with the ISS optimizations in place and the original JPEG still in use. Two requests were visible during both cache-disabled runs, so inspect repeat requests with normal caching on hardware. The replacement WebP keeps the 2,000 × 1,321 display resolution. The JPEG and official archive link remain available.

## Budgets for the next run

| Metric | Target |
| --- | --- |
| Cold first successful Missions interaction | ≤5 s at 5 Mb/s and 150 ms latency |
| Completed cold startup transfer | ≤6 MB during the same phone sampling window |
| Initial JavaScript transfer | ≤2 MB compressed |
| Camera drag on physical hardware | p95 ≤33 ms on a midrange phone and ≤20 ms on a representative desktop |
| Default ISS guide | Model ≤0.6 MB and first marker ≤3 s on the phone profile |
| Roman gallery and replay | Thumbnail ≤50 KB, replay preview ≤1 MB, first completed preview ≤4 s at 5 Mb/s |

To reproduce, build and serve a production preview, open an uncached browser session, and apply the viewport, CPU, and network settings above. Start a Performance recording before navigation. Open Missions, drag Earth through one steady two-second motion, and record network bytes and the Frames track. Open the ISS parts guide, time the first marker, and repeat the drag. Test the detailed button separately on desktop. Open Roman and scroll to Fornax A. Track the thumbnail and the replay image to completion, then repeat with normal caching.

The Voyager ephemerides (3.3 MB raw), the Jupiter through Pluto encounter tracks (2.0 MB raw), and the telescope ephemerides (0.8 MB raw) now load as separate chunks through `src/lazyDataset.ts`. The main script went from 9.6 MB raw and 3.47 MB gzip to 3.6 MB raw and 1.13 MB gzip, which is under the 2 MB budget. A cold load fetches the main script, the telescope ephemerides, and the ISS orbit. Voyager data loads when a Voyager view or path opens, and the encounter tracks load when a giant-planet catalog or replay opens. Both also prefetch about 12 seconds after startup, except under Save-Data or a 2G connection. These numbers come from the build output and a Chrome check of which chunks load. The phone profile rerun confirmed the transfer window: the first 11 seconds moved 3.4 to 3.6 MB, and the first Missions interaction succeeded at 3.19 s in both runs. The giant-planet chunks arrived 15 to 17 seconds after load, from the idle prefetch.

Roman component exposures added a build-output cost of about 35 KB gzip to the main script (1.13 to 1.16 MB gzip, 3.72 MB raw), because the Large Magellanic Cloud visit list grew from 1 to 744 entries in `roman-data.json`. The 978 exposure footprints (65 KB raw, 8 KB gzip) load as their own chunk when a visit is selected. Each visit preview is a separate WebP fetched on demand: Fornax A 61 KB on average, Carina 165 KB, and the Large Magellanic Cloud 258 KB at most, all under the 1 MB replay budget. These numbers come from the build output and file sizes, not from a throttled phone run.

## December 23, 2026 lab pass

Mars tracks, Mercury tracks, the Roadster ephemeris, and the Curiosity and Perseverance routes now load as their own chunks through `src/lazyDataset.ts`. The archived samples are the same files as before. A cold production load fetches the main script, the telescope ephemerides, the ISS orbit, and the Roadster ephemeris, because the Roadster locator is drawn on the Earth view. Mars tracks, Mercury tracks, and the rover routes load when those views open. All of them also prefetch about 12 seconds after startup, except under Save-Data or a 2G connection.

| Chunk | Raw | Gzip |
| --- | ---: | ---: |
| Main script | 3.12 MB | 0.89 MB |
| Mars tracks | 311 KB | 143 KB |
| Mercury tracks | 157 KB | 73 KB |
| Roadster ephemeris | 178 KB | 81 KB |
| Curiosity route | 192 KB | 44 KB |
| Perseverance route | 119 KB | 28 KB |

Initial JavaScript on that cold load is about 1.53 MB gzip: main 0.89 MB, telescope ephemerides 0.35 MB, ISS orbit 0.21 MB, and Roadster 0.08 MB. That stays under the 2 MB budget. The deferred route files together are about 0.96 MB raw and 0.37 MB gzip.

The detailed ISS stays the current NASA model: one mesh, 45 primitives, 6,415,155 vertices, 2,975,912 triangles, 44 materials, 114 textures, Draco and WebP, 60.96 MB. The preview stays 10 meshes, 36 primitives, 103,071 vertices, 174,440 triangles, and 0.48 MB. A lower-polygon copy would drop geometry and textures, so it was not shipped. The default desktop view and phones still use the preview. Desktop can still choose Load detailed ISS model.

This pass used a local production preview. An Earth animation-callback sample on that desktop session had a median of 12.5 ms and a p95 of 12.6 ms. That is callback cadence, not a display frame time. The detailed ISS file transferred in 177 ms on localhost. Fornax A’s thumbnail is 12 KB, and the replay WebP is 0.90 MB at 2,000 × 1,321. The Milky Way texture is 1.74 MB. A 390 × 844, DPR 3 session showed Earth, the preview ISS with part markers, and the Milky Way at about 120,895 ly. Localhost fetches were not limited to 5 Mb/s: a 3.12 MB script returned in 81 ms. The throttled phone timings in the table above were not repeated. Physical midrange-phone and representative-desktop drag p95 still need a hardware run.

## Hosting and deep zoom

The tracked public tree was about 522 MB at measurement time, including 207 MB of models, 219 MB of images, and 94 MB of videos. Those are deployable files, not a single visit’s transfer. The current deployment uses GitHub Pages, whose published-site cap is 1 GB and whose monthly bandwidth limit is a soft 100 GB. Check the clean CI artifact size and actual traffic before changing hosts. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

| Option | Bandwidth and storage | Deployment and maintenance |
| --- | --- | --- |
| Keep local previews and link to agency archives for deep zoom | Small local previews. The archive serves full resolution only when opened. | Existing deployment. Check archive links and retain credits and stable image IDs. |
| Generate tile pyramids for selected images | Downloads only visible regions at the chosen zoom. Multiple resolution levels add objects and storage. | Add tile generation, metadata, and a viewer. Validate allocation, image alignment, and cache behavior for each mosaic. |
| Separate heavy media into object storage | Reduces the Pages artifact. Visits still transfer the selected model or image, with storage and request charges depending on the service. | Add versioned URLs, publishing credentials, cache and CORS configuration, and link and rollback checks. |
| Separate observation and trajectory catalogs | Per-mission files can remove unused data from startup. The first mission visit adds a fetch. | Publish catalogs with the app initially. Version their schema and handle fetch failures before considering a separate host. |

Keep the current hosting and archive links for this pass. Revisit tiled previews if multiple high-resolution mosaics exceed the replay budget and visitors need in-app pixel-level zoom. Revisit separate media hosting if the clean Pages artifact approaches 750 MB, bandwidth approaches the published limit, or asset updates begin to dominate deploy time. R2 is one example with no internet egress charge and separately metered storage and operations. At its announced new-subscriber 2027 Standard rate, 0.52 GB would cost about $0.01 per month for storage at list price before free allowances, operations, and any additional services. [IIIF Image API](https://iiif.io/api/image/3.0/) · [Cloudflare R2 pricing update](https://developers.cloudflare.com/changelog/post/2026-12-08-r2-pricing-update/)
