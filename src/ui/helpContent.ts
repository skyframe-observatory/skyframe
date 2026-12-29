type HelpEntry = {
  term: string
  description: string
  source?: { label: string; url: string }
}

export const about = [
  {
    title: 'About SkyFrame Observatory',
    paragraphs: [
      'SkyFrame Observatory is an interactive 3D observatory. Explore the Solar System in the present, then revisit archived views from space telescopes, the ISS, planetary probes, and lunar missions. An observation replay sets the clock to the capture time or reference observation. When the historical spacecraft position is known, the camera moves to that viewpoint. When pointing is verified and the spacecraft position is unavailable, a labeled sky-only replay places the image on the sky.',
    ],
  },
  {
    title: 'Why there is a white frame',
    paragraphs: [
      'The frame puts an observation image in context. For telescope replays it shows where the instrument was pointed, how the image was oriented, and how much of the sky it covers. A sky-only replay uses the same frame when the historical spacecraft position is unavailable. Zoom out to see where the field sits among the surrounding stars. For dated spacecraft surface photos, the default is a textured image frame along the reconstructed sightline (ISS, Earth observation, Mercury, Venus, Mars, and outer-planet viewpoints). A surface footprint outline is used only when the observation is large enough to read as an area on the globe, such as LROC strips on the Moon. The published image may be a crop within a larger footprint.',
    ],
  },
  {
    title: 'Try an observation replay',
    paragraphs: [
      'Find a photo in Missions or Search and open its replay. Pan around the frame or zoom in for a closer look. Open Technical details for the available capture times, coordinates, and sources. Some published images combine multiple observations, so the replay can use a reference observation to place the image in the scene. Select Return to Now to resume exploring the present.',
    ],
  },
]

