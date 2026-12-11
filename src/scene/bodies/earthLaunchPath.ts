import { MathUtils, Vector3 } from 'three'
import { solarSystemAt } from './solarSystem'
import { EARTH_RADIUS_KM, skyDirection } from '../skyGeometry'

export const earthLaunchDuration = 24_000
export const earthLaunchEpoch = Date.parse('2018-02-06T20:45:00Z')
export const earthLaunchPad = skyDirection(-80.6041, 28.6082)
export const earthLaunchPadSource = 'https://www.spacex.com/assets/media/falcon-users-guide-2025-05-09.pdf#page=70'

const ascentEnd = 0.42
const ascentSeconds = 8 * 60 + 31
const initialOrbitKm = 185
const launchRotation = solarSystemAt(new Date(earthLaunchEpoch)).earthRotation
const atLiftoff = earthLaunchPad.clone().applyQuaternion(launchRotation)
const north = new Vector3(0, 1, 0).applyQuaternion(launchRotation)
const east = north.clone().cross(atLiftoff).normalize()
const orbitNormal = atLiftoff.clone().cross(east).normalize()
const ascentAngle = 0.34
const orbitArc = 1.14

export type EarthLaunchReplay = { progress: number; follow: boolean }

export function earthLaunchTime(progress: number) {
  const seconds = progress < ascentEnd ? ascentSeconds * progress / ascentEnd
    : ascentSeconds + (progress - ascentEnd) / (1 - ascentEnd) * 950
  return earthLaunchEpoch + Math.round(seconds * 1000)
}

export function earthLaunchPhase(progress: number) {
  if (progress >= ascentEnd) return 'Earth parking orbit'
  const elapsed = (earthLaunchTime(progress) - earthLaunchEpoch) / 1000
  if (elapsed >= 229) return 'Fairing jettison and upper-stage burn'
  if (elapsed >= 187) return 'Upper stage separates'
  if (elapsed >= 153) return 'Side boosters separate'
  return 'Liftoff and ascent'
}

export function earthLaunchPosition(progress: number) {
  const ascent = Math.min(1, progress / ascentEnd)
  const orbit = Math.max(0, (progress - ascentEnd) / (1 - ascentEnd))
  const angle = ascentAngle * ascent ** 2.1 + orbitArc * orbit
  const altitude = initialOrbitKm * MathUtils.smoothstep(ascent, 0, 1) + 12 * orbit
  return atLiftoff.clone().applyAxisAngle(orbitNormal, angle).multiplyScalar(1 + altitude / EARTH_RADIUS_KM)
}

export function earthLaunchHeading(progress: number, position: Vector3) {
  const radial = position.clone().normalize()
  const tangent = orbitNormal.clone().cross(radial).normalize()
  return radial.lerp(tangent, MathUtils.smoothstep(progress, 0.015, ascentEnd)).normalize()
}

export function earthLaunchCamera(progress: number, aspect: number, follow: boolean) {
  const position = earthLaunchPosition(follow ? progress : 0.68)
  const outward = position.clone().normalize()
  const tangent = orbitNormal.clone().cross(outward).normalize()
  const target = follow ? position : position.clone().multiplyScalar(0.12)
  const angle = Math.atan(Math.tan(MathUtils.degToRad(39 / 2)) * Math.min(1, aspect))
  const distance = follow ? MathUtils.lerp(0.045, 0.15, MathUtils.smoothstep(progress, 0.09, 0.63)) : 1.2 / Math.sin(angle)
  const camera = outward.addScaledVector(tangent, -0.42).addScaledVector(orbitNormal, 0.29)
    .setLength(distance).add(target)
  return { target, camera }
}
