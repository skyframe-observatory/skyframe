import type { SurfaceReplayPhoto } from '../surfaceReplay'
import type { NeptuneMoonId } from '../../scene/bodies/neptuneSystem'
import records from './neptune-photos.json'

export type NeptunePhotoBody = 'neptune' | Extract<NeptuneMoonId, 'triton'>

export type NeptunePhoto = SurfaceReplayPhoto & {
  id: string
  body: NeptunePhotoBody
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

export const neptunePhotos: NeptunePhoto[] = records as NeptunePhoto[]
