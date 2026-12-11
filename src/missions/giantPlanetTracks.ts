import { MathUtils, Vector3 } from 'three'
import { EARTH_RADIUS_KM, geocentricScenePosition } from '../scene/skyGeometry'
import jupiterArchive from './jupiter/jupiter-tracks.json'
import saturnArchive from './saturn/saturn-tracks.json'
import { isSaturnMoonId, saturnMoonRecord } from '../scene/bodies/saturnSystem'
import type { SolarSystemState } from '../scene/bodies/solarSystem'

const archive = { ...jupiterArchive, ...saturnArchive }

export type GiantPlanetTrackId = keyof typeof archive
export type GiantPlanetFlight = { id: GiantPlanetTrackId; name: string; label: string; kind: 'orbit' | 'flyby' | 'descent' }
export type GiantPlanetReplay = { flight: GiantPlanetFlight; elapsed: number; follow: boolean }

export function encounterCenter(id: GiantPlanetTrackId) {
  const prefix = id.split('-')[0]
  if (isSaturnMoonId(prefix)) return prefix
  return prefix === 'saturn' ? 'saturn' : 'jupiter'
}

export function encounterPlanet(id: GiantPlanetTrackId): 'jupiter' | 'saturn' {
  return encounterCenter(id) === 'jupiter' ? 'jupiter' : 'saturn'
}

export function encounterCenterName(id: GiantPlanetTrackId) {
  const body = encounterCenter(id)
  return isSaturnMoonId(body) ? saturnMoonRecord(body).name : body === 'saturn' ? 'Saturn' : 'Jupiter'
}

export function encounterPosition(id: GiantPlanetTrackId, system: SolarSystemState) {
  const body = encounterCenter(id)
  return isSaturnMoonId(body) ? system.saturnMoons[body] : system.planets[body].position
}

const probeModels = {
  juno: { file: 'jupiter/probes/juno.glb', meters: 20 },
  voyager: { file: 'jupiter/probes/voyager.glb', meters: 17 },
  cassini: { file: 'jupiter/probes/cassini.glb', meters: 18 },
  'new-horizons': { file: 'jupiter/probes/new-horizons.glb', meters: 3.5 },
  pioneer: { file: 'saturn/probes/pioneer.glb', meters: 6 },
  huygens: { file: 'saturn/probes/huygens.glb', meters: 2.7 },
}

export function probeModel(id: GiantPlanetTrackId) {
  if (id.includes('voyager')) return probeModels.voyager
  if (id.includes('cassini')) return probeModels.cassini
  if (id.includes('pioneer')) return probeModels.pioneer
  if (id.includes('huygens')) return probeModels.huygens
  return id === 'juno' ? probeModels.juno : probeModels['new-horizons']
}

export const probeSceneLength = (id: GiantPlanetTrackId) => probeModel(id).meters * 0.001 / EARTH_RADIUS_KM

export const trackFor = (id: GiantPlanetTrackId) => archive[id]
export const trackDuration = (id: GiantPlanetTrackId) => {
  const track = trackFor(id)
  return (track.samples.length - 1) * track.stepMs
}

export function encounterTrackPosition(id: GiantPlanetTrackId, elapsed: number) {
  const track = trackFor(id)
  const sample = MathUtils.clamp(elapsed / track.stepMs, 0, track.samples.length - 1)
  const index = Math.min(Math.floor(sample), track.samples.length - 2)
  const t = sample - index
  const a = track.samples[index]
  const b = track.samples[index + 1]
  const seconds = track.stepMs / 1000
  const t2 = t * t
  const t3 = t2 * t
  return geocentricScenePosition([0, 1, 2].map(axis =>
    (2 * t3 - 3 * t2 + 1) * a[axis] +
    (t3 - 2 * t2 + t) * seconds * a[axis + 3] +
    (-2 * t3 + 3 * t2) * b[axis] +
    (t3 - t2) * seconds * b[axis + 3],
  ))
}

export function encounterTrackFrame(id: GiantPlanetTrackId, center: Vector3, aspect: number, fov: number) {
  const track = trackFor(id)
  const extent = Math.max(...track.samples.map(sample => Math.hypot(...sample.slice(0, 3)))) / EARTH_RADIUS_KM
  const middle = track.samples[track.nearest]
  const normal = geocentricScenePosition(middle.slice(0, 3)).cross(geocentricScenePosition(middle.slice(3))).normalize()
  const verticalHalf = MathUtils.degToRad(fov / 2)
  const halfAngle = Math.min(verticalHalf, Math.atan(Math.tan(verticalHalf) * aspect))
  return center.clone().addScaledVector(normal, extent * 1.35 / Math.sin(halfAngle))
}
