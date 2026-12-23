import type { MarsFlight } from './marsTracks'
import type { MarsSite } from '../../scene/bodies/marsSystem'
import { marsPhotoById } from './marsPhotos'
import type { MarsPhoto } from './marsPhotos'
import { lazyDataset, useDataset } from '../../lazyDataset'
import type perseverance from './perseverance-route.json'
import type curiosity from './curiosity-route.json'

export type RoverSurvey = {
  latestSol: number
  distanceMeters: number
  latestSite: MarsSite
  route: MarsSite[][]
  photoSites: Record<string, { sol: number; site: MarsSite }>
}

export type MarsFact = { label: string; source?: string } &
  ({ value: string } | { meters: number })

export type MarsMission = {
  name: string
  kind: 'Surface' | 'Orbit and flyby'
  agency: string
  year: number
  source: string
  description: string
  facts: MarsFact[]
  flight?: Omit<MarsFlight, 'name'>
  landing?: { name: string; site: MarsSite }
  sites?: { name: string; site: MarsSite; photoId?: string }[]
  surveyName?: 'Perseverance' | 'Curiosity'
  pictures?: MarsPicture[]
  surfacePhotos?: MarsPhoto[]
  videos?: { id: string; title: string; file: string; credit: string; source: string }[]
}

export type MarsPicture = { id: string; title: string; credit: string; article: string; sol?: number; archiveFile?: string }

function picture(id: string, title: string, path: string, credit = 'NASA/JPL-Caltech', sol?: number): MarsPicture {
  return { id, title, credit, article: 'https://science.nasa.gov/' + path + '/', sol }
}

const sitePair = ([longitude, latitude]: number[]): MarsSite => [longitude, latitude]

function normalizeSurvey(data: typeof perseverance | typeof curiosity): RoverSurvey {
  return {
    ...data,
    latestSite: sitePair(data.latestSite),
    route: data.route.map(segment => segment.map(sitePair)),
    photoSites: Object.fromEntries(Object.entries(data.photoSites).map(([sol, waypoint]) => [sol, { ...waypoint, site: sitePair(waypoint.site) }])),
  }
}

const nasa = 'https://science.nasa.gov/mission/'
const timeline = 'https://nssdc.gsfc.nasa.gov/planetary/chronology_mars.html'
const ingenuityFacts = 'https://science.nasa.gov/resource/mars-report-the-most-extreme-flights-of-nasas-ingenuity-mars-helicopter/'
const tianwenFacts = 'https://www.cnsa.gov.cn/english/n6465652/n6465653/c6840321/content.html'
const pathfinderFacts = 'https://science.nasa.gov/blogs/mars/2026/10/12/nasas-perseverance-sets-off-world-record-for-total-distance-driven/'

// About 0.3 MB of rover waypoints, so the files load as their own chunk when a Mars rover page opens.
export const roverRoutes = lazyDataset(() => Promise.all([
  import('./perseverance-route.json'),
  import('./curiosity-route.json'),
]).then(([perseveranceRoute, curiosityRoute]) => ({
  Perseverance: normalizeSurvey(perseveranceRoute.default),
  Curiosity: normalizeSurvey(curiosityRoute.default),
})))
export const useRoverRoutes = () => useDataset(roverRoutes)
export function missionSurvey(mission: Pick<MarsMission, 'surveyName'>): RoverSurvey | undefined {
  return mission.surveyName ? roverRoutes.get()?.[mission.surveyName] : undefined
}

