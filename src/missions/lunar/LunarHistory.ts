import { GeoMoonState, KM_PER_AU } from 'astronomy-engine'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { EARTH_RADIUS_KM, frameBodies, geocentricScenePosition, skyDirection } from '../../scene/skyGeometry'
import { moonRadius } from '../../scene/bodies/solarSystem'
import type { SolarSystemState } from '../../scene/bodies/solarSystem'
import type { Departure, Landing, LunarMission, Orbit } from './lunarMissions'

type Row = [epoch: number, x: number, y: number, z: number]
type Sample = { epoch: number; segment: number; point: Vector3; moonRange: number }
export type FlightTrack = { segments: Sample[][]; samples: Sample[]; nearestMoon: number; extent: number }

export type LunarHistory =
  | { kind: 'track'; mission: LunarMission; track: FlightTrack; index: number; focusMoon?: boolean; elapsed?: number; follow?: boolean }
  | { kind: 'orbit'; mission: LunarMission; orbit: Orbit; epoch: number; elapsed?: number; follow?: boolean }
  | { kind: 'departure'; mission: LunarMission; departure: Departure; epoch: number }
  | { kind: 'site'; mission: LunarMission; site: Landing; epoch: number }
  | { kind: 'phase'; mission: LunarMission; phase: string; epoch: number }
  | { kind: 'polar'; mission: LunarMission; epoch: number }

export type PlayableHistory = Extract<LunarHistory, { kind: 'track' | 'orbit' }>

export function isPlayable(view: LunarHistory | null): view is PlayableHistory {
  return view?.kind === 'track' || view?.kind === 'orbit'
}

export function historyEpoch(view: LunarHistory) {
  if (view.kind === 'track') {
    return view.elapsed === undefined ? view.track.samples[view.index].epoch
      : view.track.samples[0].epoch + view.elapsed
  }
  return view.epoch + (view.kind === 'orbit' ? view.elapsed ?? 0 : 0)
}

export function playbackElapsed(view: PlayableHistory) {
  return view.kind === 'track' ? historyEpoch(view) - view.track.samples[0].epoch : view.elapsed ?? 0
}

export function playbackDuration(view: PlayableHistory) {
  if (view.kind === 'track') return view.track.samples.at(-1)!.epoch - view.track.samples[0].epoch
  const radiusKm = (view.orbit.center === 'earth' ? 1 : moonRadius) * EARTH_RADIUS_KM
  const semimajor = radiusKm + (view.orbit.nearKm + view.orbit.farKm) / 2
  const gravity = view.orbit.center === 'earth' ? 398600.44 : 4902.8
  return Math.round(2000 * Math.PI * Math.sqrt(semimajor ** 3 / gravity))
}

export function seekPlayback(view: PlayableHistory, elapsed: number): PlayableHistory {
  elapsed = Math.round(Math.max(0, Math.min(playbackDuration(view), elapsed)))
  if (view.kind === 'orbit') return { ...view, elapsed }
  const samples = view.track.samples
  const epoch = samples[0].epoch + elapsed
  let low = 0
  let high = samples.length - 1
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if (samples[middle].epoch <= epoch) low = middle
    else high = middle - 1
  }
  return { ...view, index: low, elapsed }
}

export function trackPoint(view: Extract<PlayableHistory, { kind: 'track' }>) {
  const sample = view.track.samples[view.index]
  const next = view.track.samples[view.index + 1]
  const point = sample.point.clone()
  if (next && sample.segment === next.segment && next.epoch > sample.epoch) {
    point.lerp(next.point, (historyEpoch(view) - sample.epoch) / (next.epoch - sample.epoch))
  }
  return point
}

export function spacecraftPosition(view: PlayableHistory, system: SolarSystemState) {
  if (view.kind === 'track') {
    return trackPoint(view).applyQuaternion(trackRotation(historyEpoch(view))).multiplyScalar(system.moon.length())
  }
  const radius = view.orbit.center === 'earth' ? 1 : moonRadius
  const near = radius + view.orbit.nearKm / EARTH_RADIUS_KM
  const far = radius + view.orbit.farKm / EARTH_RADIUS_KM
  const eccentricity = (far - near) / (far + near)
  const meanAnomaly = 2 * Math.PI * playbackElapsed(view) / playbackDuration(view)
  let anomaly = meanAnomaly
  for (let i = 0; i < 8; i++) {
    anomaly -= (anomaly - eccentricity * Math.sin(anomaly) - meanAnomaly) / (1 - eccentricity * Math.cos(anomaly))
  }
  const point = orbitPoint(view.orbit, anomaly)
  return view.orbit.center === 'moon' ? point.applyQuaternion(system.moonRotation).add(system.moon) : point
}

