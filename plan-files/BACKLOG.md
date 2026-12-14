# SkyFrame Observatory backlog

## Release checks and performance

- [ ] Smoke-test the deployed GitHub Pages build in desktop Chrome. Check direct links and refreshes for Earth, a planetary gallery, the nine original featured telescope replays, and a Roman mosaic component. Exercise Now, Skip, Return to Now, keyboard and screen-reader navigation, reduced motion, unavailable imagery or positions, stale trajectories, and the no-3D fallback. Record the workflow run, deployed commit, artifact size, and rollback procedure.
- [ ] Measure startup bytes and time to first interaction, frame times during camera motion, and gallery and replay loading on representative hardware and a slower connection. Include Earth, the Milky Way, the ISS preview and detailed models, and a Roman mosaic. Set budgets, then optimize asset and bundle loading against them.
- [ ] Evaluate deep-zoom links, tiles, and separate media or catalog storage if measurements justify them. Compare bandwidth, storage, deployment, and maintenance costs before moving off the current setup.

## Mobile optimization

- [ ] Start with the Earth view, Missions drawer, and one telescope replay on iOS Safari and Android Chrome. Check portrait and landscape at 320–430 CSS pixels wide. Record clipped controls, overlapping panels, accidental taps, and lost camera or replay state after rotation.
- [ ] Make the first mobile pass a layout and touch update. Keep the 3D view visible with a collapsible Missions panel, allow galleries to scroll independently, and keep the clock and Return to Now within reach. Give controls at least 44 × 44 CSS pixels of tappable area and account for notches and browser chrome.
- [ ] Verify one-finger camera movement, pinch-to-zoom, and normal scrolling inside drawers and galleries. Test opening a moon or telescope from the scene, replaying an image, and closing its details without moving the camera accidentally.
- [ ] Measure time to first interaction, asset transfer, and camera smoothness on a midrange phone and a throttled connection. Use the measurements to tune render resolution, defer detailed meshes and textures until needed, and load gallery thumbnails before full images. Keep mission details and image browsing available if WebGL fails.
- [ ] Before wider rollout, repeat the mobile walkthrough for a planetary flyby, an ISS image, and a shared replay link. Check large text, screen-reader labels, reduced motion, and recovery after backgrounding the browser.

## Telescope galleries and replay

- [ ] Add more Roman, Hubble, and Webb images. Review remaining Roman First Images releases and whether Beta Carinae warrants a full movie view alongside the existing still. Add timed Chandra and Euclid replays where public exposure records, pointing, and spacecraft positions can be matched.
- [ ] Document the manual archive workflow for each mission, including stable observation, exposure, and product IDs, public access, preview rights and credits, WCS, UTC start and end, filters, product versions, and composite lineage. Define handling for duplicate reductions, restricted or non-imaging records, and missing previews. Show catalog coverage and update dates. Keep full science products linked to their archives. Extend the existing importer when manual curation becomes a bottleneck.
- [ ] Add verified Roman component exposures where supported. For Fornax A (1060), Carina (1059), and the Large Magellanic Cloud (1006), verify which products contributed to each release and their exact UTC bounds. Add component previews and footprints, label partial coverage, and show the full mosaic by default with a one-click return. Keep previous and next, slider, details, and deep links in sync. The existing visit pointings provide a starting point.
- [ ] Validate sky registration independently. Check the galactic center and another landmark in both spacecraft and replay views. Compare preview corners, crop, scale, rotation, and handedness against an archive sky viewer. Cover cropped, irregular, right-ascension-wrap, and near-pole fields. Verify that the overlay stays aligned while zooming and that the frame opens the correct image details. Check Roman’s Earth-and-Moon framing and keyboard access to an Earth-facing view.
- [ ] Support a labeled sky-only replay when pointing is verified and historical spacecraft position is unavailable. Use an image and notes when pointing is missing. Verify capture intervals, reference timestamps, and shared-link behavior. Decide whether individual exposures should open at midpoint and whether an overlay opacity control would help. Fill available technical details such as integration time, filters, product IDs, colors, and the distinction between capture and publication.
- [ ] Verify the scheduled ISS and JPL refreshes on Pages, including preserving the last usable data after a source failure. Document cadence, retrieval time, prediction status, coverage, and tolerances by mission. Spot-check historical and current vectors and marker/path alignment against independent references in matching frames and units. Keep orbit paths legible without relying on color alone.

