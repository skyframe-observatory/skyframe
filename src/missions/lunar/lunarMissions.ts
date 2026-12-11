export type Orbit = { center: 'earth' | 'moon'; label: string; nearKm: number; farKm: number; inclination?: number }
export type Landing = { name: string; date: string; lat: number; lon: number; photoSource: string }
export type Departure = { date: string; lat: number; lon: number; altitudeKm: number }
export type LunarMission = {
  id: string
  name: string
  period: string
  status: string
  description: string
  source: string
  reference?: string
  orbits?: Orbit[]
  departure?: Departure
  landing?: Landing
  track?: { source: string; credit: string; events?: { source: string; entries: { label: string; date: string }[] } }
  polar?: boolean
  returnBurn?: string
  timelineSource?: string
  image?: { file: string; alt: string; caption: string; source: string; archive?: boolean }
}

const history = 'https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/'
export const earthOrbitSource = history + 'Apollo_18-21_Earth_Orbit_Data.htm'
export const departureSource = history + 'Apollo_18-24_Translunar_Injection.htm'
export const landingSource = 'https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html'
export const landingPhotos = 'https://www.nasa.gov/history/15-years-ago-lunar-reconnaissance-orbiter-begins-moon-mapping-mission/'
const apollo = 'https://www.nasa.gov/the-apollo-program/'
const artemis = 'https://www.nasa.gov/humans-in-space/artemis/'
const moonBase = 'https://www.nasa.gov/moonbase-phases/'
const nasaImage = (id: string) => 'https://images.nasa.gov/details/' + id

const earthOrbit = (nearKm: number, farKm: number, inclination?: number): Orbit => ({
  center: 'earth', label: 'Earth parking orbit', nearKm, farKm, inclination,
})

const nauticalOrbit = (center: Orbit['center'], label: string, near: number, far: number, inclination?: number): Orbit => ({
  center, label, nearKm: near * 1.852, farKm: far * 1.852, inclination,
})

const landing = (number: number, name: string, date: string, lat: number, lon: number): Landing => ({
  name, date, lat, lon, photoSource: 'https://www.nasa.gov/wp-content/uploads/static/history/alsj/a' + number + '/a' + number + '.html',
})

type ApolloFlight = {
  number: number; period: string; status: string; description: string
  date: string; returnBurn: string; earth: [number, number, number]
  departure: [string, number, number, number]
  lunar?: [number, number]
  workingOrbit?: [number, number]
  site?: Landing
  image?: LunarMission['image']
}

function apolloFlight(flight: ApolloFlight): LunarMission {
  const { number, period, status, description, date, earth, departure, lunar, workingOrbit, site, image } = flight
  return {
    id: 'apollo-' + number, name: 'Apollo ' + number, period, status, description, reference: date, returnBurn: flight.returnBurn,
    timelineSource: history + 'Apollo_' + String(number).padStart(2, '0') + (number === 13 ? 'h' : 'i') + '_Timeline.htm',
    source: history + 'Apollo_' + String(number).padStart(2, '0') + 'a_Summary.htm',
    departure: { date: departure[0], lat: departure[1], lon: departure[2], altitudeKm: departure[3] * 1.852 },
    orbits: [
      nauticalOrbit('earth', 'Earth parking orbit', ...earth),
      ...(lunar ? [nauticalOrbit('moon', 'Lunar insertion orbit', ...lunar)] : []),
      ...(workingOrbit ? [nauticalOrbit('moon', 'Lunar working orbit', ...workingOrbit)] : []),
    ],
    landing: site, image,
  }
}

const earthrise = { file: 'apollo-8', alt: 'Earth rises above the lunar horizon', caption: 'Earthrise photographed by Bill Anders. NASA.', source: nasaImage('as08-14-2383') }
const apollo11Photo = { file: 'apollo-11', alt: 'Buzz Aldrin stands near the flag and lunar module', caption: 'Buzz Aldrin at Tranquility Base, photographed by Neil Armstrong. NASA.', source: nasaImage('AS11-40-5875') }