export function historyViewLabel(view: LunarHistory) {
  switch (view.kind) {
    case 'track': return 'Recorded flight path'
    case 'departure': return 'Translunar injection position'
    case 'orbit': return view.orbit.label + ' shape'
    case 'site': return view.site.name
    case 'phase': return view.phase + (milestoneOrbit(view) ? ' (illustrated)' : '')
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
  const segments = rows.map((segment, segmentIndex) => segment.map(([epoch, x, y, z]) => {
    const { matrix, lunarDistance } = lunarBasis(epoch)
    const earthDistance = lunarDistance * KM_PER_AU
    const point = new Vector3(x, z, -y).applyMatrix4(matrix.invert()).divideScalar(earthDistance)
    return { epoch, segment: segmentIndex, point, moonRange: Math.hypot(point.x - 1, point.y, point.z) * earthDistance }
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

function orbitPoint(orbit: Orbit, angle: number) {
  const radius = orbit.center === 'earth' ? 1 : moonRadius
  const near = radius + orbit.nearKm / EARTH_RADIUS_KM
  const far = radius + orbit.farKm / EARTH_RADIUS_KM
  const semimajor = (near + far) / 2
  const eccentricity = (far - near) / (far + near)
  const semiminor = semimajor * Math.sqrt(1 - eccentricity ** 2)
  const inclination = (orbit.inclination ?? 0) * Math.PI / 180
  const axis = new Vector3(1, 0, 0)
  return new Vector3(semimajor * (Math.cos(angle) - eccentricity), 0, semiminor * Math.sin(angle))
    .applyAxisAngle(axis, inclination)
}

export function orbitPoints(orbit: Orbit) {
  return Array.from({ length: 181 }, (_, index) => orbitPoint(orbit, index * Math.PI / 90))
}

export function milestoneOrbit(view: Extract<LunarHistory, { kind: 'departure' | 'phase' }>) {
  const orbits = view.mission.orbits ?? []
  if (view.kind === 'departure') return orbits.find(orbit => orbit.center === 'earth')
  const lunarOrbits = orbits.filter(orbit => orbit.center === 'moon')
  return view.phase === 'Return burn' ? lunarOrbits.at(-1) : lunarOrbits[0]
}

export function illustrativeMilestone(view: Extract<LunarHistory, { kind: 'phase' }>) {
  const orbit = milestoneOrbit(view)
  if (!orbit) return null
  const preview = { kind: 'orbit', mission: view.mission, orbit, epoch: view.epoch } as const
  return { ...preview, elapsed: view.phase === 'Return burn' ? playbackDuration(preview) / 2 : 0 }
}

export function focusLunarHistory(view: LunarHistory, system: SolarSystemState, aspect: number) {
  const earth = new Vector3()
  const sunward = system.sun.clone().normalize()
  if (isPlayable(view) && view.follow) {
    const target = spacecraftPosition(view, system)
    const primary = view.kind === 'orbit' && view.orbit.center === 'earth' ? earth : system.moon
    const offset = target.clone().sub(primary).normalize().add(new Vector3(0.16, 0.28, 0.21)).setLength(0.024)
    return { target, camera: target.clone().add(offset), minDistance: 0.009 }
  }
  if (view.kind === 'track' && view.focusMoon) {
    const point = spacecraftPosition(view, system)
    const framed = frameBodies([system.moon, point], aspect, 39, moonRadius * 1.6)
    return { ...framed, minDistance: moonRadius * 1.08 }
  }
  if (view.kind === 'departure' || view.kind === 'phase') {
    const preview = view.kind === 'phase' ? illustrativeMilestone(view) : null
    const center = view.kind === 'departure' ? earth : system.moon
    const radius = view.kind === 'departure' ? 1 : moonRadius
    const point = view.kind === 'departure' ? departurePoint(view.departure, system)
      : preview ? spacecraftPosition(preview, system) : center
    const direction = point.clone().sub(center).normalize().add(new Vector3(0, 0.48, 0))
    if (point === center) direction.copy(sunward)
    const outer = radius + (milestoneOrbit(view)?.farKm ?? 0) / EARTH_RADIUS_KM
    return {
      target: center,
      camera: center.clone().add(direction.setLength(outer * 4.5)),
      minDistance: radius * 1.08,
    }
  }
  if (view.kind === 'track') {
    const beyondMoon = system.moon.clone().multiplyScalar(view.track.extent)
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
