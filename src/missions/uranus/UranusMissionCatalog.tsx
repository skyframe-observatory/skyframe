import OuterSystemMissionCatalog from '../OuterSystemMissionCatalog'
import type { CraftId } from '../craftModels'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import type { UranusMoonId } from '../../scene/bodies/uranusSystem'
import { uranusEncounters, uranusMissions, uranusMoonPhotos, uranusVoyagerGallery } from './uranusMissions'
import { uranusPhotos } from './uranusPhotos'
import type { UranusPhoto } from './uranusPhotos'

export { EncounterImage as UranusImage } from '../OuterSystemMissionCatalog'

const voyager = {
  missionId: 'voyager-2', name: 'Voyager 2', modelSource: 'https://science.nasa.gov/resource/voyager-3d-model/',
  encounters: uranusEncounters, moonPhotos: uranusMoonPhotos, portraits: uranusVoyagerGallery,
  planetPhotoIds: ['uranus-voyager-portrait', 'uranus-voyager-true-false', 'uranus-voyager-ring-plane', 'uranus-epsilon-color', 'pia00143'],
}

export default function UranusMissionCatalog({ moon, initialSelection, onFlight, onPhoto, onInspectCraft }: {
  moon?: UranusMoonId
  initialSelection?: string
  onFlight: (flight: GiantPlanetFlight) => void
  onPhoto: (photo: UranusPhoto) => void
  onInspectCraft?: (id: CraftId) => void
}) {
  return <OuterSystemMissionCatalog
    planet="uranus"
    missions={uranusMissions}
    flyby={voyager}
    moon={moon}
    initialSelection={initialSelection}
    onFlight={onFlight}
    framedPhotos={uranusPhotos}
    onPhoto={photo => {
      const match = uranusPhotos.find(item => item.id === photo.id)
      if (match) onPhoto(match)
    }}
    onInspectCraft={onInspectCraft}
  />
}
