import type { SurfaceReplayPhoto } from '../surfaceReplay'
import type { PlutoMoonId } from '../../scene/bodies/plutoSystem'
import records from './pluto-photos.json'

export type PlutoPhotoBody = 'pluto' | Extract<PlutoMoonId, 'charon'>

export type PlutoPhoto = SurfaceReplayPhoto & {
  id: string
  body: PlutoPhotoBody
  mission: string
  instrument: string
  title: string
  file: string
  alt: string
  date: string
  caption: string
  credit: string
  source: string
  archive: string
  notes: string
  moonOffsetKm?: number[]
}

export const plutoPhotos: PlutoPhoto[] = records as PlutoPhoto[]
