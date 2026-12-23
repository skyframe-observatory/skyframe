import { Vector3 } from 'three'
import { geocentricScenePosition, EARTH_RADIUS_KM } from '../skyGeometry'
import { interpolateTrajectory, orbitSampleIndex } from '../../telescopes/trajectory'
import { lazyDataset, useDataset } from '../../lazyDataset'

export const roadsterName = 'Tesla Roadster'
export const roadsterColor = '#ff6377'
export const roadsterMeter = 1 / (EARTH_RADIUS_KM * 1000)
export const roadsterMissionSource = 'https://www.nasa.gov/history/5-years-ago-first-flight-of-the-falcon-heavy-rocket/'
export const roadsterOrbitSource = 'https://ssd.jpl.nasa.gov/horizons/'
export const roadsterPeriod = 557 * 86_400_000

// Horizons solution 11, target -143205, Sun center (500@10), ICRF frame, UT.
// Rows contain Unix milliseconds, position in km, and velocity in km/s.
// About 0.18 MB, so the file loads as its own chunk. Until it arrives, lookups report no data.
export const roadsterEphemerides = lazyDataset(() => import('./roadster-ephemeris.json').then(module => module.default as number[][]))
export const useRoadsterEphemerides = () => useDataset(roadsterEphemerides)
export const roadsterEphemeridesReady = () => roadsterEphemerides.get() !== null

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

type RoadsterData = {
  samples: number[][]
  first: number
  last: number
  accumulated: number[]
  coverage: string
}

let cached: RoadsterData | null = null

function roadsterData(): RoadsterData | null {
  const samples = roadsterEphemerides.get()
  if (!samples?.length) return null
  if (cached?.samples === samples) return cached
  const first = samples[0][0]
  const last = samples[samples.length - 1][0]
  let distance = 0
  const accumulated = samples.map((sample, index) => {
    if (index > 0) distance += arcLength(samples[index - 1], sample)
    return distance
  })
  cached = {
    samples,
    first,
    last,
    accumulated,
    coverage: dateFormat.formatRange(new Date(first), new Date(last)) + ' UTC',
  }
  return cached
}

export function roadsterCoverage() {
  return roadsterData()?.coverage ?? ''
}

// Integrate the speed of the same Hermite curve used to place the Roadster.
function arcLength(a: number[], b: number[], portion = 1) {
  const seconds = (b[0] - a[0]) / 1000
  let sum = 0
  const subdivisions = 8
  for (let index = 0; index <= subdivisions; index++) {
    const t = portion * index / subdivisions
    const speed = Math.hypot(...[1, 2, 3].map(axis =>
      6 * t * (1 - t) * (b[axis] - a[axis]) / seconds
      + (1 - 4 * t + 3 * t * t) * a[axis + 3]
      + (3 * t * t - 2 * t) * b[axis + 3]))
    const weight = index === 0 || index === subdivisions ? 1 : index % 2 === 0 ? 2 : 4
    sum += weight * speed
  }
  return sum * seconds * portion / (3 * subdivisions)
}

export function roadsterDistanceTraveled(epoch: number) {
  const data = roadsterData()
  if (!data || !Number.isFinite(epoch) || epoch < data.first || epoch > data.last) return null
  const index = orbitSampleIndex(data.samples, epoch)
  const b = data.samples[index]
  if (index === 0 || b[0] === epoch) return data.accumulated[index]
  const a = data.samples[index - 1]
  return data.accumulated[index - 1] + arcLength(a, b, (epoch - a[0]) / (b[0] - a[0]))
}

export function roadsterOffset(epoch: number): Vector3 | null {
  const data = roadsterData()
  if (!data || epoch < data.first || epoch > data.last) return null
  const index = orbitSampleIndex(data.samples, epoch)
  const b = data.samples[index]
  if (index === 0 || b[0] === epoch) return geocentricScenePosition(b.slice(1, 4))
  const a = data.samples[index - 1]
  return geocentricScenePosition(interpolateTrajectory(a, b, (epoch - a[0]) / (b[0] - a[0])))
}

export function roadsterPath(epoch: number) {
  const data = roadsterData()
  if (!data) return [] as Vector3[]
  const start = Math.max(data.first, Math.min(data.last - roadsterPeriod, epoch - roadsterPeriod / 2))
  const count = 720
  return Array.from({ length: count + 1 }, (_, index) => roadsterOffset(start + roadsterPeriod * index / count)!)
}
