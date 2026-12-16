import OuterSystemMissionCatalog from '../OuterSystemMissionCatalog'
import type { CraftId } from '../craftModels'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import type { NeptuneMoonId } from '../../scene/bodies/neptuneSystem'
import { neptuneEncounters, neptuneMissions, neptuneMoonPhotos, neptuneVoyagerGallery } from './neptuneMissions'
import { neptunePhotos } from './neptunePhotos'
import type { NeptunePhoto } from './neptunePhotos'

const voyager = {
  missionId: 'voyager-2', name: 'Voyager 2', modelSource: 'https://science.nasa.gov/resource/voyager-3d-model/',
  encounters: neptuneEncounters,
  moonPhotos: neptuneMoonPhotos,
  portraits: neptuneVoyagerGallery,
  planetPhotoIds: [
    'neptune-voyager-portrait', 'neptune-closest', 'neptune-spot-detail', 'neptune-clouds',
    'neptune-entire-ring-system', 'neptune-ring-arcs', 'neptune-crescents',
  ],
}

export default function NeptuneMissionCatalog({ moon, initialSelection, onFlight, onPhoto, onInspectCraft }: {
  moon?: NeptuneMoonId
  initialSelection?: string
  onFlight: (flight: GiantPlanetFlight) => void
  onPhoto: (photo: NeptunePhoto) => void
  onInspectCraft?: (id: CraftId) => void
}) {
  return <OuterSystemMissionCatalog
    planet="neptune"
    missions={neptuneMissions}
    flyby={voyager}
    moon={moon}
    initialSelection={initialSelection}
    onFlight={onFlight}
    framedPhotos={neptunePhotos}
    onPhoto={photo => {
      const match = neptunePhotos.find(item => item.id === photo.id)
      if (match) onPhoto(match)
    }}
    onInspectCraft={onInspectCraft}
  />
}