const firstFlights: LunarMission[] = [
  { id: 'apollo-1', name: 'Apollo 1', period: '1967', status: 'Ground test', description: 'The crew died in a cabin fire during a launch-pad test. The mission did not launch.', source: apollo },
  { id: 'apollo-4', name: 'Apollo 4', period: 'November 1967', status: 'Uncrewed Earth flight', description: 'The first Saturn V flight tested Earth parking orbit and a high-speed reentry.', source: 'https://www.nasa.gov/mission/apollo-4/', reference: '1967-11-09T12:00:01Z', orbits: [earthOrbit(184, 192, 32.6)] },
  { id: 'apollo-5', name: 'Apollo 5', period: 'January 1968', status: 'Uncrewed Earth flight', description: 'The first uncrewed flight test of a lunar module took place in Earth orbit.', source: 'https://www.nasa.gov/mission/apollo-5/', reference: '1968-01-22T22:48:09Z', orbits: [earthOrbit(163, 222, 31.63)] },
  { id: 'apollo-6', name: 'Apollo 6', period: 'April 1968', status: 'Uncrewed Earth flight', description: 'The second Saturn V test flew an Earth parking orbit and tested high-speed entry.', source: 'https://www.nasa.gov/mission/apollo-6/', reference: '1968-04-04T12:00:01Z', orbits: [earthOrbit(172.1, 223.1)] },
  { id: 'apollo-7', name: 'Apollo 7', period: 'October 1968', status: 'Crewed Earth orbit', description: 'The first crewed Apollo flight tested the command and service module in Earth orbit.', source: 'https://www.nasa.gov/missions/apollo/about-apollo-7-the-first-crewed-apollo-space-mission/', reference: '1968-10-11T15:02:45Z', orbits: [nauticalOrbit('earth', 'Earth orbit', 123.03, 152.34, 31.608)] },
]

const lunarApollo: ApolloFlight[] = [
  { number: 8, period: 'December 1968', status: 'Lunar orbit', description: 'The first crewed voyage to the Moon completed ten lunar revolutions before returning to Earth.', date: '1968-12-24T09:59:20Z', returnBurn: '1968-12-25T06:10:16Z', earth: [99.57, 99.99, 32.509], departure: ['1968-12-21T15:47:05Z', 21.3460, -143.9242, 187.221], lunar: [60, 168.5], workingOrbit: [59.7, 60.7], image: earthrise },
  { number: 10, period: 'May 1969', status: 'Lunar landing rehearsal', description: 'The crew rehearsed lunar landing operations in orbit without touching down.', date: '1969-05-21T20:44:54Z', returnBurn: '1969-05-24T10:25:28Z', earth: [99.71, 100.32, 32.546], departure: ['1969-05-18T19:28:20Z', -13.5435, 159.9201, 179.920], lunar: [60.2, 170], workingOrbit: [59.2, 61] },
  { number: 11, period: 'July 1969', status: 'Lunar landing', description: 'Neil Armstrong and Buzz Aldrin landed at Tranquility Base while Michael Collins remained in lunar orbit.', date: '1969-07-19T17:21:50Z', returnBurn: '1969-07-22T04:55:42Z', earth: [98.9, 100.4, 32.521], departure: ['1969-07-16T16:22:13Z', 9.9204, -164.8373, 180.581], lunar: [60, 169.7], workingOrbit: [54.5, 66.1], site: landing(11, 'Tranquility Base', '1969-07-20T20:17:39Z', 0.67416, 23.47314), image: apollo11Photo },
  { number: 12, period: 'November 1969', status: 'Lunar landing', description: 'The crew made a precision landing in the Ocean of Storms near Surveyor 3.', date: '1969-11-18T03:47:23Z', returnBurn: '1969-11-21T20:49:16Z', earth: [97.8, 100.1, 32.540], departure: ['1969-11-14T19:15:13Z', 16.0791, -154.2798, 199.023], lunar: [61.66, 170.20], workingOrbit: [54.59, 66.10], site: landing(12, 'Ocean of Storms', '1969-11-19T06:54:36Z', -3.0128, -23.4219) },
  { number: 13, period: 'April 1970', status: 'Lunar flyby', description: 'The landing was called off after an oxygen tank failed. The crew swung around the Moon and returned safely to Earth.', date: '1970-04-15T00:21:00Z', returnBurn: '1970-04-15T02:40:39Z', earth: [99.3, 100.3, 32.547], departure: ['1970-04-11T21:54:47Z', -3.8635, 167.2074, 182.445] },
  { number: 14, period: 'January–February 1971', status: 'Lunar landing', description: 'Alan Shepard and Edgar Mitchell explored the Fra Mauro highlands.', date: '1971-02-04T06:59:42Z', returnBurn: '1971-02-07T01:39:04Z', earth: [98.9, 100.1, 31.120], departure: ['1971-01-31T23:37:35Z', -19.4388, 141.7312, 179.544], lunar: [58.1, 169], workingOrbit: [56, 63.9], site: landing(14, 'Fra Mauro', '1971-02-05T09:18:13Z', -3.64589, -17.47194) },
  { number: 15, period: 'July–August 1971', status: 'Lunar landing', description: 'The crew explored Hadley–Apennine with the first lunar rover used on the Moon.', date: '1971-07-29T20:05:46Z', returnBurn: '1971-08-04T21:22:45Z', earth: [89.6, 91.5, 29.679], departure: ['1971-07-26T16:30:03Z', 24.8341, -142.1295, 173.679], lunar: [57.7, 170.1], workingOrbit: [54.8, 65.2], site: landing(15, 'Hadley–Apennine', '1971-07-30T22:16:29Z', 26.13239, 3.63330) },
  { number: 16, period: 'April 1972', status: 'Lunar landing', description: 'The crew explored the Descartes highlands, the only Apollo landing in the central lunar highlands.', date: '1972-04-19T20:22:27Z', returnBurn: '1972-04-25T02:15:33Z', earth: [90, 91.3, 32.542], departure: ['1972-04-16T20:33:28Z', -11.9117, 162.4820, 171.243], lunar: [58.1, 170.3], workingOrbit: [53.1, 68], site: landing(16, 'Descartes Highlands', '1972-04-21T02:23:35Z', -8.9734, 15.5011) },
  { number: 17, period: 'December 1972', status: 'Lunar landing', description: 'The final Apollo landing explored the Taurus–Littrow valley.', date: '1972-12-10T19:47:22Z', returnBurn: '1972-12-16T23:35:09Z', earth: [90, 90.3, 28.526], departure: ['1972-12-07T08:51:37Z', 4.6824, -53.1190, 169.401], lunar: [52.6, 170], workingOrbit: [54, 70], site: landing(17, 'Taurus–Littrow', '1972-12-11T19:54:58Z', 20.1911, 30.7723) },
]

