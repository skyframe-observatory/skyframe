import { Vector3 } from 'three'
import { bodyScenePose } from './bodies/bodyPose'
import { isJupiterMoonId, jupiterMoonRadius } from './bodies/jupiterSystem'
import { isNeptuneMoonId, neptuneMoonRadius } from './bodies/neptuneSystem'
import { isPlanetId, planetRadius, planets } from './bodies/planets'
import { isPlutoMoonId, plutoMoonRadius } from './bodies/plutoSystem'
import { isSaturnMoonId, saturnMoonRadius } from './bodies/saturnSystem'
import { moonRadius } from './bodies/solarSystem'
import type { SolarSystemState } from './bodies/solarSystem'
import { isUranusMoonId, uranusMoonRadius } from './bodies/uranusSystem'
import { EARTH_RADIUS_KM, skyDirection } from './skyGeometry'

export const surfaceBodies = [
  'mercury', 'venus', 'moon', 'mars',
  'io', 'europa', 'ganymede', 'callisto',
  'mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus',
  'miranda', 'ariel', 'umbriel', 'titania', 'oberon',
  'triton', 'pluto', 'charon',
] as const

export type SurfaceBody = typeof surfaceBodies[number]

export function isSurfaceBody(id: string): id is SurfaceBody {
  return (surfaceBodies as readonly string[]).includes(id)
}

export function surfaceRadiusKm(body: SurfaceBody) {
  const radius = body === 'moon' ? moonRadius
    : isPlanetId(body) ? planetRadius(body)
    : isJupiterMoonId(body) ? jupiterMoonRadius(body)
    : isSaturnMoonId(body) ? saturnMoonRadius(body)
    : isUranusMoonId(body) ? uranusMoonRadius(body)
    : isNeptuneMoonId(body) ? neptuneMoonRadius(body)
    : isPlutoMoonId(body) ? plutoMoonRadius(body) : 1
  return radius * EARTH_RADIUS_KM
}

export type SurfacePoint = { body: SurfaceBody; lat: number; lon: number; sizeKm?: number }

// The Mimas model keeps its long axis toward Saturn, and its Herschel crater sits this far east of the true longitude.
const labelTurn: Partial<Record<SurfaceBody, number>> = { mimas: 87 }

/** Offset from the body's center to a surface point, in the body's own frame. */
export function surfaceLocal(body: SurfaceBody, lon: number, lat: number, radius: number) {
  const point = skyDirection(lon + (labelTurn[body] ?? 0), lat)
  if (isPlanetId(body)) {
    const polarRatio = planets[body].polarKm / planets[body].km
    return point.multiplyScalar(radius / Math.hypot(point.x, point.y / polarRatio, point.z))
  }
  return point.multiplyScalar(radius)
}

export function surfacePosition(point: SurfacePoint, system: SolarSystemState) {
  const pose = bodyScenePose(point.body, system)!
  return surfaceLocal(point.body, point.lon, point.lat, pose.radius).applyQuaternion(pose.rotation).add(pose.position)
}

/** Whether a surface point faces away from the Sun. */
export function surfaceInShadow(point: SurfacePoint, system: SolarSystemState) {
  const pose = bodyScenePose(point.body, system)!
  const normal = surfaceLocal(point.body, point.lon, point.lat, pose.radius).applyQuaternion(pose.rotation).normalize()
  return normal.dot(system.sun.clone().sub(pose.position).normalize()) < 0.15
}

/** Points around a circle on the surface, in the body's own frame. */
export function surfaceCircle(point: SurfacePoint, angularRadius: number, radius: number, steps = 96) {
  const center = skyDirection(point.lon + (labelTurn[point.body] ?? 0), point.lat)
  const side = new Vector3(0, 1, 0).cross(center)
  if (side.lengthSq() < 1e-8) side.set(1, 0, 0)
  side.normalize()
  const north = center.clone().cross(side)
  const polarRatio = isPlanetId(point.body) ? planets[point.body].polarKm / planets[point.body].km : 1
  return Array.from({ length: steps }, (_, index) => {
    const angle = index / steps * Math.PI * 2
    const direction = center.clone().multiplyScalar(Math.cos(angularRadius))
      .addScaledVector(side, Math.sin(angularRadius) * Math.cos(angle))
      .addScaledVector(north, Math.sin(angularRadius) * Math.sin(angle))
    return direction.multiplyScalar(radius * 1.004 / Math.hypot(direction.x, direction.y / polarRatio, direction.z))
  })
}
