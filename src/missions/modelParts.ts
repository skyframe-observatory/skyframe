import type { TelescopeId } from '../telescopes/observation'
import type { VoyagerId } from '../scene/bodies/voyagerTrajectory'

export type ModelPartsId = TelescopeId | VoyagerId
export type ModelPoint = [number, number, number]

export type ModelPart = {
  name: string
  position: ModelPoint
  detail: string
  previewPosition?: ModelPoint
}

type ModelGuide = {
  camera: ModelPoint
  source: string
  parts: readonly ModelPart[]
}

const voyager: ModelGuide = {
  camera: [2.1, 1.7, -2.8],
  source: 'https://science.nasa.gov/mission/voyager/spacecraft/',
  parts: [
    { name: 'High-gain antenna', position: [0, -0.24, -0.56], detail: 'The 3.7-meter dish points back toward Earth to receive commands and transmit science and engineering data over interstellar distances.' },
    { name: 'Spacecraft bus', position: [0.13, -0.47, -0.5], detail: 'The ten-sided body beneath the dish houses computers, command and data systems, and the equipment that keeps the spacecraft pointed.' },
    { name: 'Magnetometer boom', position: [0, 0.6, 0.68], detail: 'This long lattice structure places magnetic-field sensors away from electrical systems aboard Voyager so they can measure much weaker external fields.' },
    { name: 'Radioisotope power system', position: [0, -0.54, -0.16], detail: 'Three radioisotope thermoelectric generators convert heat from decaying plutonium-238 into electricity. Voyager can operate far beyond where sunlight would provide useful power.' },
    { name: 'Science instrument platform', position: [0.07, -0.47, -0.94], detail: 'The steerable platform aimed the cameras and several other instruments during planetary encounters. It could turn independently while the main antenna stayed pointed toward Earth.' },
  ],
}

