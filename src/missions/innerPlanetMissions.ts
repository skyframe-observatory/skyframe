export const innerPlanetIds = ['mercury', 'venus'] as const
export type InnerPlanetId = typeof innerPlanetIds[number]

const groups = ['Surface and atmosphere', 'Orbit and flyby', 'Mission attempts', 'Upcoming'] as const
export const innerMissionGroups = groups
type Group = typeof groups[number]

export type InnerPlanetSite = {
  coordinates: readonly [longitude: number, latitude: number]
  label: string
  source: string
}

type Mission = {
  id: string
  name: string
  year: number | null
  agency: string
  group: Group
  description: string
  source: string
  photos?: string[]
  site?: InnerPlanetSite
}

const venusHistory = 'https://science.nasa.gov/venus/exploration/'
const venusChronology = 'https://nssdc.gsfc.nasa.gov/planetary/chronology_venus.html'
const bepiArrival = 'https://www.esa.int/articles/about-us/directorates/science/bepicolombo/latest-updates-bepicolombo-s-arrival-at-mercury'
const nasa = 'https://science.nasa.gov/mission/'

function venusMission(id: string, name: string, year: number, group: Group, agency: string, description: string, source = venusHistory, photos?: string[], site?: InnerPlanetSite): Mission {
  return { id, name, year, group, agency, description, source, photos, site }
}

const mercury: Mission[] = [
  { id: 'bepicolombo', name: 'BepiColombo', year: 2026, group: 'Orbit and flyby', agency: 'ESA / JAXA', description: 'Made six Mercury flybys before the combined spacecraft entered Mercury orbit on November 21, 2026. Its two science orbiters separated in December.', source: bepiArrival, photos: ['mercury-bepi-fifth', 'mercury-mpo-first', 'mercury-bepi-north'] },
  { id: 'mpo', name: 'Mercury Planetary Orbiter (MPO)', year: 2026, group: 'Orbit and flyby', agency: 'ESA', description: 'BepiColombo’s ESA orbiter will study Mercury’s surface, composition, and interior from polar orbit.', source: bepiArrival, photos: ['mercury-mpo-first'] },
  { id: 'mio', name: 'Mio (Mercury Magnetospheric Orbiter)', year: 2026, group: 'Orbit and flyby', agency: 'JAXA', description: 'BepiColombo’s Japanese orbiter will study Mercury’s magnetic environment and its interaction with the solar wind.', source: bepiArrival },
  { id: 'messenger', name: 'MESSENGER', year: 2011, group: 'Orbit and flyby', agency: 'NASA', description: 'Flew past Mercury three times before becoming its first orbiter. It hit Mercury on April 30, 2015, after running out of propellant. Its final image was taken from orbit.', source: nasa + 'messenger/', photos: ['mercury-messenger-encounter', 'mercury-messenger-final', 'mercury-messenger-impact', 'mercury-caloris', 'mercury-spider'], site: {
    coordinates: [210.1205, 54.4398], label: 'Estimated impact site',
    source: 'https://science.nasa.gov/photojournal/best-determination-of-messengers-impact-location/',
  } },
  { id: 'mariner-10', name: 'Mariner 10', year: 1974, group: 'Orbit and flyby', agency: 'NASA', description: 'The first spacecraft to visit Mercury. It used a Venus gravity assist and photographed Mercury during three flybys in 1974 and 1975.', source: nasa + 'mariner-10/', photos: ['mercury-mariner-first', 'mercury-mariner-10'] },
]

