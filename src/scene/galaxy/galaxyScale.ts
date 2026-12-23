import { Vector3 } from 'three'
import { au } from '../bodies/solarSystem'
import { skyDirection } from '../skyGeometry'

/** One light-year in astronomical units. */
export const LY_AU = 63_241.077
/** One light-year in scene units (Earth radii). */
export const ly = LY_AU * au

/** Outer Oort cloud, in AU. */
export const OORT_AU = 100_000
/** Galactic center distance used by the 3D model, in light-years. */
export const GALACTIC_CENTER_LY = 26_700
/** North galactic pole, used to open a face-on view of the disc. */
export const galacticPole = skyDirection(192.85948, 27.12825)
export const galacticCenterDir = skyDirection(266.4051, -28.936175)
/** Farthest camera pull-back in the voyage, in scene units: past the galactic disc. */
export const galaxyReach = 160_000 * ly
export function galaxyLookTarget(sun: Vector3) {
  return sun.clone().addScaledVector(galacticCenterDir, GALACTIC_CENTER_LY * ly * 0.55)
}
export function galaxyOverview(sun: Vector3, distance: number) {
  return galaxyLookTarget(sun).addScaledVector(galacticPole, distance)
}
/** Far clip plane for the voyage. */
export const galaxyFar = 400_000 * ly
/** Closest voyage zoom, in scene units. */
export const galaxyMinDistance = 80

export const voyageTicks = [
  { au: 1, label: '1 AU' },
  { au: 30, label: 'Neptune' },
  { au: OORT_AU, label: 'Oort cloud' },
  { au: 10 * LY_AU, label: 'Nearby stars' },
  { au: 120_000 * LY_AU, label: 'Milky Way' },
] as const

export type VoyageRegion = 'Solar System' | 'Oort cloud' | 'Nearby stars' | 'Milky Way'

export function voyageRegion(distanceAu: number): VoyageRegion {
  if (distanceAu < 400) return 'Solar System'
  if (distanceAu < 180_000) return 'Oort cloud'
  if (distanceAu < 80 * LY_AU) return 'Nearby stars'
  return 'Milky Way'
}

export function formatVoyageDistance(distanceAu: number) {
  if (distanceAu < 0.1) return `${distanceAu.toFixed(3)} AU`
  if (distanceAu < 1_000) return `${distanceAu.toFixed(distanceAu < 10 ? 2 : 1)} AU`
  if (distanceAu < 2 * LY_AU) {
    const rounded = distanceAu >= 10_000 ? Math.round(distanceAu / 100) * 100 : Math.round(distanceAu)
    return `${rounded.toLocaleString('en-US')} AU`
  }
  const lightYears = distanceAu / LY_AU
  if (lightYears < 10) return `${lightYears.toFixed(2)} ly`
  if (lightYears < 1_000) return `${lightYears.toFixed(lightYears < 100 ? 1 : 0)} ly`
  return `${Math.round(lightYears).toLocaleString('en-US')} ly`
}

export function clampVoyageAu(distanceAu: number) {
  const minAu = galaxyMinDistance / au
  const maxAu = galaxyReach / au
  return Math.min(maxAu, Math.max(minAu, distanceAu))
}

/** 0 at the closest voyage zoom, 1 at the galaxy. */
export function voyageWheelT(distanceAu: number) {
  const minAu = galaxyMinDistance / au
  const maxAu = galaxyReach / au
  const clamped = clampVoyageAu(distanceAu)
  return Math.log(clamped / minAu) / Math.log(maxAu / minAu)
}

export function voyageAuFromWheelT(t: number) {
  const minAu = galaxyMinDistance / au
  const maxAu = galaxyReach / au
  const clamped = Math.min(1, Math.max(0, t))
  return minAu * (maxAu / minAu) ** clamped
}

export function fadeBetween(distanceAu: number, startAu: number, endAu: number) {
  if (distanceAu <= startAu) return 0
  if (distanceAu >= endAu) return 1
  const t = (distanceAu - startAu) / (endAu - startAu)
  return t * t * (3 - 2 * t)
}
