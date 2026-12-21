import { Quaternion, Vector3 } from 'three'
import { KM_PER_AU } from 'astronomy-engine'
import { EARTH_RADIUS_KM, geocentricScenePosition } from '../skyGeometry'
import { interpolateTrajectory, orbitSampleIndex } from '../../telescopes/trajectory'
import { lazyDataset } from '../../lazyDataset'

export const voyagerIds = ['voyager-1', 'voyager-2'] as const
export type VoyagerId = typeof voyagerIds[number]

// Horizons Sun-centered ICRF vectors, daily, from just after launch through 2032.
// Each row is Unix milliseconds, kilometers, and kilometers per second.
// About 3 MB of JSON, so it loads as its own chunk. Until it arrives every lookup reports no data.
export const voyagerEphemerides = lazyDataset(() => Promise.all([
  import('./voyager-1-ephemeris.json'),
  import('./voyager-2-ephemeris.json'),
]).then(([first, second]): Record<VoyagerId, number[][]> => ({
  'voyager-1': first.default as number[][],
  'voyager-2': second.default as number[][],
})))

const noRows: number[][] = []
const rowsFor = (id: VoyagerId) => voyagerEphemerides.get()?.[id] ?? noRows

export const voyagerCraft = {
  'voyager-1': {
    name: 'Voyager 1',
    color: '#e7b34c',
    horizons: -31,
    launched: 'September 5, 1977',
    model: 'https://science.nasa.gov/resource/voyager-3d-model/',
  },
  'voyager-2': {
    name: 'Voyager 2',
    color: '#f4edda',
    horizons: -32,
    launched: 'August 20, 1977',
    model: 'https://science.nasa.gov/resource/voyager-3d-model/',
  },
} as const

export const voyagerHorizonsSource = 'https://ssd.jpl.nasa.gov/horizons/'
export const voyagerMissionSource = 'https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/'
export const voyagerStatusSource = 'https://science.nasa.gov/blogs/voyager/2026/12/10/nasas-voyager-1-sending-data-to-earth-again/'

// Longest dimension of the shared NASA model, in meters.
export const voyagerMeters = 17
export const voyagerSceneLength = voyagerMeters * 0.001 / EARTH_RADIUS_KM

/** High-gain antenna (model +Y) aimed at Earth. */
export function voyagerAttitude(position: Vector3) {
  const towardEarth = position.clone().negate()
  const attitude = new Quaternion()
  if (towardEarth.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 1, 0), towardEarth.normalize())
  return attitude
}

export type VoyagerSubject = 'earth' | 'moon' | 'io' | 'triton' | 'jupiter' | 'saturn' | 'uranus' | 'neptune'

export type VoyagerPhoto = {
  id: string
  craft: VoyagerId
  title: string
  epoch: number
  taken: string
  subjects: VoyagerSubject[]
  file: string
  alt: string
  summary: string
  credit: string
  source: string
}

const file = (name: string) => 'voyager/' + name

