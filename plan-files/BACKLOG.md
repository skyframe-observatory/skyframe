# SkyFrame Observatory backlog

Finished work is removed from this list. Each open item is a checkbox. The other files in this folder are listed in [README.md](README.md).

## Release checks and performance

- [ ] Repeat the Earth, Milky Way, ISS preview and detailed model, and Roman Fornax A checks on a physical midrange phone and a representative desktop. Compare cold startup, camera drag p95, and replay transfer against the [lab baseline and budgets](PERFORMANCE.md).
- [ ] Profile a lower-polygon detailed ISS model and compare transfer, drill-down coverage, and drag performance. Optionally defer the Mars, Mercury, and Roadster data too (about 1 MB raw).
- [ ] Before rollout, repeat Voyager 1 Jupiter flyby, ISS Alpenglow in the Himalayas, and a shared Roman Fornax A link on physical iOS and Android. Check system text scaling, VoiceOver and TalkBack, reduced motion, and returning from the app switcher.

## Telescope galleries and replay

- [ ] Extend the importers where [ARCHIVE-WORKFLOW.md](ARCHIVE-WORKFLOW.md) still relies on manual steps: run `add-hubble-gallery.py` on a schedule, keep the product version and the full exposure list behind a composite, and add Chandra, Euclid, and TESS importers.
- [ ] Confirm which Carina filters the STScI release actually used. The release page does not list them, so the app labels all eight program filters as program data and cannot flag any visit as unused (the Large Magellanic Cloud flags F129 because NASA’s color list omits it).
- [ ] Finish validating sky registration. [SKY-REGISTRATION.md](SKY-REGISTRATION.md) still lists 4 of 111 images as inconclusive: the Webb Centaurus A crop (mirroring is excluded, a 180° turn is not), the Hubble Butterfly Nebula `2009-25f` (no orientation gets a clear star match, so the registration offset may be off too), Webb Rho Ophiuchi `2023-128a`, and Roman Beta Carinae. Check each against its release compass image. Chandra ObsID 3209 is accepted only because it shares ObsID 114's pipeline; confirm it with a known feature such as the NGC 1275 cavities. No catalog field crosses RA 0/360 or sits near a pole, so those cases need a synthetic test.
- [ ] Support a labeled sky-only replay when pointing is verified and historical spacecraft position is unavailable. Use an image and notes when pointing is missing. Verify capture intervals, reference timestamps, and shared-link behavior. Decide whether individual exposures should open at midpoint and whether an overlay opacity control would help. Fill available technical details such as integration time, filters, product IDs, colors, and the distinction between capture and publication.

## Expansion ideas: more space to add

Check each item against the existing catalogs before starting. Trajectories come from JPL Horizons or NAIF SPICE, and images from the mission archives under Reference archives. Suggested first picks are marked (start here).

### Spacecraft

- [ ] (start here) A "Spacecraft by destination" tab in Missions: group the spacecraft pages by where they went (Moon, Mars, Venus and Mercury, Jupiter and Saturn, the Sun, interstellar), so Juno, New Horizons, Cassini, Parker, and the Moon and Mars landers each have a page instead of living only on planet pages. Parker and Solar Orbiter already follow the Voyager pattern and can seed it.
- [ ] Solar Orbiter: replace the schematic model if ESA or NASA publishes a 3D model, and refresh its trajectory after each flyby (`scripts/cache-solar-probe-ephemeris.py`).
- [ ] Spacecraft that met comets and asteroids but have no Horizons trajectory, so the craft itself is not drawn: Vega 1 and 2, Suisei, Sakigake, ICE (the Giacobini-Zinner flyby), and Tianwen-2. Giotto (Halley) and Chang'e 2 (Toutatis) have a milestone on those objects' pages that shows only the comet or asteroid. Their positions could be built from the comet or asteroid ephemeris plus published flyby distances.
- [ ] Shape models for the comets and asteroids that still draw a lumpy stand-in: Didymos and Dimorphos (the DART shape bundle on the PDS), Phaethon, Steins, Lutetia, Borrelly, Braille, Annefrank, the Lucy targets, 'Oumuamua, Borisov, and the famous comets with no measured nucleus. Add each to `scripts/fetch-small-body-models.py` and rerun it. Also 3D models of the probes that visited them.
- [ ] Comet and asteroid gaps: NEAR Shoemaker has no landing video (only still images exist), Hayabusa has no touchdown video, and active missions (Lucy, Psyche, Hera, Hayabusa2, OSIRIS-APEX) need their trajectories rebuilt as predictions shift (`scripts/cache-small-body-ephemeris.py`).
- [ ] Europa Clipper and JUICE, now on their way to the ice moons of Jupiter.
- [ ] Deep-space tracks: Pioneer 10 and 11, the Voyagers leaving the solar system, IBEX, and the heliopause.
- [ ] Stations and crewed craft: Tiangong, Mir, Apollo, Artemis, and Starship test flights.

