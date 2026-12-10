import { observations } from '../telescopes/observation'
import type { Observation } from '../telescopes/observation'
import { issPhotos } from '../telescopes/issPhotos'
import type { EarthPhoto, MoonPhoto } from './BodyMission'
import photos from './solar-photos.json'

type ReplayLink =
  | { kind: 'observation'; observation: Observation; visitIndex: number | null }
  | { kind: 'earth' | 'iss'; photo: EarthPhoto }
  | { kind: 'moon'; photo: MoonPhoto }

export function resolveReplayLink(hash: string): { replay: ReplayLink | null; message?: string } {
  const params = new URLSearchParams(hash.slice(1))
  const id = params.get('replay')
  if (id === null) return { replay: null }

  const observation = observations.find(item => item.id === id)
  if (observation) {
    const visit = params.get('visit')
    const index = visit === null ? -1 : observation.visits.findIndex(item => item.id === visit)
    return {
      replay: { kind: 'observation', observation, visitIndex: index < 0 ? null : index },
      message: visit !== null && index < 0 ? 'That exposure is unavailable. Showing the full image.' : undefined,
    }
  }

  const stationPhoto = issPhotos.find(photo => photo.file === id)
  if (stationPhoto) return { replay: { kind: 'iss', photo: stationPhoto } }
  const earthPhoto = photos.earth.find(photo => photo.file === id)
  if (earthPhoto) return { replay: { kind: 'earth', photo: earthPhoto } }
  const moonPhoto = photos.moon.find(photo => photo.file === id)
  if (moonPhoto) return { replay: { kind: 'moon', photo: moonPhoto } }
  return { replay: null, message: 'That replay is unavailable.' }
}

export function replayHash(id: string, visitId?: string) {
  const params = new URLSearchParams({ replay: id })
  if (visitId) params.set('visit', visitId)
  return '#' + params.toString()
}