export const voyagerPhotos: VoyagerPhoto[] = [
  {
    id: 'v1-earth-moon', craft: 'voyager-1', title: 'Earth and Moon',
    epoch: Date.UTC(1977, 8, 18, 12), taken: 'September 18, 1977', subjects: ['earth', 'moon'],
    file: file('v1-earth-moon.webp'),
    alt: 'A crescent Earth with the Moon above it, seen from Voyager 1',
    summary: 'The first picture of Earth and the Moon together in crescent phase. Voyager 1 was 7.25 million miles (11.66 million kilometers) from Earth, above Mount Everest on the night side.',
    credit: 'NASA/JPL',
    source: 'https://science.nasa.gov/photojournal/crescent-shaped-earth-and-moon/',
  },
  {
    id: 'v1-jupiter', craft: 'voyager-1', title: 'Jupiter’s Great Red Spot',
    epoch: Date.UTC(1979, 1, 25, 12), taken: 'February 25, 1979', subjects: ['jupiter'],
    file: file('v1-jupiter.webp'),
    alt: 'Jupiter’s Great Red Spot and the wavy clouds beside it',
    summary: 'Cloud details about 100 miles (160 kilometers) across, from 5.7 million miles (9.2 million kilometers) away. Voyager 1’s closest approach to Jupiter was March 5, 1979.',
    credit: 'NASA/JPL',
    source: 'https://science.nasa.gov/photojournal/jupiter-great-red-spot/',
  },
  {
    id: 'v1-saturn', craft: 'voyager-1', title: 'Saturn in crescent',
    epoch: Date.UTC(1980, 10, 16, 12), taken: 'November 16, 1980', subjects: ['saturn'],
    file: file('v1-saturn.webp'),
    alt: 'Crescent Saturn with its rings and the shadow of the rings on the clouds',
    summary: 'Four days after the November 12, 1980 closest approach, from 5.3 million kilometers (3.3 million miles). This crescent view of Saturn cannot be seen from Earth.',
    credit: 'NASA/JPL/USGS',
    source: 'https://science.nasa.gov/photojournal/full-disk-color-image-of-crescent-saturn-with-rings-and-ring-shadows/',
  },
  {
    id: 'v1-pale-blue-dot', craft: 'voyager-1', title: 'Pale Blue Dot',
    epoch: Date.UTC(1990, 1, 14, 4, 48), taken: 'February 14, 1990, 04:48 UTC', subjects: ['earth'],
    file: file('v1-pale-blue-dot.webp'),
    alt: 'Earth as a tiny point of light in a ray of scattered sunlight',
    summary: 'Earth from about 3.7 billion miles (6 billion kilometers) from the Sun, in the last set of pictures Voyager 1’s cameras took. The cameras were turned off at 05:22 UTC the same day. This is the 2020 revisit of that frame.',
    credit: 'NASA/JPL-Caltech',
    source: 'https://science.nasa.gov/mission/voyager/voyager-1s-pale-blue-dot/',
  },
  {
    id: 'v2-io', craft: 'voyager-2', title: 'Io and its plumes',
    epoch: Date.UTC(1979, 6, 10, 12), taken: 'July 10, 1979', subjects: ['io'],
    file: file('v2-io.webp'),
    alt: 'A crescent of Io with volcanic plumes on the limb',
    summary: 'Three eruption plumes on Io, from 1.2 million kilometers (750,000 miles). Voyager 1 had already seen them. Plume 2 was taller than it had been four months earlier.',
    credit: 'NASA/JPL',
    source: 'https://science.nasa.gov/photojournal/io-crescent-with-plumes/',
  },
  {
    id: 'v2-saturn', craft: 'voyager-2', title: 'Saturn and its rings',
    epoch: Date.UTC(1981, 7, 11, 12), taken: 'August 11, 1981', subjects: ['saturn'],
    file: file('v2-saturn.webp'),
    alt: 'Saturn with its rings and their shadow across the equator',
    summary: 'On approach, from 13.9 million kilometers (8.6 million miles). The rings cast a shadow on the equator, and storm clouds show in the mid-latitudes.',
    credit: 'NASA/JPL',
    source: 'https://science.nasa.gov/photojournal/saturn-and-its-ring-system/',
  },
  {
    id: 'v2-uranus', craft: 'voyager-2', title: 'The rings of Uranus',
    epoch: Date.UTC(1986, 0, 22, 12), taken: 'January 22, 1986', subjects: ['uranus'],
    file: file('v2-uranus.webp'),
    alt: 'The narrow dark rings of Uranus',
    summary: 'All nine rings known at the time, from 2.52 million kilometers (1.56 million miles). The outermost epsilon ring is the brightest. Closest approach to Uranus was January 24, 1986.',
    credit: 'NASA/JPL',
    source: 'https://science.nasa.gov/photojournal/uranus-rings/',
  },
  {
    id: 'v2-neptune', craft: 'voyager-2', title: 'Neptune',
    epoch: Date.UTC(1989, 7, 20, 12), taken: 'August 20, 1989', subjects: ['neptune'],
    file: file('v2-neptune.webp'),
    alt: 'Neptune with the Great Dark Spot and smaller bright clouds',
    summary: 'The last full-disk view, from 4.4 million miles, about 4 days and 20 hours before the August 25, 1989 closest approach. The Great Dark Spot, its bright companion, Scooter, and a smaller dark spot are visible.',
    credit: 'NASA/JPL',
    source: 'https://science.nasa.gov/photojournal/neptune-full-disk-view/',
  },
  {
    id: 'v2-triton', craft: 'voyager-2', title: 'Triton in crescent',
    epoch: Date.UTC(1989, 7, 25, 12), taken: 'August 25, 1989', subjects: ['triton'],
    file: file('v2-triton.webp'),
    alt: 'A thin crescent of Triton after Voyager 2 flew past',
    summary: 'A parting view after closest approach to Triton, from 90,000 kilometers (56,000 miles). Only a thin crescent of the south polar region is lit.',
    credit: 'NASA/JPL',
    source: 'https://science.nasa.gov/photojournal/voyagers-parting-shot-of-triton/',
  },
]

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

export function voyagerCoverage(id: VoyagerId) {
  const rows = rowsFor(id)
  if (!rows.length) return null
  return dateFormat.formatRange(new Date(rows[0][0]), new Date(rows[rows.length - 1][0])) + ' UTC'
}

function fraction(id: VoyagerId, epoch: number) {
  const rows = rowsFor(id)
  if (!rows.length || epoch < rows[0][0] || epoch > rows[rows.length - 1][0]) return null
  const index = orbitSampleIndex(rows, epoch)
  const next = rows[index]
  if (index === 0 || next[0] === epoch) return { index, t: 0 }
  return { index, t: (epoch - rows[index - 1][0]) / (next[0] - rows[index - 1][0]) }
}

export function voyagerOffset(id: VoyagerId, epoch: number) {
  const place = fraction(id, epoch)
  if (!place) return null
  const rows = rowsFor(id)
  const next = rows[place.index]
  if (place.t === 0) return geocentricScenePosition(next.slice(1, 4))
  return geocentricScenePosition(interpolateTrajectory(rows[place.index - 1], next, place.t))
}

export function voyagerSpeed(id: VoyagerId, epoch: number) {
  const place = fraction(id, epoch)
  if (!place) return null
  const rows = rowsFor(id)
  const next = rows[place.index]
  const velocity = place.t === 0 ? next.slice(4, 7) : [4, 5, 6].map(axis => {
    const previous = rows[place.index - 1]
    return previous[axis] + (next[axis] - previous[axis]) * place.t
  })
  return Math.hypot(...velocity)
}

export function voyagerPath(id: VoyagerId) {
  return rowsFor(id).map(sample => geocentricScenePosition(sample.slice(1, 4)))
}

export function voyagerPhoto(id: string) {
  return voyagerPhotos.find(photo => photo.id === id) ?? null
}

export function voyagerSunDistance(offset: Vector3) {
  return offset.length() * EARTH_RADIUS_KM / KM_PER_AU
}
