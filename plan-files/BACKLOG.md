# SkyFrame Observatory backlog

## Release checks and performance

- [ ] Repeat the Earth, Milky Way, ISS preview and detailed model, and Roman Fornax A checks on a physical midrange phone and a representative desktop. Compare cold startup, camera drag p95, and replay transfer against the [lab baseline and budgets](PERFORMANCE.md).
- [x] Reduce the cold JavaScript transfer by deferring planetary encounter data where the initial scene does not need it. Voyager, Jupiter through Pluto, and telescope ephemerides now load as separate chunks (main script 3.47 MB to 1.13 MB gzip). Details are in [PERFORMANCE.md](PERFORMANCE.md).
- [ ] Profile a lower-polygon detailed ISS model and compare transfer, drill-down coverage, and drag performance. Optionally defer the Mars, Mercury, and Roadster data too (about 1 MB raw).

## Mobile optimization

Chrome mobile lab smoke (390 × 844, DPR 3, coarse pointer) covered Earth + Missions, Roman Fornax A replay, portrait/landscape rotation, search + share with a shortened “keyboard” viewport, and visit Next/scrub. Fixed: expand-banner control staying clickable over Upcoming, cramped “Replay reference” chip, and search field under 44 CSS px. Physical mobile smoke also looked good (controls, camera, and replay held up in normal use).

- [ ] Before rollout, repeat Voyager 1 Jupiter flyby, ISS Alpenglow in the Himalayas, and a shared Roman Fornax A link on physical iOS and Android. Check system text scaling, VoiceOver and TalkBack, reduced motion, and returning from the app switcher.

## Telescope galleries and replay

- [ ] Document the manual archive workflow for each mission, including stable observation, exposure, and product IDs, public access, preview rights and credits, WCS, UTC start and end, filters, product versions, and composite lineage. Define handling for duplicate reductions, restricted or non-imaging records, and missing previews. Show catalog coverage and update dates. Keep full science products linked to their archives. Extend the existing importer when manual curation becomes a bottleneck.
- [ ] Add verified Roman component exposures where supported. For Fornax A (1060), Carina (1059), and the Large Magellanic Cloud (1006), verify which products contributed to each release and their exact UTC bounds. Add component previews and footprints, label partial coverage, and show the full mosaic by default with a one-click return. Keep previous and next, slider, details, and deep links in sync. The existing visit pointings provide a starting point.
- [ ] Validate sky registration independently. Check the galactic center and another landmark in both spacecraft and replay views. Compare preview corners, crop, scale, rotation, and handedness against an archive sky viewer. Cover cropped, irregular, right-ascension-wrap, and near-pole fields. Verify that the overlay stays aligned while zooming and that the frame opens the correct image details. Check Roman’s Earth-and-Moon framing and keyboard access to an Earth-facing view.
- [ ] Support a labeled sky-only replay when pointing is verified and historical spacecraft position is unavailable. Use an image and notes when pointing is missing. Verify capture intervals, reference timestamps, and shared-link behavior. Decide whether individual exposures should open at midpoint and whether an overlay opacity control would help. Fill available technical details such as integration time, filters, product IDs, colors, and the distinction between capture and publication.

## Optional ideas

- [ ] Consider a toggleable Science Fiction section in Missions for clearly labeled fictional locations or phenomena, such as a cinematic wormhole (interstellar, i think it was out by Saturn as an example of this idea).
- [ ] Aurora Boralealis need to add somehow, maybe just Pics on all planets that have those.

## Reference archives

- [MAST](https://archive.stsci.edu/datadownloads.html), [Roman commissioning datasets](https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets), and [Roman First Images](https://science.nasa.gov/mission/roman-space-telescope/first-images/)
- [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), [JPL satellite catalog](https://ssd.jpl.nasa.gov/sats/discovery.html), [NAIF SPICE archives](https://naif.jpl.nasa.gov/naif/data_pds_archived.html), and [NASA Planetary Data System](https://pds.nasa.gov/)
- [NASA Earth Science missions](https://science.nasa.gov/earth-science/missions/), [NASA Landsat](https://science.nasa.gov/mission/landsat/), and [Voyager planetary voyage](https://science.nasa.gov/mission/voyager/planetary-voyage/)
