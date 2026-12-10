import data from './roman-data.json'

const archive = 'https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets'
const asset = (file: string) => import.meta.env.BASE_URL + file

export const observations = [
  {
    id: 'fornax', name: 'Fornax A', window: 'November 10–11, 2026 UTC', program: '1060 · CAR-169.2',
    description: 'Roman captured Fornax A and the nearby spiral galaxy NGC 1317 in the same field. Faint shells around Fornax A trace its merger history.',
    image: asset('fornax-a.jpg'), source: 'https://science.nasa.gov/asset/roman/fornax-a/',
    wcs: data.wcs.fornax, visits: data.visits.fornax, filters: 'F062, F146, F158, F213',
    color: 'F062 blue · F158 green · F213 red · F146 luminance',
  },
  {
    id: 'carina', name: 'Carina Nebula Complex', window: 'October 23, 2026 UTC', program: '1059 · CAR-169.1',
    description: 'This mosaic takes in three regions of a stellar nursery, including Gum 31, where young stars have carved a bubble in the surrounding gas.',
    image: asset('carina.jpg'), source: 'https://www.stsci.edu/contents/media/images/01M8PNH1R695ME1QFH6XFKF164',
    wcs: data.wcs.carina, visits: data.visits.carina, filters: 'F062, F087, F106, F129, F146, F158, F184, F213 (observing program)',
  },
  {
    id: 'lmc', name: 'Large Magellanic Cloud', window: 'November 9–10, 2026 UTC', program: '1006 · CAR-138',
    description: 'Roman imaged the dense stellar bar of this neighboring galaxy, including stars that regularly brighten and fade.',
    image: asset('lmc.jpg'), source: 'https://science.nasa.gov/asset/roman/large-magellanic-cloud/',
    wcs: data.wcs.lmc, visits: data.visits.lmc, filters: 'F062, F087, F106, F146, F158, F184, F213',
    color: 'F062 blue · F087 + F106 cyan · F146 + F158 green · F184 orange · F213 red',
  },
] as const

export type Observation = typeof observations[number]
export type Visit = Observation['visits'][number]
export const archiveSource = archive
export const trajectorySource = 'https://ssd.jpl.nasa.gov/horizons/'
export const romanOrbitSamples = data.current
export const currentCoverage = 'December 9, 2026–January 10, 2027 UTC'

export function currentRomanPosition(time: number) {
  const rows = data.current
  if (time < rows[0][0] || time > rows[rows.length - 1][0]) return null
  const index = rows.findIndex(row => row[0] >= time)
  if (index === 0) return rows[0].slice(1)
  const a = rows[index - 1]
  const b = rows[index]
  const weight = (time - a[0]) / (b[0] - a[0])
  return a.slice(1).map((value, axis) => value + (b[axis + 1] - value) * weight)
}

export function formatVisit(visit: Visit) {
  return visit.start.slice(0, 19).replace('T', ' ') + ' UTC'
}

export function formatDistance(km: number[]) {
  return Math.round(Math.hypot(...km)).toLocaleString('en-US') + ' km'
}
