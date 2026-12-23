import { MathUtils, Vector3 } from 'three'
import { EARTH_RADIUS_KM, geocentricScenePosition } from '../../scene/skyGeometry'
import { lazyDataset, useDataset } from '../../lazyDataset'
import type archive from './mercury-tracks.json'

type Archive = typeof archive
export type MercuryTrackId = keyof Archive
type MercuryTrack = Archive[MercuryTrackId]

export type MercuryFlight = { id: MercuryTrackId; name: string; label: string; kind: 'orbit' | 'flyby' | 'cruise' }
export type MercuryReplay = { flight: MercuryFlight; elapsed: number; follow: boolean }

// About 0.16 MB of Mercury encounter vectors, so the file loads as its own chunk. Until it arrives,
// tracks are empty: durations are zero and positions sit at the origin.
export const mercuryTrackArchive = lazyDataset(() => import('./mercury-tracks.json').then(module => module.default as Archive))
export const useMercuryTracks = () => useDataset(mercuryTrackArchive)
export const mercuryTracksReady = () => mercuryTrackArchive.get() !== null

const emptyTrack = { target: 0, solution: '', start: 0, stepMs: 1, nearest: 0, samples: [] as number[][] } as unknown as MercuryTrack
export const trackFor = (id: MercuryTrackId) => mercuryTrackArchive.get()?.[id] ?? emptyTrack
export const trackDuration = (id: MercuryTrackId) => {
  const track = trackFor(id)
  return Math.max(0, track.samples.length - 1) * track.stepMs
}

const probeModels = {
  messenger: { file: 'mercury/probes/messenger.glb', meters: 6 },
} as const

export function mercuryProbeModel(id: MercuryTrackId) {
  if (id.startsWith('messenger-')) return probeModels.messenger
  return null
}

export const mercuryProbeSceneLength = (id: MercuryTrackId) => {
  const model = mercuryProbeModel(id)
  return model ? model.meters * 0.001 / EARTH_RADIUS_KM : 0.002 / EARTH_RADIUS_KM
}

export function mercuryTrackPosition(id: MercuryTrackId, elapsed: number) {
  const track = trackFor(id)
  if (track.samples.length < 2) return new Vector3()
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

export function mercuryTrackFrame(id: MercuryTrackId, center: Vector3, aspect: number, fov: number) {
  const track = trackFor(id)
  if (track.samples.length < 2) return center.clone().add(new Vector3(0, 0, 8))
  const extent = Math.max(...track.samples.map(sample => Math.hypot(...sample.slice(0, 3)))) / EARTH_RADIUS_KM
  const middle = track.samples[track.nearest]
  const normal = geocentricScenePosition(middle.slice(0, 3)).cross(geocentricScenePosition(middle.slice(3))).normalize()
  const verticalHalf = MathUtils.degToRad(fov / 2)
  const halfAngle = Math.min(verticalHalf, Math.atan(Math.tan(verticalHalf) * aspect))
  return center.clone().addScaledVector(normal, extent * 1.18 / Math.sin(halfAngle))
}
