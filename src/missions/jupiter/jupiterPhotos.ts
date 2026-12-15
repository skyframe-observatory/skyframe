import type { SurfaceReplayPhoto } from '../surfaceReplay'
import records from './jupiter-photos.json'

export type JupiterPhoto = SurfaceReplayPhoto & {
  id: string
  body: 'jupiter' | 'europa'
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

export const jupiterPhotos: JupiterPhoto[] = records as JupiterPhoto[]
export const galileoProbeEntry = {
  coordinates: [-4.4, 6.5] as const,
  time: '1995-12-07T22:04:44Z',
  source: 'https://science.nasa.gov/mission/galileo-jupiter-atmospheric-probe/',
}