## Solar System galleries and missions

- [ ] **Shared audit.** Compare existing moon and spacecraft inventories with agency catalogs. Fill gaps in moon stats, named and provisional satellites, international visitors, gravity assists, deployed vehicles, and documented failed missions. Add inner, major, and irregular moon filters where useful. Independently check one moon position and spacecraft checkpoint per system. Preserve stable IDs, source credits, UTC, frame and coverage metadata, and labels for approximate views.
- [ ] **Mercury.** Add a dated MESSENGER image replay with sourced observer position and a surface footprint where available. Add a finite Mariner 10 encounter replay and extend to separate BepiColombo cruise, flyby, and orbital phases when validated trajectories are available.
- [ ] **Venus.** Add a georeferenced Magellan radar view and a Venera landing-site image replay. Audit Pioneer Venus multiprobe and Vega subcraft entries. Add descent and balloon paths where timed archive data supports them, with documented milestones for the rest.
- [ ] **Earth and Moon.** Expand lunar mission data and surface context. Connect Earth’s overview to existing views and group spacecraft by orbit and mission type. Add Landsat, Terra, Aqua, Sentinel, selected weather spacecraft such as GOES, and historic Skylab, Mir, and Shuttle records as data permits. Start with one Earth-observation replay that has a documented capture time, sensor, viewpoint, and footprint.
- [ ] **Mars.** Add a verified rover camera pose or ground panorama and an orbital image with a sourced footprint. Expand timed rover traverses and Ingenuity flight replays where data supports them. Audit earlier and attempted missions and link Phobos and Deimos galleries to documented encounters.
- [ ] **Jupiter.** Verify a JunoCam atmospheric replay and a Galileo moon image at their actual capture locations. Check that the Galileo atmospheric probe milestone identifies its documented entry location and that passing spacecraft are limited to supported encounter windows.
- [ ] **Saturn.** Verify replay geometry for a Cassini Enceladus frame, a Huygens descent or surface image, and a ring image in Saturn’s ring plane. Check that the Grand Finale identifies atmospheric entry and that Pioneer and Voyager markers appear within documented encounter windows.
- [ ] **Uranus.** Validate the tilted ring and moon geometry and the Voyager Miranda frame against archive data. Add or verify Hubble and Webb disk and ring observations with their own Earth-region viewpoints.
- [ ] **Neptune.** Validate Triton’s retrograde motion and the Neptune and Triton Voyager replay geometry. Add remote Hubble or Webb comparisons and tie historical features such as the Great Dark Spot to their observation dates.
- [ ] **Pluto.** Cross-check all five moons against the Pluto–Charon barycenter at the flyby epoch. Verify distinct Pluto and Charon image capture times and viewpoints. Consider a separate Arrokoth destination in New Horizons mission history.

## Optional ideas

- [ ] Consider a toggleable Science Fiction section in Missions for clearly labeled fictional locations or phenomena, such as a cinematic wormhole (interstellar, i think it was out by Saturn as an example of this idea).

## Upcoming Tab

- [ ] When I click on the Upcoming tab, and I want to view a Rocket Launch, it should take me directly to the source so I can view the rocket launch, or at least take me to NASA / SpaceX YouTube or wherever they livestream the launches, keep the API in there for the source but maybe a smaller button, and make the main link on a launch bring you to where they will be livestreaming the launch

## Reference archives

- [MAST](https://archive.stsci.edu/datadownloads.html), [Roman commissioning datasets](https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets), and [Roman First Images](https://science.nasa.gov/mission/roman-space-telescope/first-images/)
- [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), [JPL satellite catalog](https://ssd.jpl.nasa.gov/sats/discovery.html), [NAIF SPICE archives](https://naif.jpl.nasa.gov/naif/data_pds_archived.html), and [NASA Planetary Data System](https://pds.nasa.gov/)
- [NASA Earth Science missions](https://science.nasa.gov/earth-science/missions/), [NASA Landsat](https://science.nasa.gov/mission/landsat/), and [Voyager planetary voyage](https://science.nasa.gov/mission/voyager/planetary-voyage/)
