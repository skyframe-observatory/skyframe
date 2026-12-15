import type { SurfaceReplayPhoto } from '../surfaceReplay'
import type { UranusMoonId } from '../../scene/bodies/uranusSystem'
import records from './uranus-photos.json'

export type UranusPhotoBody = 'uranus' | Extract<UranusMoonId, 'miranda'>

export type UranusPhoto = SurfaceReplayPhoto & {
  id: string
  body: UranusPhotoBody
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

export const uranusPhotos: UranusPhoto[] = records as UranusPhoto[]
