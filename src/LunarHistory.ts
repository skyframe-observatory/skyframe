import { GeoMoonState, KM_PER_AU } from 'astronomy-engine'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { EARTH_RADIUS_KM, frameBodies, geocentricScenePosition, skyDirection } from './skyGeometry'
import { moonRadius } from './solarSystem'
import type { SolarSystemState } from './solarSystem'
import type { Departure, Landing, LunarMission, Orbit } from './lunarMissions'

type Row = [epoch: number, x: number, y: number, z: number]
type Sample = { epoch: number; point: Vector3; moonRange: number }
export type FlightTrack = { segments: Sample[][]; samples: Sample[]; nearestMoon: number; extent: number }

export type LunarHistory =
  | { kind: 'track'; mission: LunarMission; track: FlightTrack; index: number; focusMoon?: boolean }
  | { kind: 'orbit'; mission: LunarMission; orbit: Orbit; epoch: number }
  | { kind: 'departure'; mission: LunarMission; departure: Departure; epoch: number }
  | { kind: 'site'; mission: LunarMission; site: Landing; epoch: number }
  | { kind: 'phase'; mission: LunarMission; phase: string; epoch: number }
  | { kind: 'polar'; mission: LunarMission; epoch: number }

export const historyEpoch = (view: LunarHistory) => view.kind === 'track' ? view.track.samples[view.index].epoch : view.epoch

export function historyViewLabel(view: LunarHistory) {
  switch (view.kind) {
    case 'track': return 'Recorded flight path'
    case 'departure': return 'Translunar injection position'
    case 'orbit': return view.orbit.label + ' shape'
    case 'site': return view.site.name
    case 'phase': return view.phase
    case 'polar': return 'South pole region'
  }
}

function lunarBasis(epoch: number) {
  const state = GeoMoonState(new Date(epoch))
  const along = new Vector3(state.x, state.z, -state.y)
  const velocity = new Vector3(state.vx, state.vz, -state.vy)
  const north = along.clone().cross(velocity).normalize()
  const lunarDistance = along.length()
  along.normalize()
  const east = north.clone().cross(along)
  const matrix = new Matrix4().makeBasis(along, north, east.negate())
  return { matrix, lunarDistance }
}

export function trackRotation(epoch: number) {
  return new Quaternion().setFromRotationMatrix(lunarBasis(epoch).matrix)
}

export async function loadFlightTrack(id: string, signal: AbortSignal): Promise<FlightTrack> {
  const response = await fetch(import.meta.env.BASE_URL + 'lunar-missions/' + id + '-track.json', { signal })
  if (!response.ok) throw new Error('Unable to load the archived flight track')
  const rows = await response.json() as Row[][]
  const segments = rows.map(segment => segment.map(([epoch, x, y, z]) => {
    const { matrix, lunarDistance } = lunarBasis(epoch)
    const earthDistance = lunarDistance * KM_PER_AU
    const point = new Vector3(x, z, -y).applyMatrix4(matrix.invert()).divideScalar(earthDistance)
    return { epoch, point, moonRange: Math.hypot(point.x - 1, point.y, point.z) * earthDistance }
  }))
  const samples = segments.flat()
  let nearestMoon = 0
  let extent = 1
  samples.forEach((sample, index) => {
    if (sample.moonRange < samples[nearestMoon].moonRange) nearestMoon = index
    extent = Math.max(extent, sample.point.length())
  })
  return { segments, samples, nearestMoon, extent }
}

export function siteDirection(site: Pick<Landing, 'lat' | 'lon'>, system: SolarSystemState) {
  return skyDirection(site.lon, site.lat).applyQuaternion(system.moonRotation)
}

export function departurePoint(departure: Departure, system: SolarSystemState) {
  const radius = 1 + departure.altitudeKm / EARTH_RADIUS_KM
  return skyDirection(departure.lon, departure.lat).applyQuaternion(system.earthRotation).multiplyScalar(radius)
}

export function orbitPoints(orbit: Orbit) {
  const radius = orbit.center === 'earth' ? 1 : moonRadius
  const near = radius + orbit.nearKm / EARTH_RADIUS_KM
  const far = radius + orbit.farKm / EARTH_RADIUS_KM
  const semimajor = (near + far) / 2
  const eccentricity = (far - near) / (far + near)
  const semiminor = semimajor * Math.sqrt(1 - eccentricity ** 2)
  const inclination = (orbit.inclination ?? 0) * Math.PI / 180
  const axis = new Vector3(1, 0, 0)
  return Array.from({ length: 181 }, (_, index) => {
    const angle = index * Math.PI / 90
    return new Vector3(semimajor * (Math.cos(angle) - eccentricity), 0, semiminor * Math.sin(angle))
      .applyAxisAngle(axis, inclination)
  })
}

export function focusLunarHistory(view: LunarHistory, system: SolarSystemState, aspect: number) {
  const earth = new Vector3()
  const sunward = system.sun.clone().normalize()
  if (view.kind === 'track' && view.focusMoon) {
    const point = view.track.samples[view.index].point.clone()
      .applyQuaternion(trackRotation(historyEpoch(view))).multiplyScalar(system.moon.length())
    const framed = frameBodies([system.moon, point], aspect, 39, moonRadius * 1.6)
    return { ...framed, minDistance: moonRadius * 1.08 }
  }
  if (view.kind === 'track' || view.kind === 'departure' || view.kind === 'phase') {
    const extent = view.kind === 'track' ? view.track.extent : 1
    const beyondMoon = system.moon.clone().multiplyScalar(extent)
    const framed = frameBodies([earth, beyondMoon], aspect, 39, system.moon.length() * 0.25)
    return { ...framed, minDistance: 1.1 }
  }
  if (view.kind === 'orbit') {
    const lunar = view.orbit.center === 'moon'
    const target = lunar ? system.moon : earth
    const radius = lunar ? moonRadius : 1
    const outer = radius + view.orbit.farKm / EARTH_RADIUS_KM
    const direction = sunward.add(new Vector3(0, 0.55, 0)).setLength(outer * 3.8)
    return { target, camera: target.clone().add(direction), minDistance: radius * 1.08 }
  }
  const direction = siteDirection(view.kind === 'site' ? view.site : { lat: -89.5, lon: 0 }, system)
  return {
    target: system.moon,
    camera: system.moon.clone().addScaledVector(direction, moonRadius * (view.kind === 'site' ? 1.16 : 2.6)),
    minDistance: moonRadius * 1.08,
  }
}