export const apolloMissions: LunarMission[] = [
  { id: 'as-201', name: 'AS-201', period: 'February 1966', status: 'Uncrewed suborbital test', description: 'The first Saturn IB carried an Apollo command and service module on a suborbital test.', source: 'https://www.nasa.gov/wp-content/uploads/2023/03/sp-4009vol4.pdf#page=17' },
  { id: 'as-203', name: 'AS-203', period: 'July 1966', status: 'Uncrewed Earth orbit', description: 'The Saturn IB upper stage tested liquid hydrogen behavior in orbit. The NASA history records an initial 185 by 189 km orbit.', source: 'https://www.nasa.gov/wp-content/uploads/2023/03/sp-4009vol4.pdf#page=43', reference: '1966-07-05T15:00:00Z', orbits: [earthOrbit(185, 189)] },
  { id: 'as-202', name: 'AS-202', period: 'August 1966', status: 'Uncrewed suborbital test', description: 'This Saturn IB test evaluated the Apollo heat shield and service propulsion restart capability.', source: 'https://www.nasa.gov/wp-content/uploads/2023/03/sp-4009vol4.pdf#page=17' },
  ...firstFlights,
  apolloFlight(lunarApollo[0]),
  { id: 'apollo-9', name: 'Apollo 9', period: 'March 1969', status: 'Crewed Earth orbit', description: 'The crew tested the lunar module, rendezvous, and docking in Earth orbit.', source: apollo, reference: '1969-03-03T16:00:00Z', orbits: [nauticalOrbit('earth', 'Earth orbit', 99.68, 100.74, 32.552)] },
  ...lunarApollo.slice(1).map(apolloFlight),
  ...[18, 19, 20].map(number => ({
    id: 'apollo-' + number, name: 'Apollo ' + number, period: 'Canceled in 1970', status: 'Did not fly',
    description: 'This flight designation appeared in early Apollo planning. NASA canceled or renumbered the remaining flights before this mission flew.',
    source: 'https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_18_20.html',
  })),
]

const artemisITrack = 'https://www.nasa.gov/missions/artemis/orion/track-nasas-artemis-i-mission-in-real-time/'
const artemisIITrack = 'https://naif.jpl.nasa.gov/pub/naif/pds/pds4/artemis2/artemis2_spice/document/spiceds_v001.html'
const laterArtwork = { file: 'artemis-future', alt: 'NASA illustration of future lunar infrastructure', caption: 'NASA Moon Base concept for the program. Future mission details are subject to change.', source: moonBase }