### Telescopes

- [ ] Spitzer (infrared, retired in 2020, so the archive is complete).
- [ ] Gaia, which also supplies the stars used by the sky-registration check.
- [ ] Kepler and its planet discoveries.
- [ ] SOHO and SDO as solar observatories with public images and timing data.
- [ ] High-energy telescopes next to Chandra: Fermi, Swift, XMM-Newton, NuSTAR, and IXPE.
- [ ] Microwave and far-infrared missions: Planck, Herschel, WMAP, and COBE.
- [ ] Upcoming "coming soon" entries: Ariel, PLATO, and the Habitable Worlds Observatory.

### Planets and other bodies

- [ ] Dwarf planet and object gaps (src/scene/bodies/smallBodyDwarfs.ts, smallBodyObjects.ts): Vesta could get a page of its own like Ceres (it is on the Dawn page). Dysnomia, Hiʻiaka and Namaka are drawn from 2000 through 2029. Makemake’s moon is still not drawn, because its orbit is not known well enough to place it. Haumea’s ring is not drawn. Eris, Haumea, Makemake and Sedna are plain ellipsoids at their measured size, and Haumea's three-axis size is a published fit, so replace them if a better shape is published. The Great Comets of 1811 and 1882, Ikeya-Seki and ISON have no measured nucleus, so each is a 2 km placeholder sphere. No public shape model exists for any of the new comets, Phaethon or Duende; Dimorphos has a model but its position is not tracked, so it is not drawn. Sedna is not an official dwarf planet, and the page says so.
- [ ] Remaining gaps on the famous comet and asteroid pages (`src/scene/bodies/smallBodyObjects.ts`): comet tails are a sketch, not a model. The nucleus sizes of McNaught, Tsuchinshan-ATLAS, 3I/ATLAS, and the Shoemaker-Levy 9 fragments are estimates (the pages say so), so refine them if measurements appear. Shoemaker-Levy 9 tracks the 15 fragments with clear impacts, not all 21. The 3I/ATLAS briefing streams from NASA's site (`remote=True` in the media script) because the recording is huge; it will break if NASA moves the file. The Oort cloud is a generated model, and the belt, Trojans, Kuiper belt, and scattered disc are accurate for a few decades around the element date and drift after a century.
- [ ] Exoplanet systems as a sky-map overlay, such as TRAPPIST-1, Proxima Centauri b, and the Kepler discoveries.

### Moon and planet details

- [ ] Interior cutaway diagrams for Europa, Enceladus, Titan, and Ganymede.
- [ ] Ocean-world facts: Europa and Enceladus plumes, Titan's methane lakes, and Triton's geysers.
- [ ] Named surface features and maps: Olympus Mons, Tycho and the Apollo sites on the Moon, Io's volcanoes, and Pluto's Sputnik Planitia.
- [ ] Orbit details: tidal locking, the Io, Europa, and Ganymede resonance, and eclipse and transit timing.
- [ ] Rings and small moons: Saturn's shepherd moons, Neptune's ring arcs, and the Uranus ring system.
- [ ] Atmosphere and weather: the size of Jupiter's Great Red Spot over time, Saturn's north polar hexagon, and Neptune's Great Dark Spot.

### App features

- [ ] Sky events with dates: eclipses, conjunctions, meteor showers, and transits.
- [ ] More sonification clips for telescopes.
- [ ] Scale tools: a distance and light-travel-time ruler, and a "how long to get there" calculator.

## Optional ideas

- [ ] Consider a toggleable Science Fiction section in Missions for clearly labeled fictional locations or phenomena, such as the wormhole near Saturn in Interstellar.
- [ ] Add auroras, for example as photos on every planet that has them.
- [ ] Mars polish carried over from the finished Mars work: sol-timed rover animation with per-vertex sols (the scrubber is approximate), per-flight Ingenuity animation (the path is a waypoint sequence, not a dense track), extra stills for Hope, Mars Express, and Mariner 4 and 9, and a hosted Psyche time-lapse video (only a news page exists now).
## Reference archives

- [MAST](https://archive.stsci.edu/datadownloads.html), [Roman commissioning datasets](https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets), and [Roman First Images](https://science.nasa.gov/mission/roman-space-telescope/first-images/)
- [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), [JPL satellite catalog](https://ssd.jpl.nasa.gov/sats/discovery.html), [NAIF SPICE archives](https://naif.jpl.nasa.gov/naif/data_pds_archived.html), and [NASA Planetary Data System](https://pds.nasa.gov/)
- [NASA Earth Science missions](https://science.nasa.gov/earth-science/missions/), [NASA Landsat](https://science.nasa.gov/mission/landsat/), and [Voyager planetary voyage](https://science.nasa.gov/mission/voyager/planetary-voyage/)