export const guide = [
  {
    title: "Start exploring",
    paragraphs: [
      "SkyFrame Observatory combines a present-time 3D Solar System with archived observations, spacecraft flights, and mission galleries. Start with Earth, search for an object, or pick a photo or flight to visit its time and viewpoint.",
      "Galaxy View in Overview, or the small star at the upper left beside SkyFrame Observatory, opens a voyage out of the Solar System. Choose Galaxy View, or click the star once, to start at the planets, then scroll out toward the Milky Way.",
      "Missions and Upcoming share the left drawer. Missions contains facts, models, galleries, audio, and replays. Upcoming lists scheduled milestones and links to agency updates or coverage. On a phone, use Close at the top of the drawer to give the viewer more room.",
    ],
  },
  {
    title: "Find an object, mission, image, or star",
    paragraphs: [
      "The top magnifying glass searches objects, missions, and images. Press / to open it with the keyboard. Open a result to jump to its page or replay. Select the current object name in the upper-right scene label to reopen its page without moving the camera, or use the square beside it to hide or restore the label.",
      "For constellations, use the dedicated search beside the constellation dropdown in Missions. It also matches the names of connected stars.",
      "The top search also finds featured exoplanet systems and upcoming sky events. To find any confirmed system, use the search beside the exoplanet dropdown in Missions. The search inside Sky events covers every listed event.",
    ],
  },
  {
    title: "Move around the 3D view",
    paragraphs: [
      "Drag with a mouse or one finger to rotate around the object, and scroll or pinch to zoom. With the viewer focused, use the arrow keys to rotate, + or − to zoom, and Home to reset. The lower-left buttons also zoom. Flashlight or F lights the night side of a planet or moon, except Earth. Tap the navigation tip to collapse or restore it.",
      "Choose Inspect to frame the whole planet or moon. Hover or focus an object marker on desktop for its shortcuts. On touch screens, tap the object or use Missions to open its page. Scroll inside a drawer to read without turning the camera.",
    ],
  },
  {
    title: "Quick views and scale comparisons",
    paragraphs: [
      "The lower-right controls jump to Earth, or open Go to for telescopes, spacecraft, planets, dwarf planets, moons, and comets and asteroids. On smaller screens, open Views & orbits to see the menus. Overview includes wide views such as the Solar System, Galaxy View, Earth & Moon, and the paths of Voyager, Parker Solar Probe, Solar Orbiter, Europa Clipper, and JUICE.",
      "Choose Planet sizes in Overview or Compare planet sizes in Help to compare diameters side by side. In Planet sizes, drag to pan, right-drag or twist with two fingers to orbit, and zoom in to inspect smaller moons. Use wide orbit views to compare paths and distances. Models, markers, or paths can be enlarged or simplified for visibility. Check the view notes for its scale.",
      "Galaxy View in Overview opens the same voyage as the small star at the upper left. The camera starts at the planets. Scroll out through the Oort cloud and nearby stars to a 3D Milky Way. The scale wheel on the right shows how far the camera is from the Sun. Scroll back in to return to the planet orbits. Back to Earth leaves the voyage. The star stays in the top bar if you want that shortcut.",
    ],
  },
  {
    title: "Orbits, moons, rings, and L2",
    paragraphs: [
      "Open Orbits to show or hide paths by category and check the line-style legend. The same toggles are at the top of the matching Missions sections. Main moon orbits appear around their parent planet. All moons reveals smaller satellites where offered. Pluto’s five moons are shown together. The moon menu groups moons by planet and lists them from nearest to farthest within each group.",
      "Jupiter, Saturn, Uranus, and Neptune have a Rings toggle. The rings start on. Saturn also has a Shepherd moons toggle for Pan, Daphnis, Atlas, Prometheus, and Pandora. Uranus has a Ring moons toggle for Cordelia, Ophelia, and Mab. Neptune has a Ring arcs toggle for the Adams-ring arcs and Galatea. On Webb, Roman, and Euclid, Show Sun–Earth L2 adds the Earth–Sun axis and the region where those telescopes orbit.",
      "On a planet or moon page, Show poles and magnetic field draws the spin axis and a simple magnetic-field sketch. The camera pulls back so the whole body, poles, and field stay in view. The longer end of the pale line is the north pole. The curved arrow around that pole shows which way the body is spinning.",
    ],
  },
  {
    title: "Constellation lines, stars, and artwork",
    paragraphs: [
      "Turn on Constellations in Orbits, or with the Constellations button in the Missions Constellations section, to see lines and names fade in as you look around the sky. On desktop, hover over a constellation to highlight it and click to select it. In Missions, choose a constellation and select View constellation to center its sky direction.",
      "The selected figure turns yellow. Its page includes right ascension and declination, connected stars, artwork, and the figure’s origin or a fact about it. The view points along the constellation’s direction from the Solar System. Its stars can be at different distances.",
    ],
  },
  {
    title: "Exoplanets on the sky",
    paragraphs: [
      "Turn on Exoplanets in Orbits, or in the Missions Exoplanets section, to mark every star with confirmed planets. Colors show which observatory found them: Kepler, K2, TESS, or other observatories. Rings mark featured systems.",
      "On desktop, hover over a marker and click it to open that system. You can also choose a system in Missions and select View on the sky. The Kepler page lists Kepler and K2 discoveries with the same details.",
    ],
  },
  {
    title: "Sky events",
    paragraphs: [
      "Open Sky events in Missions to browse eclipses, transits, meteor showers, conjunctions, planet events, full Moons, seasons, and asteroid flybys from 2001 through 2099. Filter by type, choose a year, or switch between highlights and all events.",
      "View on the sky moves the scene to that date and looks toward the event from Earth. Select Now to return to the present. Upcoming also lists sky events for the next year, and Sky events in Orbits marks the next highlights on the sky.",
    ],
  },
  {
    title: "Planetary atlas",
    paragraphs: [
      "Planetary atlas in the Missions tab lists thousands of named craters, mountains, plains, and landing sites on planets and moons. Choose a world, filter by type, or search for a place. Selecting a place flies the camera there and shows a description, a photo or map view, and its size.",
      "Show Planetary atlas on a planet or moon page opens the places for that world. Surface labels names places directly on the world you are viewing. Select a label to open that place. Measure in Scale tools puts the place’s size on the ruler.",
    ],
  },
  {
    title: "Scale tools",
    paragraphs: [
      "Scale tools in the top banner, available in the main view, measures the distance between any two objects and how long light takes to cross it. It starts with whatever you are viewing. Choose new objects, swap them, enter your own distance, or drag the marker along the ruler.",
      "How long to get there times a trip at everyday and spacecraft speeds, or at a speed you enter. Image scale shows the distance and coverage of telescope, planet, and spacecraft images. Click two points on a telescope image to measure between them.",
    ],
  },
  {
    title: "Spacecraft and telescope model parts",
    paragraphs: [
      "Inspect a telescope, ISS, or Voyager, then choose Explore model parts. Select a yellow circle on the model to open a part description, or choose it from Parts list in the top banner. Close the description with its X. Hide model parts removes the yellow circles.",
      "ISS uses a lighter preview for quicker loading. Where available, Load detailed model switches to the higher-detail asset. Phones use the lightweight ISS view. While a model loads, the viewer shows a notice near the bottom.",
    ],
  },
  {
    title: "Mission archives, launch footage, and landings",
    paragraphs: [
      "Browse mission groups in the planet or moon page, then expand an individual mission for its photos, history, and available replays. Look for landing-site markers and surface galleries, including Apollo and the Huygens landing on Titan.",
      "Spacecraft by destination in Missions groups the same spacecraft by where they went: the Moon, Mars, Venus and Mercury, Jupiter and Saturn, Uranus and Neptune, Pluto, the Sun, and interstellar space. Each one opens its own page, with the photos, facts, and replays already on the planet pages. Voyager, Parker Solar Probe, Solar Orbiter, Europa Clipper, and JUICE still open their existing pages.",
      "The Space Shuttle page groups flights by orbiter, with mission objectives, selected photography, and launch replays. Telescope launch histories cover the ascent or deployment where available, and Hubble’s page includes Space Shuttle servicing missions. Voyager’s page shows its path, instrument history, and Golden Record audio. Parker Solar Probe and Solar Orbiter have pages with their orbits, Venus flybys, and closest solar passes; choosing a milestone sets the clock to that moment. Europa Clipper and JUICE have pages with their paths to Jupiter. While the clock is between launch and Jupiter arrival, the Missions list shows a live cruise: still flying, the share of the trip so far, and the days left to Jupiter. Before launch the list says how many days remain until launch, and after arrival it says At Jupiter.",
      "Comets & Asteroids in Missions (closed until you open it) has 15 spacecraft missions, from Galileo and NEAR Shoemaker to Rosetta and Philae, OSIRIS-REx, Hayabusa2, DART, and Lucy, and 23 famous comets and asteroids with no spacecraft: Halley, Hale-Bopp, Hyakutake, McNaught, NEOWISE, Tsuchinshan-ATLAS, Swift-Tuttle, Encke, Ikeya-Seki, ISON, the Great Comets of 1811 and 1882, Shoemaker-Levy 9, 'Oumuamua, Borisov, 3I/ATLAS, Apophis, Duende, Phaethon, Toutatis, Eros, Bennu, and Vesta. Each page has real photos and videos, published facts about the target, and dated milestones such as touchdown, impact, perihelion, or closest approach to Earth that set the clock and frame the spacecraft or the object. Comet tails are a sketch of where they point. Bodies with a published shape model, such as Bennu, Eros, Ryugu, Itokawa, Vesta, Ceres, Halley, 67P, Arrokoth, Lutetia, Steins and Didymos, are drawn from it at the real size; the rest are plain stand-ins at their published size, and the page says so. On any body's page you can load your own .glb model to replace the shape for the session; it stays in your browser. Shoemaker-Levy 9 tracks 15 of its fragments, each until it hits Jupiter. In Orbits, Small bodies turns on dots for the asteroid belt, the Jupiter Trojans, the Kuiper belt, and the scattered disc (real orbits, moved to the clock date), and a labeled model of the Oort cloud, which is far enough out that you have to zoom a long way back to see it. Missions also has a Dwarf planets menu, and Go to in the camera bar lists them, with Ceres, Eris, Haumea, Makemake and Sedna, each with photos, facts and milestones. Orbits has a Dwarf planet orbits toggle that draws their orbits and puts a hoverable marker on each one, like the planets. Opening a comet, asteroid or dwarf planet zooms to where it is now, or frames its route if it is not in range at the current date. No spacecraft has seen Eris, Haumea, Makemake or Sedna up close, so they are drawn as smooth ellipsoids at their measured size, tinted to how they look in telescopes. Haumea’s ring is drawn in its equator, wider than the real ring so it stays visible; zoom in on Haumea to see it, because opening Haumea also frames the moons. Dysnomia, Hiʻiaka, and Namaka each have their own page, opened from the Dwarf planets menu, from Go to, from search, or from the dwarf planet’s page. Dysnomia is drawn beside Eris, and Hiʻiaka and Namaka beside Haumea, from 2000 through 2029. Makemake’s moon is left off, because its orbit is not known well enough to place it. Ceres and Sedna have no known moons.",
    ],
  },
  {
    title: "Replay a flyby, orbit, or launch",
    paragraphs: [
      "Use Replay where a trajectory is available. Follow probe or Follow spacecraft keeps the camera with the vehicle. Fit path shows the route from farther away. Use the play and pause controls, speed menu, timeline slider, or named events to revisit a specific part of the flight.",
      "Check the replay notes for coverage, scale, and whether the path is recorded, reconstructed, planned, or illustrated. Recorded flight timelines may start after liftoff. Return to Now leaves the flight replay and takes you back to the associated planet or view at the present time.",
    ],
  },
  {
    title: "Replay a photo and read its frame",
    paragraphs: [
      "A replay sets the scene to the capture time or a documented reference observation. For telescope photos, the white frame shows the pointing, orientation, and field of view in the sky. A sky-only replay uses that same frame when the historical spacecraft position is unavailable. Overlay opacity fades the image so the surrounding stars stay visible. For surface photos it places the textured image along the reconstructed line of sight. Some lunar LROC observations instead draw a footprint on the Moon.",
      "When pointing is missing, the gallery opens the image and its notes. For ISS imagery, Show capture location gives an exterior view of the camera sightline. A replay can use an approximate photo center when the precise location is unavailable. If offered, Skip camera move jumps straight to the view, Return to frame restores the composition, and Share replay creates a link to that observation, visit, or release image.",
    ],
  },
  {
    title: "Compare telescope views and browse galleries",
    paragraphs: [
      "Open a featured image from a telescope’s page. Full image shows the published mosaic. For Roman mosaics, choose an archive visit to see its exact UTC span, its detector footprints, and, for most visits, a checked single-detector preview drawn over the mosaic; the label marks it as partial coverage, and Full mosaic returns to the published image. Individual visits and single exposures open at the midpoint of the recorded interval. Technical details records the available capture interval, reference timestamp, publication date, instrument, filters, product IDs, colors, geometry, and sources. Compare telescope views switches between available instruments for the same subject.",
      "Planet close-ups and solar images can open in a larger gallery viewer with captions and credits. Solar gallery images open without moving the scene camera. Roman’s Beta Carinae movie includes a narrated tour with captions and a starlight cancellation animation.",
    ],
  },
  {
    title: "Sound settings, mission audio, and sonifications",
    paragraphs: [
      "Use the speaker beside the pin to choose an ambient track, play or pause music, or mute all audio. Separate sliders control music, sound effects, and mission playback. Unmute restores their previous levels. The playlist advances automatically. Drag Track position to move through the current song. Track credits and licenses sit below the sliders.",
      "Open the audio dropdown on an object’s Missions page to hear recordings or data sonifications. Earth has field recordings, Mars has rover microphone tracks, and Voyager has Golden Record greetings. Pluto’s clip turns measured temperature and pressure into tones. Clip labels and credits describe how each was made. Mission playback quiets the background music.",
    ],
  },
  {
    title: "Read the clock and the top banner",
    paragraphs: [
      "Now returns to Earth at the current time. During a replay the clock follows the pictured observation or the selected point along the flight. Replay reference identifies a viewpoint based on a reference observation, such as one visit in a published mosaic. Sky-only replay marks a pointing replay whose historical spacecraft position is unavailable. The time zone button switches between UTC and your local display without changing the moment.",
      "Info opens the readout on mobile. Depending on the view, the banner can show distance, light time, altitude, sky direction, gravity, or surface conditions. A range label with a two-way arrow switches between Earth and Sun references. The pin keeps the full banner open. When it collapses, the expand button, speaker, and pin remain available.",
    ],
  },
  {
    title: "Understand data, predictions, and credits",
    paragraphs: [
      "The scene clock selects the time used by the viewer. Spacecraft positions use the available mission ephemerides or predictions, and a position can be unavailable outside that coverage. Some natural satellite orbits or spacecraft routes use approximations. A gallery or photo may still be available when the corresponding position is missing.",
      "Look at the object card, gallery caption, audio player, or replay’s Technical details for image, model, trajectory, and instrument credits. Units and Abbreviations explain the readout. Formulas covers the math behind circular orbits, launch burns, trajectory changes, and tracking.",
    ],
  },
  {
    title: "Use SkyFrame on phones and without 3D",
    paragraphs: [
      "Use one finger to rotate and two fingers to pinch. Collapse the left drawer for extra room and open Info only when you need the top readout. On narrow replay screens, swipe across the playback controls to reach the rest of the row.",
      "If WebGL is unavailable, browse Missions and supported galleries from the same menus. For large spacecraft models and the widest replay controls, use a desktop browser. The viewer and launch replays respect the device’s reduced-motion preference where supported.",
    ],
  },
]