export const artemisMissions: LunarMission[] = [
  { id: 'artemis-1', name: 'Artemis I', period: 'November–December 2022', status: 'Uncrewed lunar orbit', description: 'Orion flew around the Moon and entered a distant retrograde orbit during the first integrated test of Orion and the Space Launch System.', source: artemis, track: { source: artemisITrack, credit: 'NASA Johnson Space Center as-flown ephemeris, from post-injection separation through entry approach.', events: {
    source: 'https://blogs.esa.int/orion/2022/11/15/artemis-i-short-mission-overview/',
    entries: [
      { label: 'Enter lunar orbit', date: '2022-11-25T21:52:28Z' },
      { label: 'Leave lunar orbit', date: '2022-12-01T21:53:56Z' },
      { label: 'Return flyby burn', date: '2022-12-05T16:43:19Z' },
    ],
  } }, image: { file: 'artemis-1', alt: 'Artemis I Orion mission photography', caption: 'Artemis I in-flight photography. NASA.', source: 'https://www.nasa.gov/gallery/artemis-i-in-flight/' } },
  { id: 'artemis-2', name: 'Artemis II', period: 'April 2026', status: 'Crewed lunar flyby', description: 'Reid Wiseman, Victor Glover, Christina Koch, and Jeremy Hansen flew around the Moon in Orion and returned to Earth.', source: artemis, track: { source: artemisIITrack, credit: 'NASA/JPL NAIF best-estimated postflight trajectory, from the first archived sample to near splashdown. Small archive gaps remain separate.', events: {
    source: 'https://assets.science.nasa.gov/content/dam/science/missions/artemis/artemis-ii-prelimsci-report-/Artemis%20II_Preliminary%20Science%20Report.pdf#page=12',
    entries: [
      { label: 'Earthset', date: '2026-04-06T22:43:00Z' },
      { label: 'Earthrise', date: '2026-04-06T23:22:00Z' },
    ],
  } }, image: { file: 'artemis-2', alt: 'A crescent Earth sets behind the cratered lunar horizon', caption: 'Earthset photographed by the Artemis II crew on April 6, 2026. NASA.', source: nasaImage('art002e021219') } },
  { id: 'artemis-3', name: 'Artemis III', period: 'NASA target: 2027', status: 'Planned Earth-orbit demonstration', description: 'NASA plans a crewed low Earth orbit mission to test rendezvous and docking with lunar lander test vehicles.', source: 'https://www.nasa.gov/mission/artemis-III/', image: { file: 'artemis-3', alt: 'Artemis III hardware rollout at NASA Michoud', caption: 'NASA imagery from the Artemis III mission page.', source: 'https://www.nasa.gov/mission/artemis-III/' } },
  { id: 'artemis-4', name: 'Artemis IV', period: 'NASA target: 2028', status: 'Planned lunar landing', description: 'NASA plans the first crewed Artemis landing near the Moon’s south pole. An exact landing point is not included in the public mission profile.', source: 'https://www.nasa.gov/mission/artemis-iv/', polar: true, image: { file: 'artemis-4', alt: 'Illustration of an Artemis crew near a concept lunar lander', caption: 'Lunar lander concept featured by NASA. Illustration.', source: 'https://www.nasa.gov/mission/artemis-iv/' } },
  { id: 'artemis-5', name: 'Artemis V', period: 'NASA target: late 2028', status: 'Planned lunar landing', description: 'NASA plans a second crewed Artemis landing as part of its longer-term lunar exploration effort.', source: 'https://www.nasa.gov/event/artemis-v/', image: { file: 'artemis-5', alt: 'Lunar lander concept on the Moon', caption: 'Lunar lander concept featured by NASA. Illustration.', source: 'https://www.nasa.gov/event/artemis-v/' } },
  { id: 'artemis-6', name: 'Artemis VI', period: 'Long-range program', status: 'Future mission', description: 'NASA names Artemis VI in its longer-term exploration architecture. The route, schedule, and landing coordinates remain to be published.', source: 'https://www.nasa.gov/wp-content/uploads/2026/03/going-back-to-the-moon.pdf', image: laterArtwork },
  { id: 'artemis-7', name: 'Artemis VII and later', period: 'Long-range program', status: 'Future missions', description: 'NASA describes continued crewed lunar expeditions after the early Artemis landings. Flight-specific trajectories and landing sites will require later mission releases.', source: 'https://www.nasa.gov/podcasts/houston-we-have-a-podcast/the-artemis-accords/', image: laterArtwork },
]
