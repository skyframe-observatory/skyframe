import type { SurfaceReplayPhoto } from '../surfaceReplay'
import type { SaturnMoonId } from '../../scene/bodies/saturnSystem'
import records from './saturn-photos.json'

export type SaturnPhotoBody = 'saturn' | Extract<SaturnMoonId, 'enceladus' | 'titan'>

export type SaturnPhoto = SurfaceReplayPhoto & {
  id: string
  body: SaturnPhotoBody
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

export const saturnPhotos: SaturnPhoto[] = records as SaturnPhoto[]

export const cassiniFinaleEntry = {
  coordinates: [-53, 9.4] as const,
  time: '2017-09-15T10:31:00Z',
  source: 'https://science.nasa.gov/resource/impact-site-infrared-image/',
}
