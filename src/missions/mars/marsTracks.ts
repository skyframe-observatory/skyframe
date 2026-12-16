import { MathUtils, Vector3 } from 'three'
import { EARTH_RADIUS_KM, geocentricScenePosition } from '../../scene/skyGeometry'
import archive from './mars-tracks.json'

export type MarsTrackId = keyof typeof archive
export type MarsFlight = { id: MarsTrackId; name: string; label: string; kind: 'orbit' | 'flyby' | 'approach' }
export type MarsReplay = { flight: MarsFlight; elapsed: number; follow: boolean }
export const trackFor = (id: MarsTrackId) => archive[id]
export const trackDuration = (id: MarsTrackId) => {
  const track = trackFor(id)
  return (track.samples.length - 1) * track.stepMs
}

const probeModels: Partial<Record<MarsTrackId, { file: string; meters: number; source: string }>> = {
  'perseverance-arrival': { file: 'mars/probes/perseverance.glb', meters: 3, source: 'https://science.nasa.gov/3d-resources/mars-2020-perseverance-rover/' },
  'curiosity-arrival': { file: 'mars/probes/curiosity.glb', meters: 3, source: 'https://science.nasa.gov/resource/curiosity-rover-3d-model/' },
  maven: { file: 'mars/probes/maven.glb', meters: 11.4, source: 'https://science.nasa.gov/3d-resources/mars-atmosphere-and-volatile-evolution-maven-b/' },
  mro: { file: 'mars/probes/mro.glb', meters: 15, source: 'https://science.nasa.gov/3d-resources/' },
  odyssey: { file: 'mars/probes/odyssey.glb', meters: 6.5, source: 'https://science.nasa.gov/3d-resources/' },
  dawn: { file: 'mars/probes/dawn.glb', meters: 20, source: 'https://science.nasa.gov/3d-resources/dawn/' },
  rosetta: { file: 'mars/probes/rosetta.glb', meters: 32, source: 'https://science.nasa.gov/3d-resources/rosetta/' },
}

export function marsProbeModel(id: MarsTrackId) {
  return probeModels[id]
}

export const marsProbeSceneLength = (id: MarsTrackId) => {
  const model = marsProbeModel(id)
  return model ? model.meters * 0.001 / EARTH_RADIUS_KM : 0
}

export function marsTrackPosition(id: MarsTrackId, elapsed: number) {
  const track = trackFor(id)
  const sample = MathUtils.clamp(elapsed / track.stepMs, 0, track.samples.length - 1)
  const index = Math.min(Math.floor(sample), track.samples.length - 2)
  const t = sample - index
  const a = track.samples[index]
  const b = track.samples[index + 1]
  const seconds = track.stepMs / 1000
  // Cubic Hermite interpolation uses archived velocities through pericenter.
  const t2 = t * t
  const t3 = t2 * t
  return geocentricScenePosition([0, 1, 2].map(axis =>
    (2 * t3 - 3 * t2 + 1) * a[axis] +
    (t3 - 2 * t2 + t) * seconds * a[axis + 3] +
    (-2 * t3 + 3 * t2) * b[axis] +
    (t3 - t2) * seconds * b[axis + 3],
  ))
}

export function marsTrackFrame(id: MarsTrackId, center: Vector3, aspect: number, fov: number) {
  const track = trackFor(id)
  const extent = Math.max(...track.samples.map(sample => Math.hypot(...sample.slice(0, 3)))) / EARTH_RADIUS_KM
  const middle = track.samples[track.nearest]
  const normal = geocentricScenePosition(middle.slice(0, 3)).cross(geocentricScenePosition(middle.slice(3))).normalize()
  const verticalHalf = MathUtils.degToRad(fov / 2)
  const halfAngle = Math.min(verticalHalf, Math.atan(Math.tan(verticalHalf) * aspect))
  return center.clone().addScaledVector(normal, extent * 1.18 / Math.sin(halfAngle))
}