export const modelGuides: Record<ModelPartsId, ModelGuide> = {
  webb: {
    camera: [1.8, 1.15, 3.55],
    source: 'https://science.nasa.gov/asset/webb/diagram-of-the-james-webb-space-telescopes-main-components/',
    parts: [
      { name: 'Primary mirror', position: [0.22, 0.26, 0.2], detail: 'Eighteen gold-coated beryllium hexagons work together as one 6.5-meter mirror, collecting faint infrared light.' },
      { name: 'Secondary mirror', position: [0, 0.08, 0.82], detail: 'A small curved mirror on three support struts bounces light collected by the primary mirror back through its center toward the instruments.' },
      { name: 'Five-layer sunshield', position: [-0.42, -0.26, 0.54], detail: 'Five thin layers reduce heat from the Sun, Earth, and Moon. Keeping the telescope cold helps it detect weak infrared signals.' },
      { name: 'Science instrument module', position: [0, 0.17, -0.22], detail: 'Behind the primary mirror, four instruments use the focused light for infrared imaging and spectroscopy.' },
      { name: 'Spacecraft bus', position: [0, -0.43, 0.07], detail: 'On the warm side of the sunshield, the bus houses the computers, pointing controls, communications equipment, and other systems that operate Webb.' },
      { name: 'Solar array', position: [0, -0.38, 0.46], detail: 'A separate solar panel on the Sun-facing side turns sunlight into electricity for the observatory.' },
    ],
  },
  hubble: {
    camera: [1.85, 1.5, 3.2],
    source: 'https://science.nasa.gov/wp-content/uploads/2023/06/sm3a-mediaguide.pdf#page=15',
    parts: [
      { name: 'Aperture door', position: [0, 0.98, 0], detail: 'The top cover protects the optics. During observations, the opening beneath it admits light to the telescope.' },
      { name: 'Optical telescope assembly', position: [0.12, 0.38, 0.18], detail: 'Inside this tube, a 2.4-meter primary mirror and a smaller secondary mirror focus light onto cameras and spectrographs.' },
      { name: 'Solar arrays', position: [0.65, -0.09, 0.32], detail: 'Two wings generate electricity in sunlight. Batteries power Hubble while it passes into Earth’s shadow.' },
      { name: 'High-gain antennas', position: [0, 0.25, 0.23], detail: 'Dish antennas send observations and engineering data to Earth through relay satellites and receive commands.' },
      { name: 'Science instrument bays', position: [-0.2, -0.66, 0.21], detail: 'The wide aft section houses cameras and spectrographs. Shuttle crews could open the bays to replace or repair instruments.' },
    ],
  },
  roman: {
    camera: [-2.5, 1.65, 2.5],
    source: 'https://science.nasa.gov/mission/roman-space-telescope/oss/',
    parts: [
      { name: 'Telescope aperture', position: [-0.58, -0.11, 0], detail: 'Light enters at the end of the telescope. An outer barrel and deployable cover help shield its mirrors from stray light.' },
      { name: 'Solar Array Sun Shield', position: [-0.12, 0.2, 0.3], detail: 'The shield shades the telescope for stable temperatures. Six solar-cell panels on the outside provide electricity.' },
      { name: 'Wide Field Instrument', position: [0.22, -0.26, 0.3], detail: 'Roman’s main survey instrument is housed inside this region. Its infrared detector array captures wide views for studies of galaxies and exoplanets.' },
      { name: 'High-gain antenna', position: [0.86, 0.46, 0], detail: 'The dish sends science data to Earth and provides a communications link with mission control.' },
      { name: 'Spacecraft bus', position: [0.56, -0.18, 0.2], detail: 'The spacecraft bus provides power, communications, thermal control, and precise pointing for the telescope and its instruments.' },
    ],
  },
  chandra: {
    camera: [2.6, 2.6, 2.0],
    source: 'https://www.chandra.harvard.edu/resources/handouts/lithos/Prod2_Spacecraft_handout.pdf',
    parts: [
      { name: 'X-ray mirrors', position: [-0.62, 0.03, 0], detail: 'Nested mirror shells inside the telescope focus X-rays. The rays strike the surfaces at shallow angles so they reflect.' },
      { name: 'Optical bench', position: [0.15, 0.13, 0], detail: 'The long structure holds the mirrors and detectors in alignment, roughly nine meters apart.' },
      { name: 'Science detectors', position: [0.64, 0.03, 0.05], detail: 'At the focal end, the High Resolution Camera images X-ray sources and the Advanced CCD Imaging Spectrometer also measures their energies.' },
      { name: 'Solar arrays', position: [-0.39, 0.06, 0.73], detail: 'The two solar wings generate electricity for the spacecraft and its instruments.' },
      { name: 'Spacecraft module', position: [-0.42, 0.18, 0.08], detail: 'This section supports the telescope with communications, electrical power, and attitude control.' },
    ],
  },
  euclid: {
    camera: [2.6, 1.6, -2.8],
    source: 'https://www.esa.int/et/media/euclid-spacecraft-en-264149',
    parts: [
      { name: 'Telescope aperture', position: [-0.02, 0.76, -0.22], detail: 'The 1.2-meter telescope collects visible and near-infrared light for Euclid’s survey of galaxies.' },
      { name: 'Sunshield', position: [-0.25, 0.45, 0.45], detail: 'This shield keeps sunlight off the telescope and instruments, helping them maintain a stable temperature.' },
      { name: 'VIS and NISP instrument housing', position: [0.12, -0.23, -0.63], detail: 'Inside the payload module, VIS measures galaxy shapes in visible light. NISP images in near-infrared and uses spectra to help determine distances.' },
      { name: 'Service module', position: [0.25, -0.69, 0.05], detail: 'The base supports the science payload with pointing, power, data handling, and communications.' },
      { name: 'Communications antenna', position: [-0.52, -0.88, 0.28], detail: 'The dish links Euclid with ground stations so it can send science data and receive commands.' },
    ],
  },
  spitzer: {
    camera: [2.2, 1.5, 2.6],
    source: 'https://science.nasa.gov/mission/spitzer/',
    parts: [
      { name: 'Telescope aperture', position: [0, 0.38, 0.02], detail: 'The 85-centimeter telescope collected infrared light. A dust cover ejected after launch, and the aperture door opened the next day.' },
      { name: 'Outer shell', position: [0.34, 0.18, 0.08], detail: 'The outer shell shielded the cold telescope from sunlight. Spitzer flew with its solar panel facing the Sun and the telescope pointed away.' },
      { name: 'Solar panel', position: [0.02, 0.42, -0.40], detail: 'The solar panel generated electricity and also served as a sunshield, keeping the telescope in shadow.' },
      { name: 'Cryogenic telescope assembly', position: [0, 0.06, 0.04], detail: 'Liquid helium cooled the telescope and instruments to a few degrees above absolute zero until the coolant ran out in May 2009.' },
      { name: 'Spacecraft bus', position: [0, -0.82, 0.02], detail: 'The bus carried computers, pointing control, communications, and the antenna that sent data back to Earth.' },
    ],
  },
  gaia: {
    camera: [2.4, 1.4, 2.6],
    source: 'https://sci.esa.int/web/gaia/40128-overview',
    parts: [
      { name: 'Sunshield', position: [0, -0.42, 0.08], detail: 'The 10.2-meter sunshield kept sunlight off the payload and carried solar cells on the Sun-facing side.' },
      { name: 'Payload module', position: [0, 0.18, 0.04], detail: 'Two telescopes fed one shared focal plane. Gaia measured star positions, motions, brightness, and spectra from this module.' },
      { name: 'Service module', position: [0, -0.18, 0.02], detail: 'The service module held computers, pointing control, communications, and the systems that operated the spacecraft.' },
      { name: 'Phased-array antenna', position: [0, -0.52, -0.06], detail: 'The phased-array antenna sent science data to Earth without a conventional dish that would have to stay pointed.' },
      { name: 'Twin telescopes', position: [0.22, 0.28, 0.12], detail: 'Gaia observed in two directions at once, about 106.5 degrees apart, so it could measure angles across the sky.' },
    ],
  },
  kepler: {
    camera: [-2.2, 1.3, 2.6],
    source: 'https://science.nasa.gov/mission/kepler/in-depth/',
    parts: [
      { name: 'Sunshade', position: [-0.2, 0.88, 0], detail: 'The angled sunshade at the top of the telescope kept stray sunlight out of the aperture.' },
      { name: 'Photometer', position: [0.12, 0.62, 0], detail: 'A Schmidt telescope with a 1.4-meter mirror focused starlight onto 42 CCD detectors that measured the brightness of many thousands of stars at once.' },
      { name: 'Solar array', position: [-0.36, 0.05, 0], detail: 'Solar cells wrapped around one side of the telescope body supplied power while that side faced the Sun.' },
      { name: 'Spacecraft bus', position: [0.42, -0.72, 0.1], detail: 'The hexagonal bus held computers, reaction wheels, and thrusters. After a second reaction wheel failed in 2013, the K2 mission used sunlight pressure to help keep Kepler steady.' },
      { name: 'High-gain antenna', position: [-0.08, -0.84, -0.5], detail: 'The antenna sent stored science data back to Earth during monthly downlinks.' },
    ],
  },
  tess: {
    camera: [1.65, -2.5, 2.85],
    source: 'https://science.nasa.gov/exoplanets/tess-spacecraft/cameras/',
    parts: [
      { name: 'Four wide-field cameras', position: [0, -0.31, 0], detail: 'Four cameras watch a long strip of sky. Repeated dips in a star’s brightness can reveal a planet crossing in front of it.' },
      { name: 'Camera sunshade', position: [0.29, -0.24, 0.12], detail: 'The shade and lens hoods help keep stray light from the Sun, Earth, and other sources out of the cameras.' },
      { name: 'Solar arrays', position: [0.68, 0.04, 0.06], detail: 'The two wings convert sunlight into electricity for the spacecraft and cameras.' },
      { name: 'Communications antenna', position: [0, 0.16, 0.35], detail: 'The antenna sends observations to Earth and receives instructions from the ground.' },
      { name: 'Spacecraft bus', position: [-0.2, 0.16, 0.1], detail: 'The bus supports the cameras with pointing, onboard data storage, and power.' },
    ],
  },
  iss: {
    camera: [-1.4, 3.15, 2.1],
    source: 'https://www.nasa.gov/international-space-station/international-space-station-assembly-elements/',
    parts: [
      { name: 'Solar arrays', position: [-0.44, 0.13, 0.79], previewPosition: [-0.1, 0.46, 0.79], detail: 'The station’s large wings turn sunlight into electricity. Batteries supply power while it travels through Earth’s shadow.' },
      { name: 'Integrated truss', position: [0, 0.16, -0.46], previewPosition: [0, 0, -0.47], detail: 'The station’s backbone supports solar arrays, radiators, and external experiments.' },
      { name: 'Thermal radiators', position: [-0.25, 0.09, -0.47], previewPosition: [0, -0.17, -0.35], detail: 'The white radiator panels release heat carried out from station systems by ammonia coolant.' },
      { name: 'Cupola windows', position: [-0.32, -0.13, 0.19], detail: 'The seven-window Cupola looks toward Earth. Crew members use it for photography and to monitor robotic operations and visiting spacecraft.' },
      { name: 'Harmony docking area', position: [-0.6, 0.06, 0], detail: 'Harmony connects laboratories and provides docking locations for visiting vehicles. The model shows one historical station configuration.' },
      { name: 'Laboratory modules', position: [-0.32, 0.11, -0.21], previewPosition: [0, -0.17, 0.02], detail: 'Destiny, Columbus, and Kibo contain experiment racks for research in microgravity.' },
      { name: 'Canadarm2 work area', position: [-0.15, 0.27, 0.11], detail: 'The Canadian robotic arm moves equipment, helps capture some arriving cargo spacecraft, and can carry spacewalkers to work sites.' },
    ],
  },
  'voyager-1': voyager,
  'voyager-2': voyager,
}
