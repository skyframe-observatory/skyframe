# SkyFrame Observatory backlog

Finished work is removed from this list. Each open item is a checkbox. The other files in this folder are listed in [README.md](README.md).

## Expansion ideas: more space to add

Check each item against the existing catalogs before starting. Trajectories come from JPL Horizons or NAIF SPICE, and images from the mission archives under Reference archives. Suggested first picks are marked (start here).

### Spacecraft

- [ ] Solar Orbiter: refresh its trajectory after each later Venus flyby (`scripts/cache-solar-probe-ephemeris.py --craft solar-orbiter`). ESA lists planned flybys on 18 March 2028, 10 June 2029, and 3 September 2030.
- [ ] Spacecraft that met comets and asteroids but have no Horizons trajectory, so the craft itself is not drawn: Vega 1 and 2, Suisei, Sakigake, ICE (the Giacobini-Zinner flyby), and Tianwen-2. Giotto (Halley) and Chang'e 2 (Toutatis) have a milestone on those objects' pages that shows only the comet or asteroid. Their positions could be built from the comet or asteroid ephemeris plus published flyby distances. Halley's 1986 page currently records only Giotto; add dated notes for Vega 1 (March 6), Vega 2 (March 9), Suisei (March 8), Sakigake (March 11), and ICE, which flew through the tail on March 28 after its 1985 Giacobini-Zinner pass.
- [ ] Shape models for the comets and asteroids that still draw a lumpy stand-in: Didymos and Dimorphos (the DART shape bundle on the PDS), Phaethon, Steins, Lutetia, Borrelly, Braille, Annefrank, the Lucy targets, 'Oumuamua, Borisov, and the famous comets with no measured nucleus. Add each to `scripts/fetch-small-body-models.py` and rerun it. Also 3D models of the probes that visited them. ESA SciFleet publishes Giotto, Rosetta, and Philae models.
- [ ] Comet and asteroid landings, sample returns, and diversions already on the mission pages: NEAR landed on Eros (February 12, 2001); Hayabusa touched down twice on Itokawa and returned samples in 2010; Hayabusa2 touched down twice on Ryugu, made an artificial crater, and returned samples in 2020; OSIRIS-REx sampled Bennu at Nightingale and returned 121.6 g in 2023; Philae landed on 67P on November 12, 2014, and Rosetta landed on the comet on September 30, 2016; Stardust caught Wild 2 dust and landed the capsule in 2006; Deep Impact hit Tempel 1 on July 4, 2005; DART hit Dimorphos on September 26, 2022 and shortened its orbit by 32 minutes. Still to add: Hayabusa2's MINERVA-II1 hoppers (September 21, 2018), MASCOT lander (October 3, 2018), and MINERVA-II2 (October 3, 2019) as dated Ryugu milestones; Hera's planned Juventas and Milani cubesats; NEAR Shoemaker has no landing video (only still images exist); Hayabusa has no touchdown video; and active missions (Lucy, Psyche, Hera, Hayabusa2, OSIRIS-APEX) need their trajectories rebuilt as predictions shift (`scripts/cache-small-body-ephemeris.py`).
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

- [ ] Dwarf planet and object gaps (src/scene/bodies/smallBodyDwarfs.ts, smallBodyObjects.ts): Dysnomia, Hiʻiaka and Namaka are drawn from 2000 through 2029. Makemake’s moon is still not drawn, because its orbit is not known well enough to place it. Haumea’s ring is drawn wider than 70 km so it stays visible, and Haumea’s pole is not oriented. Eris, Haumea, Makemake and Sedna are plain ellipsoids at their measured size, and Haumea's three-axis size is a published fit, so replace them if a better shape is published. The Great Comets of 1811 and 1882, Ikeya-Seki and ISON have no measured nucleus, so each is a 2 km placeholder sphere. No public shape model exists for any of the new comets, Phaethon or Duende; Dimorphos has a model but its position is not tracked, so it is not drawn. Sedna is not an official dwarf planet, and the page says so.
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
- [ ] Add a Viewer number to how many users are on the website, just a counter in like the Help button that shows how many live users are viewing the website at the moment would be sick, anyone who has it loaded can be done simply.
- [ ] Mars polish carried over from the finished Mars work: sol-timed rover animation with per-vertex sols (the scrubber is approximate), per-flight Ingenuity animation (the path is a waypoint sequence, not a dense track), extra stills for Hope, Mars Express, and Mariner 4 and 9, and a hosted Psyche time-lapse video (only a news page exists now).

## Reference archives

- [MAST](https://archive.stsci.edu/datadownloads.html), [Roman commissioning datasets](https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets), and [Roman First Images](https://science.nasa.gov/mission/roman-space-telescope/first-images/)
- [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), [JPL satellite catalog](https://ssd.jpl.nasa.gov/sats/discovery.html), [NAIF SPICE archives](https://naif.jpl.nasa.gov/naif/data_pds_archived.html), and [NASA Planetary Data System](https://pds.nasa.gov/)
- [NASA Earth Science missions](https://science.nasa.gov/earth-science/missions/), [NASA Landsat](https://science.nasa.gov/mission/landsat/), and [Voyager planetary voyage](https://science.nasa.gov/mission/voyager/planetary-voyage/)
