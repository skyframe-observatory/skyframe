import { lazyDataset } from '../../lazyDataset'
import { EARTH_RADIUS_KM } from '../skyGeometry'

export const beltGroups = ['belt', 'trojans', 'kuiper', 'scattered'] as const
export type BeltGroup = typeof beltGroups[number]
/** The toggles in the Orbits panel: the groups drawn from real orbits, plus the Oort cloud, which is a labeled model because nothing in it has been seen. */
export const beltToggles = [...beltGroups, 'oort'] as const
export type BeltToggle = typeof beltToggles[number]

/** One asteroid per row: a (AU), e, i, node, perihelion argument, mean anomaly (degrees, ecliptic J2000), epoch (Julian date). */
export type BeltData = { source: string; groups: Record<BeltGroup, number[][]> }

// About 300 KB of orbital elements from the JPL Small-Body Database (scripts/cache-asteroid-belt.py), its own chunk.
export const asteroidBelt = lazyDataset(() => import('./asteroid-belt.json').then(module => module.default as BeltData))

const AU_KM = 149_597_870.7
const OBLIQUITY = 23.4392911 * Math.PI / 180
const MEAN_MOTION = 0.9856076686 * Math.PI / 180
const cosObliquity = Math.cos(OBLIQUITY)
const sinObliquity = Math.sin(OBLIQUITY)
const radians = Math.PI / 180

export const julianDate = (epoch: number) => epoch / 86_400_000 + 2_440_587.5

/** A point given in ecliptic coordinates (AU) as a scene position relative to the Sun. */
export function eclipticScenePosition(x: number, y: number, z: number): [number, number, number] {
  const scale = AU_KM / EARTH_RADIUS_KM
  const equatorialY = y * cosObliquity - z * sinObliquity
  const equatorialZ = y * sinObliquity + z * cosObliquity
  return [x * scale, equatorialZ * scale, -equatorialY * scale]
}

/** The Julian date the cached orbital elements are fitted to (the same for nearly every row). */
export const elementsEpoch = (rows: number[][]) => rows.length ? rows[0][6] : 0

/**
 * Positions in scene units relative to the Sun, from each object's own Kepler orbit at one date.
 * The scene's axes are the equatorial ones turned so that y is north (see geocentricScenePosition).
 */
export function beltPositions(rows: number[][], jd: number) {
  const positions = new Float32Array(rows.length * 3)
  const scale = AU_KM / EARTH_RADIUS_KM
  rows.forEach(([a, e, inclination, node, perihelion, anomaly, epoch], index) => {
    let mean = (anomaly * radians + MEAN_MOTION * (jd - epoch) / Math.pow(a, 1.5)) % (2 * Math.PI)
    if (mean > Math.PI) mean -= 2 * Math.PI
    else if (mean < -Math.PI) mean += 2 * Math.PI
    let eccentric = e < 0.8 ? mean : Math.PI
    for (let step = 0; step < 8; step++) {
      eccentric -= (eccentric - e * Math.sin(eccentric) - mean) / (1 - e * Math.cos(eccentric))
    }
    const x = a * (Math.cos(eccentric) - e)
    const y = a * Math.sqrt(1 - e * e) * Math.sin(eccentric)
    const cosW = Math.cos(perihelion * radians)
    const sinW = Math.sin(perihelion * radians)
    const cosN = Math.cos(node * radians)
    const sinN = Math.sin(node * radians)
    const cosI = Math.cos(inclination * radians)
    const sinI = Math.sin(inclination * radians)
    const px = x * cosW - y * sinW
    const py = x * sinW + y * cosW
    const ecliptic = [px * cosN - py * cosI * sinN, px * sinN + py * cosI * cosN, py * sinI]
    const equatorialX = ecliptic[0]
    const equatorialY = ecliptic[1] * cosObliquity - ecliptic[2] * sinObliquity
    const equatorialZ = ecliptic[1] * sinObliquity + ecliptic[2] * cosObliquity
    positions[index * 3] = equatorialX * scale
    positions[index * 3 + 1] = equatorialZ * scale
    positions[index * 3 + 2] = -equatorialY * scale
  })
  return positions
}

/** One orbit's whole ellipse as scene positions relative to the Sun, from its Kepler elements (the same row layout as the swarms). */
export function orbitEllipse([a, e, inclination, node, perihelion]: number[], count: number) {
  const points = new Float32Array(count * 3)
  const scale = AU_KM / EARTH_RADIUS_KM
  const cosW = Math.cos(perihelion * radians)
  const sinW = Math.sin(perihelion * radians)
  const cosN = Math.cos(node * radians)
  const sinN = Math.sin(node * radians)
  const cosI = Math.cos(inclination * radians)
  const sinI = Math.sin(inclination * radians)
  for (let index = 0; index < count; index++) {
    const eccentric = index / (count - 1) * 2 * Math.PI
    const x = a * (Math.cos(eccentric) - e)
    const y = a * Math.sqrt(1 - e * e) * Math.sin(eccentric)
    const px = x * cosW - y * sinW
    const py = x * sinW + y * cosW
    const ecliptic = [px * cosN - py * cosI * sinN, px * sinN + py * cosI * cosN, py * sinI]
    points[index * 3] = ecliptic[0] * scale
    points[index * 3 + 1] = (ecliptic[1] * sinObliquity + ecliptic[2] * cosObliquity) * scale
    points[index * 3 + 2] = -(ecliptic[1] * cosObliquity - ecliptic[2] * sinObliquity) * scale
  }
  return points
}