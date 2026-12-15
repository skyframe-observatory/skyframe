import { earthObservationPhotos } from './earthPhotos'
import type { EarthObservationPhoto } from './earthPhotos'

export const earthMissionGroups = {
  'Earth observation': 'Earth observation missions',
  Weather: 'Weather satellites',
  Historic: 'Historic stations and shuttles',
  'Gravity assists': 'Planetary gravity assists at Earth',
} as const

export type EarthMissionGroup = keyof typeof earthMissionGroups

export type EarthMission = {
  id: string
  group: EarthMissionGroup
  name: string
  period: string
  agency: string
  description: string
  source: string
  orbit?: string
  framedPhotos?: EarthObservationPhoto[]
  galleryIds?: string[]
}

const framed = (...ids: string[]) =>
  ids.flatMap(id => {
    const photo = earthObservationPhotos.find(item => item.id === id)
    return photo ? [photo] : []
  })

export const earthMissions: EarthMission[] = [
  {
    id: 'landsat-9',
    group: 'Earth observation',
    name: 'Landsat 9',
    period: '2021–present',
    agency: 'NASA / USGS',
    description: 'Continues the Landsat record with OLI-2 and TIRS-2, providing calibrated multispectral views used for land cover, ice, and disaster response.',
    source: 'https://science.nasa.gov/mission/landsat-9/',
    orbit: 'Sun-synchronous LEO · ~705 km',
    framedPhotos: framed('earth-svalbard', 'earth-atacama-snow', 'earth-greenland-melt', 'earth-dukono'),
    galleryIds: ['earth-shivelyuch'],
  },
  {
    id: 'landsat-8',
    group: 'Earth observation',
    name: 'Landsat 8',
    period: '2013–present',
    agency: 'NASA / USGS',
    description: 'Operates alongside Landsat 9 to keep eight-day revisit coverage for global land imaging.',
    source: 'https://science.nasa.gov/mission/landsat-8/',
    orbit: 'Sun-synchronous LEO · ~705 km',
    galleryIds: ['earth-richat'],
  },
  {
    id: 'terra',
    group: 'Earth observation',
    name: 'Terra',
    period: '1999–present',
    agency: 'NASA',
    description: 'Flagship Earth Observing System platform carrying MODIS, ASTER, and other instruments for atmosphere, land, and ocean studies.',
    source: 'https://science.nasa.gov/mission/terra/',
    orbit: 'Sun-synchronous LEO · ~705 km',
    framedPhotos: framed('earth-a81'),
    galleryIds: ['earth-bahamas'],
  },
  {
    id: 'aqua',
    group: 'Earth observation',
    name: 'Aqua',
    period: '2002–present',
    agency: 'NASA',
    description: 'Carries MODIS and sounding instruments focused on the water cycle, clouds, and Earth’s energy budget from afternoon orbit.',
    source: 'https://science.nasa.gov/mission/aqua/',
    orbit: 'Sun-synchronous LEO · ~705 km',
  },
  {
    id: 'sentinel-2',
    group: 'Earth observation',
    name: 'Sentinel-2',
    period: '2015–present',
    agency: 'ESA / Copernicus',
    description: 'Twin optical satellites deliver high-resolution multispectral imagery that complements Landsat for vegetation, water, and land-use mapping.',
    source: 'https://www.esa.int/Applications/Observing_the_Earth/Copernicus/Sentinel-2',
    orbit: 'Sun-synchronous LEO · ~786 km',
  },
  {
    id: 'noaa-21',
    group: 'Weather',
    name: 'NOAA-21',
    period: '2022–present',
    agency: 'NOAA / NASA',
    description: 'Joint Polar Satellite System craft carrying VIIRS for daily weather, aerosol, and fire observations.',
    source: 'https://www.nesdis.noaa.gov/our-satellites/currently-flying/joint-polar-satellite-system/noaa-21',
    orbit: 'Sun-synchronous LEO · ~833 km',
    framedPhotos: framed('earth-harmattan'),
  },
  {
    id: 'goes-east',
    group: 'Weather',
    name: 'GOES-East (GOES-16)',
    period: '2017–present',
    agency: 'NOAA / NASA',
    description: 'Geostationary weather satellite watching the Americas and Atlantic with continuous ABI imagery for forecasting and severe-weather alerts.',
    source: 'https://www.goes-r.gov/',
    orbit: 'Geostationary · ~35,786 km',
  },
  {
    id: 'goes-west',
    group: 'Weather',
    name: 'GOES-West (GOES-18)',
    period: '2022–present',
    agency: 'NOAA / NASA',
    description: 'Geostationary coverage of the eastern Pacific and western North America for weather monitoring and hazard detection.',
    source: 'https://www.goes-r.gov/',
    orbit: 'Geostationary · ~35,786 km',
  },
  {
    id: 'skylab',
    group: 'Historic',
    name: 'Skylab',
    period: '1973–1974',
    agency: 'NASA',
    description: 'America’s first space station hosted Earth resources experiments and crew photography that helped establish orbital Earth observation practice.',
    source: 'https://www.nasa.gov/mission/skylab/',
    orbit: 'Low Earth orbit',
  },
  {
    id: 'mir',
    group: 'Historic',
    name: 'Mir',
    period: '1986–2001',
    agency: 'Soviet Union / Russia',
    description: 'Long-duration station that supported continuous crew Earth observation and international visiting crews before the ISS era.',
    source: 'https://www.nasa.gov/history/mir/',
    orbit: 'Low Earth orbit',
  },
  {
    id: 'space-shuttle',
    group: 'Historic',
    name: 'Space Shuttle',
    period: '1981–2011',
    agency: 'NASA',
    description: 'Orbiter missions carried Earth-looking payloads, radar mappers, and crew photography across more than 130 flights.',
    source: 'https://www.nasa.gov/space-shuttle/',
    orbit: 'Low Earth orbit',
  },
  {
    id: 'iss-earth',
    group: 'Historic',
    name: 'International Space Station',
    period: '1998–present',
    agency: 'NASA / Roscosmos / ESA / JAXA / CSA',
    description: 'Crew Earth Observations and automated imagers continue a multi-decade record of nadir and oblique Earth photography from low Earth orbit.',
    source: 'https://www.nasa.gov/international-space-station/',
    orbit: 'Low Earth orbit · ~400 km',
    galleryIds: ['himalayas-from-iss'],
  },
  {
    id: 'galileo-earth-ga',
    group: 'Gravity assists',
    name: 'Galileo',
    period: '1990 and 1992',
    agency: 'NASA',
    description: 'Used two Earth gravity assists on the way to Jupiter and returned distant Earth and Moon observations during the flybys.',
    source: 'https://science.nasa.gov/mission/galileo/',
  },
  {
    id: 'cassini-earth-ga',
    group: 'Gravity assists',
    name: 'Cassini',
    period: '1999',
    agency: 'NASA / ESA / ASI',
    description: 'Passed Earth for a gravity assist toward Saturn, with imaging and fields measurements during the encounter.',
    source: 'https://science.nasa.gov/mission/cassini/',
  },
  {
    id: 'near-earth-ga',
    group: 'Gravity assists',
    name: 'NEAR Shoemaker',
    period: '1998',
    agency: 'NASA',
    description: 'An Earth flyby corrected NEAR’s path to asteroid Eros after an earlier engine burn anomaly.',
    source: 'https://science.nasa.gov/mission/near-shoemaker/',
  },
  {
    id: 'rosetta-earth-ga',
    group: 'Gravity assists',
    name: 'Rosetta',
    period: '2005, 2007, and 2009',
    agency: 'ESA',
    description: 'Three Earth gravity assists shaped Rosetta’s trajectory to comet 67P, with calibration imaging of Earth and the Moon.',
    source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta',
  },
  {
    id: 'juno-earth-ga',
    group: 'Gravity assists',
    name: 'Juno',
    period: '2013',
    agency: 'NASA',
    description: 'Used an Earth gravity assist to raise its energy for the cruise to Jupiter.',
    source: 'https://science.nasa.gov/mission/juno/',
  },
  {
    id: 'bepi-earth-ga',
    group: 'Gravity assists',
    name: 'BepiColombo',
    period: '2020',
    agency: 'ESA / JAXA',
    description: 'Completed an Earth flyby during its long cruise to Mercury, with instrument checkouts and Earth imaging.',
    source: 'https://www.esa.int/Science_Exploration/Space_Science/BepiColombo',
  },
  {
    id: 'europa-clipper-earth-ga',
    group: 'Gravity assists',
    name: 'Europa Clipper',
    period: '2025–2026',
    agency: 'NASA',
    description: 'Scheduled Earth gravity assist after its Mars flyby on the way to the Jupiter system.',
    source: 'https://science.nasa.gov/mission/europa-clipper/',
  },
]
