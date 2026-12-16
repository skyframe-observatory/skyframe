# SkyFrame Observatory backlog

## Release checks and performance

- [ ] Measure startup bytes and time to first interaction, frame times during camera motion, and gallery and replay loading on representative hardware and a slower connection. Include Earth, the Milky Way, the ISS preview and detailed models, and a Roman mosaic. Set budgets, then optimize asset and bundle loading against them.
- [ ] Evaluate deep-zoom links, tiles, and separate media or catalog storage if measurements justify them. Compare bandwidth, storage, deployment, and maintenance costs before moving off the current setup.

## Mobile optimization

Chrome mobile lab smoke (390 × 844, DPR 3, coarse pointer) covered Earth + Missions, Roman Fornax A replay, portrait/landscape rotation, search + share with a shortened “keyboard” viewport, and visit Next/scrub. Fixed: expand-banner control staying clickable over Upcoming, cramped “Replay reference” chip, and search field under 44 CSS px. Physical mobile smoke also looked good (controls, camera, and replay held up in normal use).

- [ ] Repeat the performance run on a physical midrange phone. Record first successful Missions interaction, bytes transferred through first scene load, and frame times while dragging. For comparison, the Chrome lab run used 390 × 844 CSS pixels at device pixel ratio 3, 3× CPU throttling, 5 Mb/s down, and 150 ms latency. After the tuning pass it recorded a 7.3 s first interaction, 7.76 MB transferred approximately 15 s later, and a 487 × 928 render buffer. Use the phone results to set performance budgets and measure the cold-start JavaScript separately.
- [ ] Before rollout, repeat Voyager 1 Jupiter flyby, ISS Alpenglow in the Himalayas, and a shared Roman Fornax A link on physical iOS and Android. Check system text scaling, VoiceOver and TalkBack, reduced motion, and returning from the app switcher.

## Telescope galleries and replay

- [ ] Document the manual archive workflow for each mission, including stable observation, exposure, and product IDs, public access, preview rights and credits, WCS, UTC start and end, filters, product versions, and composite lineage. Define handling for duplicate reductions, restricted or non-imaging records, and missing previews. Show catalog coverage and update dates. Keep full science products linked to their archives. Extend the existing importer when manual curation becomes a bottleneck.
- [ ] Add verified Roman component exposures where supported. For Fornax A (1060), Carina (1059), and the Large Magellanic Cloud (1006), verify which products contributed to each release and their exact UTC bounds. Add component previews and footprints, label partial coverage, and show the full mosaic by default with a one-click return. Keep previous and next, slider, details, and deep links in sync. The existing visit pointings provide a starting point.
- [ ] Validate sky registration independently. Check the galactic center and another landmark in both spacecraft and replay views. Compare preview corners, crop, scale, rotation, and handedness against an archive sky viewer. Cover cropped, irregular, right-ascension-wrap, and near-pole fields. Verify that the overlay stays aligned while zooming and that the frame opens the correct image details. Check Roman’s Earth-and-Moon framing and keyboard access to an Earth-facing view.
- [ ] Support a labeled sky-only replay when pointing is verified and historical spacecraft position is unavailable. Use an image and notes when pointing is missing. Verify capture intervals, reference timestamps, and shared-link behavior. Decide whether individual exposures should open at midpoint and whether an overlay opacity control would help. Fill available technical details such as integration time, filters, product IDs, colors, and the distinction between capture and publication.

## Optional ideas

- [ ] Consider a toggleable Science Fiction section in Missions for clearly labeled fictional locations or phenomena, such as a cinematic wormhole (interstellar, i think it was out by Saturn as an example of this idea).
- [ ] Sounds, lets add Music and Sounds to the Website. In the upper right I want controls for this to the right of the Search button, it will be a volume button that when clicked opens a fullscreen menu where sliders exist and users can turn down Music or Sound Effects. Sound Effects I want to happen when users click on something (literally anything) when in the Viewer. Missions on the Left sound effects can be silent, I want to see how the Viewer will handle and do sound effects first. Find appropriate sound effects / music to use that is not copyright.
- [ ] I want to add in the Space Shuttle (with models if applicable) and ALL missions that happened with Space Shuttle. This will live under Spacecraft, and I want to be able to in the space shuttle mission tab to be able to see all the ships, all the real launches with replays, real images, and I want everything / as much as we can get in there for the space shuttle.
- [ ] On every single model of a probe or spacecraft, especially (probably mainly ISS), but also all Telescopes, I would love for there to be yellow circles on each of these that when hovering over them will explain what each part of the telescope / ISS is, this will live in missions tab for those specific models, and there will be yellow circles that explain what each part is. Like on Webb for example, the hexagon mirrors can have a yellow circle somewhere that opens a mission tab explaining what that part is. Another example could be docking ports on ISS or view ports where pics are taken from, solar panels, etc.. Basically I just want the models to be interactive as well.
- [ ] Aurora Boralealis need to add somehow, maybe just Pics on all planets that have those.

## Reference archives

- [MAST](https://archive.stsci.edu/datadownloads.html), [Roman commissioning datasets](https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets), and [Roman First Images](https://science.nasa.gov/mission/roman-space-telescope/first-images/)
- [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), [JPL satellite catalog](https://ssd.jpl.nasa.gov/sats/discovery.html), [NAIF SPICE archives](https://naif.jpl.nasa.gov/naif/data_pds_archived.html), and [NASA Planetary Data System](https://pds.nasa.gov/)
- [NASA Earth Science missions](https://science.nasa.gov/earth-science/missions/), [NASA Landsat](https://science.nasa.gov/mission/landsat/), and [Voyager planetary voyage](https://science.nasa.gov/mission/voyager/planetary-voyage/)