const venus: Mission[] = [
  venusMission('juice', 'Juice', 2025, 'Orbit and flyby', 'ESA', 'Flew past Venus on August 31, 2025, for a gravity assist on its way to Jupiter.', 'https://www.esa.int/Enabling_Support/Operations/Juice_team_resolves_anomaly_on_approach_to_Venus'),
  venusMission('solar-orbiter', 'Solar Orbiter', 2020, 'Orbit and flyby', 'ESA / NASA', 'First flew past Venus in December 2020. Repeated encounters change the inclination of its orbit around the Sun.', 'https://www.esa.int/Science_Exploration/Space_Science/Solar_Orbiter', ['venus-solar-orbiter']),
  venusMission('bepicolombo', 'BepiColombo', 2020, 'Orbit and flyby', 'ESA / JAXA', 'Used two Venus gravity assists in 2020 and 2021 on the way to Mercury.', nasa + 'bepicolombo/', ['venus-bepicolombo-2020']),
  venusMission('parker', 'Parker Solar Probe', 2018, 'Orbit and flyby', 'NASA', 'Used seven Venus gravity assists from 2018 through 2024 to lower its closest approach to the Sun.', nasa + 'parker-solar-probe/', ['venus-parker-wispr']),
  venusMission('akatsuki', 'Akatsuki', 2015, 'Orbit and flyby', 'JAXA', 'Recovered from a missed 2010 insertion and entered orbit in 2015 to study Venusian weather. JAXA ended operations in September 2025.', 'https://cosmos.isas.jaxa.jp/our-last-presence-at-venus-has-gone-silent/', ['venus-akatsuki-thermal']),
  venusMission('ikaros', 'IKAROS', 2010, 'Orbit and flyby', 'JAXA', 'The experimental solar sail launched with Akatsuki and demonstrated sail propulsion during its journey past Venus.'),
  venusMission('messenger', 'MESSENGER', 2006, 'Orbit and flyby', 'NASA', 'Flew past Venus in October 2006 and June 2007 en route to Mercury.', nasa + 'messenger/', ['venus-messenger-departure']),
  venusMission('venus-express', 'Venus Express', 2006, 'Orbit and flyby', 'ESA', 'Observed the atmosphere, clouds, and interaction with the solar wind from Venus orbit.', 'https://www.esa.int/Science_Exploration/Space_Science/Venus_Express', ['venus-express-ultraviolet']),
  venusMission('cassini', 'Cassini', 1998, 'Orbit and flyby', 'NASA / ESA / ASI', 'Used Venus gravity assists in 1998 and 1999 as part of its route to Saturn.'),
  venusMission('magellan', 'Magellan', 1990, 'Orbit and flyby', 'NASA', 'Mapped the surface through the clouds using radar. The gallery includes a radar-derived terrain view and a radar image of volcanic domes.', nasa + 'magellan/', ['venus-venera-radar', 'venus-pioneer-devana', 'venus-maat', 'venus-domes']),
  venusMission('galileo', 'Galileo', 1990, 'Orbit and flyby', 'NASA', 'Flew past Venus in February 1990, observing its clouds while using the planet’s gravity to reach Jupiter.', venusHistory, ['venus-galileo-clouds']),
  venusMission('vega-2', 'Vega 2', 1985, 'Surface and atmosphere', 'USSR', 'Delivered a lander and a balloon to Venus. The parent spacecraft went on to encounter Halley’s Comet.'),
  venusMission('vega-1', 'Vega 1', 1985, 'Surface and atmosphere', 'USSR', 'Deployed a balloon to measure the atmosphere in the cloud layer and released a separate descent probe. The carrier continued toward Halley’s Comet.'),
  venusMission('venera-16', 'Venera 16', 1983, 'Orbit and flyby', 'USSR', 'Paired with Venera 15 to produce radar maps of the northern hemisphere.', venusHistory, ['venus-venera-radar']),
  venusMission('venera-15', 'Venera 15', 1983, 'Orbit and flyby', 'USSR', 'Used synthetic-aperture radar to map northern Venus through its clouds.', venusHistory, ['venus-venera-radar']),
  venusMission('venera-14', 'Venera 14', 1982, 'Surface and atmosphere', 'USSR', 'Returned surface panoramas and analyzed Venusian soil after landing in March 1982.', 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v14_yg06848.html', ['venus-venera-14'], {
    coordinates: [310, -13], label: 'Estimated landing site',
    source: 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v14_yg06848.html',
  }),
  venusMission('venera-13', 'Venera 13', 1982, 'Surface and atmosphere', 'USSR', 'Returned color panoramas from the surface and sampled the local soil.', 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v13_vg261_262.html', ['venus-venera-13'], {
    coordinates: [303.5, -7.5], label: 'Estimated landing site',
    source: 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v13_vg261_262.html',
  }),
  venusMission('venera-12', 'Venera 12', 1978, 'Surface and atmosphere', 'USSR', 'Collected atmospheric measurements during descent and returned data after landing.'),
  venusMission('venera-11', 'Venera 11', 1978, 'Surface and atmosphere', 'USSR', 'Carried a descent module that measured Venus’s atmosphere and transmitted after landing.'),
  venusMission('pioneer-multiprobe', 'Pioneer Venus Multiprobe', 1978, 'Surface and atmosphere', 'NASA', 'Sent a large probe and three smaller probes into the atmosphere. The small probes sampled the north, day, and night regions.'),
  venusMission('pioneer-orbiter', 'Pioneer Venus Orbiter', 1978, 'Orbit and flyby', 'NASA', 'The first U.S. Venus orbiter studied the atmosphere and measured surface topography with radar.', venusHistory, ['venus-pioneer-devana']),
  venusMission('venera-10', 'Venera 10', 1975, 'Surface and atmosphere', 'USSR', 'Its orbiter relayed data and a panorama from a lander on the Venusian surface.', 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v10_lander_raw.html', ['venus-venera-10'], {
    coordinates: [291.51, 15.42], label: 'Estimated landing site',
    source: 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/mgn_c115n283_1.html',
  }),
  venusMission('venera-9', 'Venera 9', 1975, 'Surface and atmosphere', 'USSR', 'Its orbiter relayed the first photograph returned from the surface of another planet.', 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v09_lander.html', ['venus-venera-9'], {
    coordinates: [291.64, 31.01], label: 'Estimated landing site',
    source: 'https://www.lpi.usra.edu/meetings/lpsc2001/pdf/1601.pdf',
  }),
  venusMission('mariner-10', 'Mariner 10', 1974, 'Orbit and flyby', 'NASA', 'Photographed Venus’s clouds and used the planet’s gravity to reach Mercury.', nasa + 'mariner-10/', ['venus-mariner-10']),
  venusMission('venera-8', 'Venera 8', 1972, 'Surface and atmosphere', 'USSR', 'Returned data from the surface, including measurements of light reaching the landing site.'),
  venusMission('venera-7', 'Venera 7', 1970, 'Surface and atmosphere', 'USSR', 'Made the first successful soft landing on another planet and transmitted from the surface.'),
  venusMission('venera-6', 'Venera 6', 1969, 'Surface and atmosphere', 'USSR', 'Measured Venus’s atmosphere under parachute before contact ended during descent.'),
  venusMission('venera-5', 'Venera 5', 1969, 'Surface and atmosphere', 'USSR', 'Used a descent capsule to measure the composition and conditions of the atmosphere.'),
  venusMission('mariner-5', 'Mariner 5', 1967, 'Orbit and flyby', 'NASA', 'Used radio measurements during its flyby to study the dense Venusian atmosphere.'),
  venusMission('venera-4', 'Venera 4', 1967, 'Surface and atmosphere', 'USSR', 'Returned the first direct measurements from inside the Venusian atmosphere.'),
  venusMission('venera-3', 'Venera 3', 1966, 'Surface and atmosphere', 'USSR', 'Reached Venus and impacted the planet after contact was lost. It returned no data from Venus.'),
  venusMission('mariner-2', 'Mariner 2', 1962, 'Orbit and flyby', 'NASA', 'Completed the first successful planetary flyby and measured Venus’s high temperatures.'),
  ...([
    ['unitec-1', 'UNITEC-1', 2010, 'A small experimental spacecraft launched with Akatsuki. Contact was lost during its cruise.'],
    ['cosmos-482', 'Cosmos 482', 1972, 'A Venus lander mission stranded in Earth orbit.'],
    ['cosmos-359', 'Cosmos 359', 1970, 'A Venus probe that failed to depart Earth orbit.'],
    ['cosmos-167', 'Cosmos 167', 1967, 'A Venus probe that failed to depart Earth orbit.'],
    ['venera-2', 'Venera 2', 1965, 'Passed Venus after contact was lost and returned no encounter data.'],
    ['cosmos-96', 'Cosmos 96', 1965, 'An attempted Venus lander that remained in Earth orbit.'],
    ['venera-1965a', 'Venera 1965A', 1965, 'An attempted Venus flyby lost in a launch failure.'],
    ['zond-1', 'Zond 1', 1964, 'An attempted Venus lander that lost contact before arrival.'],
    ['cosmos-27', 'Cosmos 27', 1964, 'An attempted Venus mission that remained in Earth orbit.'],
    ['venera-1964b', 'Venera 1964B', 1964, 'An attempted Venus flyby lost in a launch failure.'],
    ['venera-1964a', 'Venera 1964A', 1964, 'An attempted Venus flyby lost in a launch failure.'],
    ['sputnik-21', 'Sputnik 21', 1962, 'An attempted Venus flyby that did not depart Earth orbit.'],
    ['sputnik-20', 'Sputnik 20', 1962, 'An attempted Venus lander that did not depart Earth orbit.'],
    ['sputnik-19', 'Sputnik 19', 1962, 'An attempted Venus flyby that did not depart Earth orbit.'],
    ['mariner-1', 'Mariner 1', 1962, 'The launch was terminated before this Venus flyby spacecraft could reach orbit.'],
    ['venera-1', 'Venera 1', 1961, 'Lost contact on the way to Venus and returned no encounter data.'],
    ['sputnik-7', 'Sputnik 7', 1961, 'An attempted Venus impact mission that did not leave Earth orbit.'],
  ] as const).map(([id, name, year, description]) =>
    venusMission(id, name, year, 'Mission attempts', id === 'mariner-1' ? 'NASA' : id === 'unitec-1' ? 'Japan' : 'USSR', description, venusChronology)),
  { id: 'davinci', name: 'DAVINCI', year: null, group: 'Upcoming', agency: 'NASA', description: 'A planned mission to sample the atmosphere during descent and image terrain below the clouds.', source: nasa + 'davinci/' },
  { id: 'veritas', name: 'VERITAS', year: null, group: 'Upcoming', agency: 'NASA', description: 'A planned orbiter to map Venus with radar and study its geology and surface composition.', source: nasa + 'veritas/' },
  { id: 'envision', name: 'EnVision', year: null, group: 'Upcoming', agency: 'ESA / NASA', description: 'A planned orbiter to study how the interior, surface, and atmosphere evolved together.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Envision' },
]

export const innerPlanetMissions: Record<InnerPlanetId, Mission[]> = { mercury, venus }

export function innerMissionKey(body: InnerPlanetId, id: string) {
  return body + '-mission-' + id
}