export const units: HelpEntry[] = [
  { term: 'AU · Astronomical unit', description: 'A distance of exactly 149,597,870.7 kilometers, or about 93 million miles. It is roughly the Earth–Sun distance.', source: { label: 'NASA explanation', url: 'https://science.nasa.gov/wp-content/uploads/2023/09/Transit_Math-2.pdf#page=71' } },
  { term: 'km · Kilometer', description: 'A metric distance of 1,000 meters. One kilometer is about 0.621 miles.' },
  { term: 'mi · Mile', description: 'The statute mile used for US distances. One mile is exactly 1.609344 kilometers.' },
  { term: 'm · Meter and µm · Micrometer', description: 'A meter is a metric length. A micrometer is one millionth of a meter and is used for wavelengths in camera filter specifications.' },
  { term: '° · Degree', description: 'An angle equal to 1/360 of a full turn. SkyFrame Observatory uses degrees for sky directions and surface coordinates.' },
  { term: 's, min, h · Seconds, minutes, hours', description: 'Time units used for the clock and light travel. A minute contains 60 seconds and an hour contains 60 minutes.' },
  { term: 'One-way light time', description: 'How long light takes to cross the displayed distance in one direction. Light covers 1 AU in about 8 minutes 19 seconds.' },
  { term: 'ly · Light-year', description: 'The distance light travels in one year, about 9.46 trillion kilometers. Astronomers use it for distances to stars and galaxies.' },
  { term: 'Range, altitude, and diameter', description: 'Range is a distance from a stated reference, such as Earth’s center. Altitude is height above the reference surface. Diameter measures across an object through its center.' },
]

