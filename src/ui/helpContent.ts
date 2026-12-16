type HelpEntry = {
  term: string
  description: string
  source?: { label: string; url: string }
}

export const about = [
  {
    title: 'About SkyFrame Observatory',
    paragraphs: [
      'SkyFrame Observatory is an interactive 3D observatory. Explore the Solar System in the present, then revisit archived views from space telescopes, the ISS, planetary probes, and lunar missions. An observation replay moves the camera to the recorded or reconstructed viewpoint and sets the clock to the capture time or reference observation.',
    ],
  },
  {
    title: 'Why there is a white frame',
    paragraphs: [
      'The frame puts an observation image in context. For telescope replays it shows where the instrument was pointed, how the image was oriented, and how much of the sky it covers. Zoom out to see where the field sits among the surrounding stars. For dated spacecraft surface photos, the default is a textured image frame along the reconstructed sightline (ISS, Earth observation, Mercury, Venus, Mars, and outer-planet viewpoints). A surface footprint outline is used only when the observation is large enough to read as an area on the globe, such as LROC strips on the Moon. The published image may be a crop within a larger footprint.',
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
    title: 'Find something to explore',
    paragraphs: [
      'Open Missions to browse planets, moons, telescopes, spacecraft, and their galleries. Use the magnifying glass or press / to search by object, mission, or image name. Open Upcoming for mission milestones and follow the links for agency updates.',
      'Choose Start tutorial in Help for a walkthrough of the controls, or use the lower-right menus to jump straight to an object.',
    ],
  },
  {
    title: 'Move around the 3D view',
    paragraphs: [
      'Drag to rotate the view and scroll to zoom. With the 3D view focused, use the arrow keys to rotate, + or − to zoom, and Home to reset. The lower-left buttons also zoom. Click the navigation tip to tuck it into a dot and click the dot to bring it back.',
      'Use the lower-right Earth button or pick an object from the Spacecraft, Telescopes, Planets, and Sun & Moons menus. Overview includes wider views such as Earth & Moon, Planet sizes, Roman orbit, and Voyager paths. Planet sizes lines up the Sun, planets, and main moons at true diameter—pan freely and scroll in to compare them. When an object marker is visible, hover over it or focus it with the keyboard to open its shortcuts.',
    ],
  },
  {
    title: 'Open a mission or photo',
    paragraphs: [
      'Open Missions from the upper-left menu. Choose an object to go to its view and see its facts and images. Inspect moves the camera closer. Click the object label in the upper right to open its mission without moving the camera. Use the square beside it to hide or restore the label.',
      'Planet close-ups open in a larger image viewer with captions, credits, and official release links. Entries labeled “Replay spacecraft viewpoint” reconstruct the view from published spacecraft data. Framed image overlays are the default for dated photos; lunar LROC replays instead outline the source footprint when that area reads on the globe.',
    ],
  },
  {
    title: 'Replay a telescope observation',
    paragraphs: [
      'Open Roman in Missions and choose a featured image. The camera moves to the recorded observation viewpoint. Skip camera move jumps to the result. The white frame marks where the released image belongs on the sky, and you can zoom into it with the wheel or zoom buttons.',
      'Full image shows the published mosaic. If visit choices are available, the slider or list selects a visit and marks its pointing center against the full image. A visit can contain several exposures. Open Technical details for the observing window, instrument, filters, and source links.',
      'During a replay, click the upper-right label to reopen the replay details. Reset image view returns to the starting framing. Return to Now exits the replay and resumes the present-time view.',
    ],
  },
  {
    title: 'Watch a flyby, landing, or launch',
    paragraphs: [
      'Start from a planet or moon’s Missions page. Choose a replay where a track is available. Follow probe keeps the craft in view. Path frames the route, and the timeline and playback controls let you revisit parts of the encounter.',
      'Look for landing-site markers or select a surface image from its mission. Launch replays show ascent and deployment phases. Check the replay notes to see which parts are reconstructed or illustrative.',
      'Return to Now exits the replay. A planetary flyby returns to its parent planet. If Share replay is available, it copies a link to the selected observation or visit.',
    ],
  },
  {
    title: 'Browse, compare, and expand images',
    paragraphs: [
      'Release images open a large viewer with captions and credits. Events with timed geometry offer a replay. When Compare telescope views is available, use the colored buttons to switch instruments while keeping the target.',
      'Roman’s Beta Carinae movie offers the original starlight cancellation animation and a narrated tour with captions. The Sun’s image gallery opens close-ups without moving the 3D camera.',
    ],
  },
  {
    title: 'Read the clock and the top banner',
    paragraphs: [
      'Now displays the current time. Replay uses the capture time or the selected visit time. A full Roman mosaic may span multiple visits, so Replay reference uses the first listed visit as the camera reference.',
      'The clock shows both 24-hour and AM/PM formats. Click UTC to switch to your browser’s local time zone. Click the zone again to switch back. This changes the displayed time format and zone while keeping the same moment in the scene.',
      'The banner follows your view. It can show range from Earth, sky direction, diameter, the point directly beneath the Sun, or a photo center and spacecraft altitude. Click a range label with a two-way arrow to switch between Earth and the Sun. Sky directions in RA and Dec use a celestial coordinate system. Surface coordinates use latitude and longitude.',
    ],
  },
  {
    title: 'Understand the orbits and image sources',
    paragraphs: [
      'Orbits toggles orbits by category: Telescopes, Spacecraft, and Planets. Main moon orbits appear automatically when viewing a planet, and giant planets include an All moons button in Missions to show the rest. Legend entries use color plus solid, dashed, or dotted line styles so paths stay distinct without relying on color alone. Webb, Roman, and Euclid include a Show Sun–Earth L2 control that draws the live L2 axis and shared halo band. Spacecraft orbits and markers use the same cached trajectory data. Predictions can change as the source is updated. Phobos and Deimos use approximate orbits.',
      'The star background uses NASA’s registered all-sky map. Globe textures and planetary photos show imagery from specific observations or historical composites. The current scene time controls the simulation. Image captions and release links identify the original data.',
    ],
  },
  {
    title: 'Find model and data credits',
    paragraphs: [
      'The upper-right object card points to the sources for the view you are in. Open the object’s Missions page or a replay’s Technical details for additional image, instrument, and trajectory credits.',
      'While a detailed model loads, a notice appears near the bottom of the view. A spacecraft position may be unavailable outside its published trajectory window. You can still browse its mission and imagery.',
      'Use the Formulas tab to try a circular-orbit calculation and see how launch burns, orbit transfers, and spacecraft tracking work.',
    ],
  },
  {
    title: 'Explore moons, rings, and the Sun–Earth L2 region',
    paragraphs: [
      'Open a planet to find its moons. All moons adds smaller satellites where available. The Rings button reveals rings on Jupiter, Uranus, and Neptune. Saturn’s rings form part of its normal view.',
      'On Webb, Roman, or Euclid, Show Sun–Earth L2 adds a guide near the region where those observatories orbit. Zoom out or choose the wider view to see the telescope tracks and how far they sit from Earth.',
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
  { term: 'SDO / AIA', description: 'Solar Dynamics Observatory and Atmospheric Imaging Assembly, the NASA solar mission and instrument credited on some Sun images.' },
  { term: 'MRO / HiRISE', description: 'Mars Reconnaissance Orbiter and High Resolution Imaging Science Experiment, the spacecraft and camera behind the Mars orbital close-ups.' },
  { term: 'NASA / NOAA / ESA / CSA', description: 'National Aeronautics and Space Administration, National Oceanic and Atmospheric Administration, European Space Agency, and Canadian Space Agency. They appear in mission and image credits.' },
  { term: 'GSFC / SVS / Gaia / DPAC', description: 'Goddard Space Flight Center and Scientific Visualization Studio produced the sky map using star catalogs including ESA’s Gaia data. DPAC is Gaia’s Data Processing and Analysis Consortium.' },
  { term: 'Caltech/IPAC', description: 'The astronomy data and science center at the California Institute of Technology. It appears in Roman release credits.' },
  { term: 'CC BY / CC BY-NC-SA', description: 'Creative Commons Attribution and Attribution–NonCommercial–ShareAlike licenses. Follow the license link in the source credit for its exact terms.' },
]
