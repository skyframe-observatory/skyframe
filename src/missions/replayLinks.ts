import { observations } from '../telescopes/observation'
import type { Observation } from '../telescopes/observation'
import { telescopeGalleryImages } from '../telescopes/telescopeGallery'
import type { TelescopeImage } from '../telescopes/telescopeGallery'
import { issPhotos } from '../telescopes/issPhotos'
import type { EarthPhoto, MoonPhoto } from './BodyMission'
import photos from './solar-photos.json'
import { jupiterPhotos } from './jupiter/jupiterPhotos'
import type { JupiterPhoto } from './jupiter/jupiterPhotos'
import { saturnPhotos } from './saturn/saturnPhotos'
import type { SaturnPhoto } from './saturn/saturnPhotos'
import { uranusPhotos } from './uranus/uranusPhotos'
import type { UranusPhoto } from './uranus/uranusPhotos'
import { neptunePhotos } from './neptune/neptunePhotos'
import type { NeptunePhoto } from './neptune/neptunePhotos'
import { plutoPhotos } from './pluto/plutoPhotos'
import type { PlutoPhoto } from './pluto/plutoPhotos'
import { mercuryPhotoById } from './mercury/mercuryPhotos'
import type { MercuryPhoto } from './mercury/mercuryPhotos'
import { venusPhotoById } from './venus/venusPhotos'
import type { VenusPhoto } from './venus/venusPhotos'
import { marsPhotoById } from './mars/marsPhotos'
import type { MarsPhoto } from './mars/marsPhotos'
import { earthObservationPhotoById } from './earth/earthPhotos'
import type { EarthObservationPhoto } from './earth/earthPhotos'

type ReplayLink =
  | { kind: 'observation'; observation: Observation; visitIndex: number | null }
  | { kind: 'telescope-image'; photo: TelescopeImage }
  | { kind: 'earth' | 'iss'; photo: EarthPhoto }
  | { kind: 'earth-observation'; photo: EarthObservationPhoto }
  | { kind: 'moon'; photo: MoonPhoto }
  | { kind: 'jupiter'; photo: JupiterPhoto }
  | { kind: 'saturn'; photo: SaturnPhoto }
  | { kind: 'uranus'; photo: UranusPhoto }
  | { kind: 'neptune'; photo: NeptunePhoto }
  | { kind: 'pluto'; photo: PlutoPhoto }
  | { kind: 'mercury'; photo: MercuryPhoto }
  | { kind: 'venus'; photo: VenusPhoto }
  | { kind: 'mars'; photo: MarsPhoto }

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

  const galleryPhoto = telescopeGalleryImages.find(photo => photo.id === id)
  if (galleryPhoto) return { replay: { kind: 'telescope-image', photo: galleryPhoto } }

  const stationPhoto = issPhotos.find(photo => photo.file === id)
  if (stationPhoto) return { replay: { kind: 'iss', photo: stationPhoto } }
  const earthPhoto = photos.earth.find(photo => photo.file === id)
  if (earthPhoto) return { replay: { kind: 'earth', photo: earthPhoto } }
  const moonPhoto = photos.moon.find(photo => photo.file === id)
  if (moonPhoto) return { replay: { kind: 'moon', photo: moonPhoto } }
  const jupiterPhoto = jupiterPhotos.find(photo => photo.id === id)
  if (jupiterPhoto) return { replay: { kind: 'jupiter', photo: jupiterPhoto } }
  const saturnPhoto = saturnPhotos.find(photo => photo.id === id)
  if (saturnPhoto) return { replay: { kind: 'saturn', photo: saturnPhoto } }
  const uranusPhoto = uranusPhotos.find(photo => photo.id === id)
  if (uranusPhoto) return { replay: { kind: 'uranus', photo: uranusPhoto } }
  const neptunePhoto = neptunePhotos.find(photo => photo.id === id)
  if (neptunePhoto) return { replay: { kind: 'neptune', photo: neptunePhoto } }
  const plutoPhoto = plutoPhotos.find(photo => photo.id === id)
  if (plutoPhoto) return { replay: { kind: 'pluto', photo: plutoPhoto } }
  if (Object.hasOwn(earthObservationPhotoById, id)) return { replay: { kind: 'earth-observation', photo: earthObservationPhotoById[id] } }
  if (Object.hasOwn(mercuryPhotoById, id)) return { replay: { kind: 'mercury', photo: mercuryPhotoById[id] } }
  if (Object.hasOwn(venusPhotoById, id)) return { replay: { kind: 'venus', photo: venusPhotoById[id] } }
  if (Object.hasOwn(marsPhotoById, id)) return { replay: { kind: 'mars', photo: marsPhotoById[id] } }
  return { replay: null, message: 'That replay is unavailable.' }
}

export function replayHash(id: string, visitId?: string) {
  const params = new URLSearchParams({ replay: id })
  if (visitId) params.set('visit', visitId)
  return '#' + params.toString()
}