export const marsMissions: MarsMission[] = [
  { name: 'Schiaparelli', kind: 'Surface', agency: 'ESA', year: 2016,
    source: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=2016-022A',
    description: 'The ExoMars Entry, Descent and Landing Demonstrator reached Mars but its soft landing failed. MRO later imaged hardware in Meridiani Planum.',
    facts: [], landing: { name: 'Meridiani Planum', site: [-6.21, -2.05] } },
  { name: 'Beagle 2', kind: 'Surface', agency: 'United Kingdom / ESA', year: 2003,
    source: 'https://www.jpl.nasa.gov/news/lost-2003-mars-lander-found-by-mars-reconnaissance-orbiter/',
    description: 'Landed in Isidis Planitia but never established contact. MRO images revealed the lander and evidence of partial deployment.',
    facts: [], landing: { name: 'Isidis Planitia', site: [90.43, 11.53] },
    pictures: [{ id: 'beagle-2', title: 'Beagle 2 spotted by HiRISE', credit: 'NASA/JPL-Caltech/University of Arizona', article: 'https://www.jpl.nasa.gov/news/lost-2003-mars-lander-found-by-mars-reconnaissance-orbiter/', archiveFile: 'beagle-2.jpg' }] },
  { name: 'Mars 3', kind: 'Surface', agency: 'USSR', year: 1971,
    source: 'https://www.jpl.nasa.gov/news/nasa-mars-orbiter-images-may-show-1971-soviet-lander/',
    description: 'Its orbiter returned data from Mars. The lander made the first soft landing on Mars and stopped transmitting shortly afterward. The hardware shown here is a candidate identification.',
    facts: [], pictures: [{ id: 'mars-3', title: 'Possible Mars 3 landing hardware from orbit', credit: 'NASA/JPL-Caltech/University of Arizona', article: 'https://www.jpl.nasa.gov/news/nasa-mars-orbiter-images-may-show-1971-soviet-lander/', archiveFile: 'mars-3.jpg' }] },
  { name: 'Mars 2', kind: 'Orbit and flyby', agency: 'USSR', year: 1971, source: 'https://nssdc.gsfc.nasa.gov/planetary/chronology_mars.html',
    description: 'The orbiter reached Mars and returned scientific data. Its lander struck the surface during descent.',
    facts: [] },
  { name: 'Mars 4', kind: 'Orbit and flyby', agency: 'USSR', year: 1973, source: timeline,
    description: 'Flew past Mars after a thruster fault prevented orbit insertion. It returned flyby imagery and fields data.',
    facts: [] },
  { name: 'Mars 5', kind: 'Orbit and flyby', agency: 'USSR', year: 1973, source: timeline,
    description: 'Entered Mars orbit and returned images and atmospheric measurements before its instruments failed after a few weeks.',
    facts: [] },
  { name: 'Mars 6', kind: 'Surface', agency: 'USSR', year: 1973, source: timeline,
    description: 'Its lander returned atmospheric measurements during descent. Contact ended near the expected landing.',
    facts: [] },
  { name: 'Mars 7', kind: 'Orbit and flyby', agency: 'USSR', year: 1973, source: timeline,
    description: 'The lander missed Mars after a premature separation. The flyby bus continued past the planet.',
    facts: [] },
  { name: 'Phobos 1', kind: 'Orbit and flyby', agency: 'USSR', year: 1988, source: timeline,
    description: 'Lost during the cruise to Mars before it could begin Phobos observations or deploy its landers.',
    facts: [] },
  { name: 'Phobos 2', kind: 'Orbit and flyby', agency: 'USSR', year: 1988,
    source: 'https://pdssbn.astro.umd.edu/data_sb/missions/phobos2/index.shtml',
    description: 'Reached Mars orbit and observed Phobos before contact was lost. Its two surface probes were never deployed.',
    facts: [] },
  { name: 'Fobos-Grunt', kind: 'Orbit and flyby', agency: 'Roscosmos', year: 2011, source: timeline,
    description: 'Intended to return samples from Phobos. The spacecraft failed to leave Earth orbit after launch.',
    facts: [] },
  { name: 'Mariner 8', kind: 'Orbit and flyby', agency: 'NASA', year: 1971, source: 'https://nssdc.gsfc.nasa.gov/planetary/mars/mariner.html',
    description: 'Lost when its Centaur upper stage failed shortly after launch. Mariner 9 flew the dual-mission science plan alone.',
    facts: [] },
  { name: 'Mariner 7', kind: 'Orbit and flyby', agency: 'NASA', year: 1969, source: 'https://nssdc.gsfc.nasa.gov/planetary/mars/mariner.html',
    description: 'Flew past Mars with cameras and instruments that observed the surface, atmosphere and south polar cap.',
    facts: [], pictures: [{ ...picture('mariner-7', 'Mars on approach from Mariner 7', 'resource/mars-full-disk-approach-view-from-mariner-7'), archiveFile: 'mariner-7.jpg' }] },
  { name: 'Mariner 6', kind: 'Orbit and flyby', agency: 'NASA', year: 1969, source: 'https://science.nasa.gov/mission/mariner-6/',
    description: 'Photographed the equatorial and southern regions during the first of two 1969 Mariner flybys.',
    facts: [], pictures: [{ ...picture('mariner-6', 'Mariner 6 and 7 frames plotted across Mars', 'resource/mariner-6-and-7-images-plotted-on-global-view-of-mars'), archiveFile: 'mariner-6.jpg' }] },
  { name: 'Perseverance', flight: { id: 'perseverance-arrival', kind: 'approach', label: 'Mars 2020 final approach' }, facts: [{ label: 'Autonomous driving', value: 'AutoNav accounted for more than 90% of its driving when NASA reported the off-world distance record in October 2026.', source: 'https://science.nasa.gov/blogs/mars/2026/10/12/nasas-perseverance-sets-off-world-record-for-total-distance-driven/' }], kind: 'Surface', agency: 'NASA', year: 2021, source: nasa + 'mars-2020-perseverance/location-map/', description: 'Explores Jezero Crater and collects samples of rock and sediment.', landing: { name: 'Octavia E. Butler Landing', site: [77.4509, 18.4446] }, surveyName: 'Perseverance', pictures: [
    picture('westernmost', 'Westernmost selfie', 'photojournal/nasas-perseverance-rover-snaps-westernmost-selfie', 'NASA/JPL-Caltech/MSSS', 1797),
    picture('crocodile', 'Crocodile Bridge panorama', 'photojournal/nasas-perseverance-mars-rover-surveys-crocodile-bridge', 'NASA/JPL-Caltech/ASU/MSSS', 1717),
    picture('dust-devil', 'Dust devil photobombs Perseverance', 'photojournal/dust-devil-photobombs-perseverances-selfie', 'NASA/JPL-Caltech/MSSS', 1500),
    picture('cheyava', 'Selfie with Cheyava Falls', 'resource/perseverances-selfie-with-cheyava-falls', 'NASA/JPL-Caltech/MSSS', 1218),
  ], surfacePhotos: [marsPhotoById['mars-crocodile'], marsPhotoById['mars-dust-devil-selfie']] },
  { name: 'Curiosity', flight: { id: 'curiosity-arrival', kind: 'approach', label: 'Mars Science Laboratory final approach' }, facts: [{ label: 'Onboard lab', value: 'CheMin uses X-ray diffraction to identify minerals in powdered rock and soil.', source: 'https://science.nasa.gov/mission/msl-curiosity/science-instruments/' }], kind: 'Surface', agency: 'NASA', year: 2012, source: nasa + 'msl-curiosity/location-map/', description: 'Climbs Mount Sharp in Gale Crater to study environments that once held water.', landing: { name: 'Bradbury Landing', site: [137.4416, -4.5895] }, surveyName: 'Curiosity', pictures: [
    picture('gediz', 'Gediz Vallis channel', 'resource/curiosity-views-gediz-vallis-channel', 'NASA/JPL-Caltech/MSSS', 4142),
    picture('mercou', 'Selfie at Mont Mercou', 'photojournal/curiositys-selfie-at-mont-mercou', 'NASA/JPL-Caltech/MSSS', 3070),
  ], surfacePhotos: [marsPhotoById['mars-curiosity-mercou']] },
  { name: 'Ingenuity', facts: [{ label: 'Flights completed', value: '72 flights, from an original plan for up to five', source: ingenuityFacts }, { label: 'Total distance flown', meters: 17000, source: 'https://science.nasa.gov/wp-content/uploads/2024/06/ingenuity-helicopter-flight-log.pdf' }, { label: 'Highest flight', value: '24 m / 79 ft on flight 61', source: ingenuityFacts }], kind: 'Surface', agency: 'NASA', year: 2021, source: nasa + 'mars-2020-perseverance/ingenuity-mars-helicopter/', description: 'Made the first powered flights on another planet and flew 72 times. It arrived aboard Perseverance.', landing: { name: 'Mars 2020 arrival site', site: [77.4509, 18.4446] }, pictures: [picture('ingenuity', 'Ingenuity at Valinor Hills', 'photojournal/ingenuity-at-valinor-hills', 'NASA/JPL-Caltech/ASU/MSSS')],
    videos: [
      { id: 'ingenuity-takeoff-landing', title: 'Ingenuity takeoff and landing', file: 'mars/media/ingenuity-takeoff-landing.mp4', credit: 'NASA/JPL-Caltech/ASU/MSSS', source: 'https://science.nasa.gov/resource/mastcam-z-video-of-ingenuity-taking-off-and-landing/' },
      { id: 'ingenuity-first-flight', title: 'First powered flight on another planet', file: 'mars/media/ingenuity-first-flight.mp4', credit: 'NASA/JPL-Caltech/ASU/MSSS', source: 'https://science.nasa.gov/resource/first-video-of-nasas-ingenuity-mars-helicopter-in-flight/' },
    ] },
  { name: 'Zhurong', facts: [{ label: 'Distance driven by May 2022', meters: 1921, source: tianwenFacts }], kind: 'Surface', agency: 'CNSA', year: 2021, source: timeline, description: 'The Tianwen-1 rover explored southern Utopia Planitia.', landing: { name: 'Utopia Planitia', site: [109.925, 25.066] } },
  { name: 'InSight', facts: [{ label: 'Seismic events detected', value: '1,319, including marsquakes and meteoroid impacts', source: 'https://www.nasa.gov/wp-content/uploads/2026/10/nasas-discovery-program-21st-c-e-book.pdf#page=166' }], kind: 'Surface', agency: 'NASA', year: 2018, source: nasa + 'insight/', description: 'Used a seismometer to measure marsquakes and probe the planet’s interior.', landing: { name: 'Elysium Planitia', site: [135.623, 4.502] }, pictures: [picture('insight', "InSight's first selfie", 'photojournal/insights-first-selfie')] },
  { name: 'Phoenix', facts: [{ label: 'Arctic fieldwork', value: 'A robotic arm dug trenches to collect samples of Martian soil and ice.' }], kind: 'Surface', agency: 'NASA', year: 2008, source: nasa + 'phoenix/', description: 'Dug into the northern plains and confirmed water ice beneath the surface.', landing: { name: 'Vastitas Borealis', site: [-125.75, 68.22] }, pictures: [picture('phoenix', 'Phoenix landing site and deck', 'resource/mars-panorama-of-phoenix-landing-site-and-lander-deck', 'NASA/JPL-Caltech/University of Arizona')] },
  { name: 'Opportunity', facts: [{ label: 'Total distance driven', meters: 45160 }, { label: 'Milestone', value: 'First rover to drive a marathon distance off Earth.' }], kind: 'Surface', agency: 'NASA', year: 2004, source: nasa + 'mer-opportunity/', description: 'Found evidence of past water at Meridiani Planum and explored Endeavour Crater.', landing: { name: 'Eagle Crater', site: [-5.527, -1.946] }, pictures: [picture('opportunity', 'Panorama of Eagle Crater', 'photojournal/eyeing-eagle-crater', 'NASA/JPL/Cornell')],
    surfacePhotos: [marsPhotoById['mars-opportunity-eagle']] },
  { name: 'Spirit', facts: [{ label: 'Total distance driven', meters: 7730 }, { label: 'Climbing record', value: 'First robot to summit a hill on another planet, climbing slopes up to 30 degrees.', source: 'https://science.nasa.gov/3d-resources/mars-spirit-rover-path/' }], kind: 'Surface', agency: 'NASA', year: 2004, source: nasa + 'mer-spirit/', description: 'Investigated Gusev Crater and climbed the Columbia Hills.', landing: { name: 'Columbia Memorial Station', site: [175.4729, -14.5692] } },
  { name: 'Pathfinder and Sojourner', facts: [{ label: 'Total distance driven', meters: 100, source: pathfinderFacts }, { label: 'Time on Mars', value: '83 sols for a rover planned for seven', source: pathfinderFacts }], kind: 'Surface', agency: 'NASA', year: 1997, source: 'https://science.nasa.gov/resource/mars-pathfinder-landing-site/', description: 'Delivered the first rover to operate on Mars.', landing: { name: 'Ares Vallis', site: [-33.21, 19.17] }, pictures: [picture('pathfinder', 'Pathfinder landing site from orbit', 'resource/mars-pathfinder-landing-site', 'NASA/JPL')] },
  { name: 'Viking 2', facts: [{ label: 'First photo', value: 'Its first surface image was taken within minutes of touchdown.', source: 'https://science.nasa.gov/photojournal/viking-lander-2s-first-picture-on-the-surface-of-mars/' }], kind: 'Surface', agency: 'NASA', year: 1976, source: nasa + 'viking/', description: 'Returned surface panoramas and searched for signs of life in the soil.', landing: { name: 'Utopia Planitia', site: [134.28, 47.67] }, pictures: [picture('viking-2', "Viking 2's first surface image", 'photojournal/viking-lander-2s-first-picture-on-the-surface-of-mars', 'NASA/JPL')] },
  { name: 'Viking 1', facts: [
      { label: 'First photo', value: 'The first photo from the surface of Mars showed one of its own footpads.', source: 'https://science.nasa.gov/photojournal/first-photograph-taken-on-mars-surface/' },
      { label: 'Largest volcano', value: 'Its orbiter mosaiced Olympus Mons, the tallest and widest known volcano in the Solar System (~22 km high, ~600 km across).', source: 'https://science.nasa.gov/photojournal/olympus-mons/' },
    ], kind: 'Surface', agency: 'NASA', year: 1976, source: nasa + 'viking/', description: 'Returned the first images from a long-lived Mars lander. Its orbiter mapped giant volcanoes, including Olympus Mons.', landing: { name: 'Chryse Planitia', site: [-47.95, 22.27] },
    sites: [{ name: 'Olympus Mons', site: [226.2, 18.65], photoId: 'mars-olympus-mons' }],
    pictures: [picture('viking-1', 'First close-up from the surface of Mars', 'photojournal/first-photograph-taken-on-mars-surface', 'NASA/JPL'), picture('viking-color', 'First color image from Viking 1', 'photojournal/first-color-image-from-viking-lander-1', 'NASA/JPL')],
    surfacePhotos: [marsPhotoById['mars-viking-first'], marsPhotoById['mars-olympus-mons']] },
  { name: 'Psyche', kind: 'Orbit and flyby', agency: 'NASA', year: 2026,
    source: 'https://www.jpl.nasa.gov/news/nasas-psyche-mission-delivers-mars-flyby-data-time-lapse-video/',
    description: 'Launched on a SpaceX Falcon Heavy. Psyche flew past Mars on May 15, 2026, using a gravity assist on its way to the metal-rich asteroid Psyche.',
    facts: [{ label: 'Closest approach altitude', meters: 4609000 }],
    pictures: [{ id: 'psyche-mars', title: 'Mars from Psyche after closest approach', credit: 'NASA/JPL-Caltech/ASU', article: 'https://www.nasa.gov/image-article/psyche-spacecraft-completes-mars-flyby/' }],
    flight: { id: 'psyche-flyby', kind: 'flyby', label: 'Psyche Mars gravity assist' } },
  { name: 'Hera', kind: 'Orbit and flyby', agency: 'ESA', year: 2025,
    source: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-asteroid-mission-spies-mars-s-deimos-moon',
    description: 'Launched on a SpaceX Falcon 9. Hera flew past Mars and imaged Deimos on March 12, 2025, en route to the Didymos binary asteroid system.',
    facts: [{ label: 'Imaging', value: 'Hera used visible and infrared instruments to observe Mars and its moons.' }],
    pictures: [{ id: 'hera-deimos', title: 'Hera sees Deimos against Mars', credit: 'ESA / Hera Asteroid Framing Camera (resized)', article: 'https://www.esa.int/ESA_Multimedia/Images/2025/03/Mars_and_Deimos_viewed_by_Hera_s_Asteroid_Framing_Camera' }],
    flight: { id: 'hera-flyby', kind: 'flyby', label: 'Hera Mars gravity assist' } },
  { name: 'Europa Clipper', kind: 'Orbit and flyby', agency: 'NASA', year: 2025,
    source: 'https://www.jpl.nasa.gov/news/nasas-europa-clipper-uses-mars-to-go-the-distance/',
    description: 'Launched on a SpaceX Falcon Heavy. The spacecraft used Mars gravity to adjust its route to Jupiter and checked its radar during the encounter.',
    facts: [{ label: 'Closest approach altitude', meters: 884000 }],
    pictures: [picture('europa-clipper-flyby', 'Mars, Phobos, and Deimos in infrared', 'photojournal/europa-clipper-captures-mars-phobos-and-deimos', 'NASA/JPL-Caltech/ASU/SwRI')],
    flight: { id: 'europa-clipper', kind: 'flyby', label: 'Europa Clipper Mars gravity assist' } },
  { name: 'Hope', facts: [{ label: 'Original science orbit', value: '55 hours per orbit', source: 'https://doi.org/10.1007/s11214-021-00868-x' }, { label: 'Moon encounter', value: 'The team changed its orbit to study Deimos up close.', source: 'https://www.space.gov.ae/en/media-center/news/9/2/2023/hope-probe-to-move-to-a-new-mars-orbit-and-observe-deimos' }], kind: 'Orbit and flyby', agency: 'UAE Space Agency', year: 2021, source: timeline, description: 'Maps Martian weather across local times and seasons.' },
  { name: 'Tianwen-1 orbiter', facts: [{ label: 'Mission design', value: 'China sent an orbiter, lander, and rover to Mars on the same launch.', source: tianwenFacts }], kind: 'Orbit and flyby', agency: 'CNSA', year: 2021, source: timeline, description: 'Surveyed Mars from orbit and relayed data for Zhurong.' },
  { name: 'Trace Gas Orbiter', flight: { id: 'tgo', kind: 'orbit', label: 'Trace Gas Orbiter science track' }, facts: [{ label: 'Relay role', value: 'Its communications package relays data from surface missions back to Earth.', source: 'https://www.esa.int/nb/missions/about-us/directorates/human-and-robotic-exploration/mars/exomars/trace-gas-orbiter' }], kind: 'Orbit and flyby', agency: 'ESA and Roscosmos', year: 2016, source: timeline, description: 'Studies trace gases in the atmosphere and relays surface mission data.' },
  { name: 'MAVEN', flight: { id: 'maven', kind: 'orbit', label: 'MAVEN science track' }, facts: [{ label: 'What it samples', value: 'Instruments measure particles and fields to help explain how the solar wind interacts with Mars.' }], kind: 'Orbit and flyby', agency: 'NASA', year: 2014, source: nasa + 'maven/', description: 'Measured the upper atmosphere and how it escapes to space.' },
  { name: 'Mars Orbiter Mission', facts: [{ label: 'Time in orbit', value: 'Completed seven years in orbit against a design life of six months.', source: 'https://www.isro.gov.in/MarsOrbiterMissionSpacecraft.html' }], kind: 'Orbit and flyby', agency: 'ISRO', year: 2014, source: timeline, description: 'India’s first Mars mission demonstrated interplanetary navigation and studied the surface and atmosphere.' },
  { name: 'Dawn', kind: 'Orbit and flyby', agency: 'NASA', year: 2009,
    source: 'https://science.nasa.gov/mission/dawn/mission-status/',
    description: 'Used the Red Planet to gain speed and change orbital inclination on its way to the asteroid belt.',
    facts: [{ label: 'Next destination', value: 'Vesta, followed by Ceres' }],
    pictures: [{ id: 'dawn-flyby', title: 'Tempe Terra from Dawn', credit: 'NASA/JPL/MPS/DLR/IDA and the Dawn Flight Team', article: 'https://www.nasa.gov/history/15-years-ago-dawn-begins-voyage-to-asteroid-vesta-and-dwarf-planet-ceres/' }],
    flight: { id: 'dawn', kind: 'flyby', label: 'Dawn Mars gravity assist' } },
  { name: 'Rosetta', kind: 'Orbit and flyby', agency: 'ESA', year: 2007,
    source: 'https://www.esa.int/articles/about-us/directorates/science/rosetta/rosetta-successfully-swings-by-mars-next-target-earth',
    description: 'Used Mars for a gravity assist during its journey to comet 67P/Churyumov-Gerasimenko.',
    pictures: [{ id: 'rosetta-flyby', title: 'Rosetta above Mars', credit: 'ESA/Rosetta/Philae/CIVA', article: 'https://www.esa.int/ESA_Multimedia/Images/2014/02/Rosetta_s_self-portrait_at_Mars' }],
    facts: [{ label: 'Camera observation', value: 'OSIRIS photographed Mars shortly before the spacecraft entered the planet’s shadow.' }],
    flight: { id: 'rosetta', kind: 'flyby', label: 'Rosetta Mars gravity assist' } },
  { name: 'Mars Reconnaissance Orbiter', flight: { id: 'mro', kind: 'orbit', label: 'Mars Reconnaissance Orbiter science track' }, facts: [{ label: 'HiRISE pixel scale', value: 'About 30 to 60 cm per pixel from its science orbit', source: nasa + 'mars-reconnaissance-orbiter/science-instruments/' }], kind: 'Orbit and flyby', agency: 'NASA', year: 2006, source: nasa + 'mars-reconnaissance-orbiter/', description: 'HiRISE maps surface detail and the spacecraft relays rover data.', pictures: [{ id: 'phobos', title: 'Phobos through HiRISE', credit: 'NASA/JPL-Caltech/University of Arizona', article: 'https://science.nasa.gov/photojournal/phobos-from-5800-kilometers-color/' }, { id: 'deimos', title: 'Deimos through HiRISE', credit: 'NASA/JPL-Caltech/University of Arizona', article: 'https://science.nasa.gov/photojournal/martian-moon-deimos-in-high-resolution/' }],
    surfacePhotos: [marsPhotoById['mars-candor-dunes'], marsPhotoById['mars-valles-landslides'], marsPhotoById['mars-victoria']] },
  { name: 'Mars Express', flight: { id: 'mars-express', kind: 'orbit', label: 'Mars Express science track' }, facts: [{ label: 'Subsurface instrument', value: 'MARSIS sends radar pulses to study layers beneath the surface.' }], kind: 'Orbit and flyby', agency: 'ESA', year: 2003, source: 'https://www.esa.int/Science_Exploration/Space_Science/Mars_Express', description: 'Studies the surface, atmosphere, and subsurface with a stereo camera, spectrometers, and radar.' },
  { name: 'Mars Odyssey', flight: { id: 'odyssey', kind: 'orbit', label: 'Mars Odyssey science track' }, facts: [{ label: 'Infrared camera', value: 'THEMIS looks at how the ground releases heat to distinguish materials such as rock, dust, and sand.' }], kind: 'Orbit and flyby', agency: 'NASA', year: 2001, source: nasa + 'odyssey/', description: 'Mapped surface chemistry and used infrared imaging to study geology.', pictures: [picture('odyssey', 'Mars horizon in infrared', 'photojournal/odysseys-themis-views-the-horizon-of-mars', 'NASA/JPL-Caltech/ASU')] },
  { name: 'Mars Polar Lander', kind: 'Surface', agency: 'NASA', year: 1999,
    source: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1999-001A',
    description: 'Lost contact during landing near the south polar layered deposits. Its Deep Space 2 microprobes also failed to return data.',
    facts: [], landing: { name: 'South polar layered deposits', site: [164.7, -76.5] } },
  { name: 'Deep Space 2', kind: 'Surface', agency: 'NASA', year: 1999,
    source: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1999-001C',
    description: 'Two penetrator probes rode to Mars aboard Mars Polar Lander. No signal was received after separation.',
    facts: [] },
  { name: 'Mars Climate Orbiter', kind: 'Orbit and flyby', agency: 'NASA', year: 1999,
    source: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1998-069A',
    description: 'Lost during Mars orbit insertion when navigation units were mixed between metric and imperial values.',
    facts: [] },
  { name: 'Mars Observer', kind: 'Orbit and flyby', agency: 'NASA', year: 1992,
    source: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1992-063A',
    description: 'Contact was lost days before Mars orbit insertion in 1993. Later missions reused several of its planned science goals.',
    facts: [] },
  { name: 'Nozomi', kind: 'Orbit and flyby', agency: 'ISAS (Japan)', year: 1998,
    source: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1998-041A',
    description: 'Used Earth and Mars gravity assists en route to Mars. A propulsion problem prevented orbit insertion in 2003.',
    facts: [] },
  { name: 'Mars 96', kind: 'Orbit and flyby', agency: 'Russia', year: 1996,
    source: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1996-064A',
    description: 'An orbiter, two landers, and two penetrators were lost when the Proton upper stage failed after launch.',
    facts: [] },
  { name: 'Mars Global Surveyor', facts: [{ label: 'Instrument legacy', value: 'The MOLA laser altimeter measured the elevations used to shade the Mars globe in SkyFrame.', source: 'https://pds-geosciences.wustl.edu/missions/mgs/megdr.html' }], kind: 'Orbit and flyby', agency: 'NASA', year: 1997, source: timeline, description: 'Mapped Mars with cameras, a laser altimeter, and other instruments.' },
  { name: 'Mariner 9', facts: [
      { label: 'Images returned', value: '7,329, including views of Phobos and Deimos', source: 'https://nssdc.gsfc.nasa.gov/planetary/mars/mariner.html' },
      { label: 'Giant volcanoes', value: 'After a global dust storm cleared, its cameras revealed Olympus Mons and the Tharsis volcanoes — far larger than any volcano on Earth.', source: 'https://science.nasa.gov/photojournal/olympus-mons/' },
    ], kind: 'Orbit and flyby', agency: 'NASA', year: 1971, source: timeline, description: 'The first spacecraft to orbit another planet. Its images revealed volcanoes and giant canyons.',
    sites: [{ name: 'Olympus Mons', site: [226.2, 18.65], photoId: 'mars-olympus-mons' }] },
  { name: 'Mariner 4', facts: [{ label: 'Flyby images', value: '21 complete images and part of a 22nd', source: nasa + 'mariner-4/' }], kind: 'Orbit and flyby', agency: 'NASA', year: 1965, source: timeline, description: 'Returned the first close-up pictures of Mars during a flyby.' },
  { name: 'Mariner 3', kind: 'Orbit and flyby', agency: 'NASA', year: 1964, source: 'https://nssdc.gsfc.nasa.gov/planetary/mars/mariner.html',
    description: 'The first of the twin 1964 Mars flyby probes. Its shroud failed to separate and the spacecraft never reached Mars.',
    facts: [] },
]

export const marsPhoto = (id: string) => import.meta.env.BASE_URL + 'mars/' + id + '.webp'
