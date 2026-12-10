import { MathUtils, Vector3 } from 'three'
import { EARTH_RADIUS_KM, skyDirection } from '../skyGeometry'
import { planetRadius, planets } from './planets'

export const marsMoons = {
  phobos: { name: 'Phobos', color: '#e6c2a8', radiusKm: 11.1, orbitKm: 9375, hours: 7.65, periodDays: 0.31891023, eccentricity: 0.015, inclination: 1.1, node: 169.2, periapsis: 216.3, mean: 189.7, pole: [317.7, 52.9], article: 'phobos-from-5800-kilometers-color' },
  deimos: { name: 'Deimos', color: '#cdbbd7', radiusKm: 6.2, orbitKm: 23457, hours: 30.3, periodDays: 1.2624407, eccentricity: 0.0003, inclination: 1.8, node: 54.3, periapsis: 0, mean: 205, pole: [316.6, 53.5], article: 'martian-moon-deimos-in-high-resolution' },
} as const

export type MarsMoonId = keyof typeof marsMoons
export const marsMoonIds = Object.keys(marsMoons) as MarsMoonId[]
export const isMarsMoonId = (id: string): id is MarsMoonId => Object.hasOwn(marsMoons, id)
export const marsMoonRadius = (id: MarsMoonId) => marsMoons[id].radiusKm / EARTH_RADIUS_KM

// JPL MAR099 mean elements, projected in each moon's local Laplace plane.
// The approximation uses a fixed node and apsis and is intended for scene context.
export function marsMoonOffset(id: MarsMoonId, date: Date) {
  const moon = marsMoons[id]
  const days = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86_400_000
  const mean = MathUtils.degToRad(MathUtils.euclideanModulo(moon.mean + days / moon.periodDays * 360, 360))
  const anom = mean + moon.eccentricity * Math.sin(mean)
  const x = moon.orbitKm * (Math.cos(anom) - moon.eccentricity)
  const y = moon.orbitKm * Math.sqrt(1 - moon.eccentricity ** 2) * Math.sin(anom)
  const pole = skyDirection(moon.pole[0], moon.pole[1])
  const node = skyDirection(moon.pole[0] + 90, 0).applyAxisAngle(pole, MathUtils.degToRad(moon.node))
  const orbitPole = pole.clone().applyAxisAngle(node, MathUtils.degToRad(moon.inclination))
  const periapsis = node.applyAxisAngle(orbitPole, MathUtils.degToRad(moon.periapsis))
  return periapsis.clone().multiplyScalar(x).addScaledVector(orbitPole.cross(periapsis), y).divideScalar(EARTH_RADIUS_KM)
}

export type MarsSite = readonly [longitude: number, latitude: number]

export function marsSurfacePoint([longitude, latitude]: MarsSite) {
  const point = skyDirection(longitude, latitude)
  const polarRatio = planets.mars.polarKm / planets.mars.km
  const surfaceRadius = planetRadius('mars') / Math.hypot(point.x, point.y / polarRatio, point.z)
  return point.multiplyScalar(surfaceRadius)
}

export function marsSiteVector(site: MarsSite, system: { planets: { mars: { position: Vector3; rotation: import('three').Quaternion } } }) {
  const mars = system.planets.mars
  return marsSurfacePoint(site).applyQuaternion(mars.rotation).add(mars.position)
}