export const glossary: HelpEntry[] = [
  { term: 'N, S, E, W · North, south, east, west', description: 'N and S are latitude directions from the equator. E and W are longitude directions from the prime meridian. For example, 20° S / 45° E means 20 degrees south latitude and 45 degrees east longitude.' },
  { term: 'RA · Right ascension', description: 'The eastward angle around the celestial equator from a reference direction. SkyFrame Observatory displays it in degrees from 0° to 360°. Sky catalogs also commonly use hours, where 1 hour of RA equals 15°.' },
  { term: 'Dec · Declination', description: 'The angle north or south of the celestial equator, from −90° to +90°. Positive means north and negative means south.' },
  { term: 'J2000 · Julian epoch 2000.0', description: 'A standard astronomical reference epoch used to define coordinate axes. The J2000 label describes the coordinate frame used for a value. The clock gives the date of the view.' },
  { term: 'ICRS / ICRF', description: 'International Celestial Reference System and International Celestial Reference Frame. The system defines sky coordinate directions and the frame realizes them using stable celestial sources.', source: { label: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/ICRS_doc' } },
  { term: 'UTC · Coordinated Universal Time', description: 'A common time standard for observation records. CST and CDT are examples of local zone abbreviations. AM refers to midnight through before noon and PM to noon through before midnight.' },
  { term: 'L1 / L2 · Lagrange points', description: 'Regions in a two-body system where gravity and orbital motion allow a spacecraft to stay near the same position relative to the two bodies. DSCOVR operates around Sun–Earth L1. Webb, Roman, and Euclid fly halo orbits around Sun–Earth L2. Their mission panels include a Show Sun–Earth L2 toggle for the shared halo band in the viewer.' },
  { term: 'DSCOVR / EPIC', description: 'Deep Space Climate Observatory and Earth Polychromatic Imaging Camera. EPIC takes the full-disk Earth images used in the DSCOVR replays.', source: { label: 'NASA DSCOVR mission', url: 'https://science.nasa.gov/mission/dscovr/' } },
  { term: 'LRO / LROC', description: 'Lunar Reconnaissance Orbiter and Lunar Reconnaissance Orbiter Camera. LROC images and observation metadata are used for the Moon replays.' },
  { term: 'WFI · Wide Field Instrument', description: 'Roman’s main camera. Codes such as F062, F146, F158, and F213 name filters that admit different wavelength bands. In a released composite, these measurements may be assigned visible colors.', source: { label: 'NASA Roman filter specifications', url: 'https://science.nasa.gov/mission/roman-space-telescope/wfi-technical/' } },
  { term: 'Visit, exposure, mosaic, footprint, and frame', description: 'A visit is a scheduled group of observations. An exposure is an individual image capture. A mosaic combines multiple images. A footprint is the outline of the observed area on the sky or a surface. A frame is the textured published image placed in the 3D view along the reconstructed sightline or sky field, usually with a white border.' },
  { term: 'STScI / MAST', description: 'Space Telescope Science Institute and the Mikulski Archive for Space Telescopes. MAST is hosted by STScI and provides access to observations from missions including Roman, Hubble, and Webb.', source: { label: 'About MAST', url: 'https://archive.stsci.edu/about-mast' } },
  { term: 'JPL / Horizons', description: 'NASA’s Jet Propulsion Laboratory and its service for looking up or calculating solar-system positions over time. An ephemeris is a table of positions or other motion data over time.', source: { label: 'JPL Horizons', url: 'https://ssd.jpl.nasa.gov/horizons/' } },
  { term: 'HST / JWST / NIRCam', description: 'Hubble Space Telescope, James Webb Space Telescope, and Near-Infrared Camera, the Webb instrument behind some of the mission gallery images.' },
  { term: 'Spitzer / IRAC / MIPS', description: 'Spitzer Space Telescope, Infrared Array Camera, and Multiband Imaging Photometer. Spitzer observed in infrared from 2003 to 2020. IRSA now holds the public archive.', source: { label: 'NASA Spitzer mission', url: 'https://science.nasa.gov/mission/spitzer/' } },
  { term: 'Kepler / K2 / KOI', description: 'NASA’s Kepler Space Telescope found exoplanets by watching for transits from 2009 to 2018. K2 was its second mission after a reaction wheel failure. A KOI, or Kepler Object of Interest, is a star that showed a possible transit.', source: { label: 'NASA Kepler mission', url: 'https://science.nasa.gov/mission/kepler/' } },
  { term: 'Gaia / DPAC', description: 'ESA’s Gaia mission mapped star positions, motions, brightness, and colours. DPAC is the Data Processing and Analysis Consortium that built the public catalogs and sky maps. Science observations ended on January 25, 2025.', source: { label: 'ESA Gaia mission', url: 'https://sci.esa.int/web/gaia/' } },
  { term: 'SDO / AIA', description: 'Solar Dynamics Observatory and Atmospheric Imaging Assembly, the NASA solar mission and instrument credited on some Sun images.' },
  { term: 'MRO / HiRISE', description: 'Mars Reconnaissance Orbiter and High Resolution Imaging Science Experiment, the spacecraft and camera behind the Mars orbital close-ups.' },
  { term: 'NASA / NOAA / ESA / CSA', description: 'National Aeronautics and Space Administration, National Oceanic and Atmospheric Administration, European Space Agency, and Canadian Space Agency. They appear in mission and image credits.' },
  { term: 'GSFC / SVS / Gaia / DPAC', description: 'Goddard Space Flight Center and Scientific Visualization Studio produced the sky map using star catalogs including ESA’s Gaia data. DPAC is Gaia’s Data Processing and Analysis Consortium.' },
  { term: 'Caltech/IPAC', description: 'The astronomy data and science center at the California Institute of Technology. It appears in Roman release credits.' },
  { term: 'CC BY / CC BY-NC-SA', description: 'Creative Commons Attribution and Attribution–NonCommercial–ShareAlike licenses. Follow the license link in the source credit for its exact terms.' },
]
