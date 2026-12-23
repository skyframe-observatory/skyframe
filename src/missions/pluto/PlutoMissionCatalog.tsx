import OuterSystemMissionCatalog from '../OuterSystemMissionCatalog'
import type { CraftId } from '../craftModels'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import type { PlutoMoonId } from '../../scene/bodies/plutoSystem'
import { plutoEncounters, plutoMissions, plutoMoonPhotos, plutoPhotoIds } from './plutoMissions'
import { plutoPhotos } from './plutoPhotos'
import type { PlutoPhoto } from './plutoPhotos'

const flyby = {
  missionId: 'new-horizons', name: 'New Horizons', modelSource: 'https://science.nasa.gov/resource/new-horizons-3d-model/',
  encounters: plutoEncounters, moonPhotos: plutoMoonPhotos, planetPhotoIds: plutoPhotoIds, portraits: [],
}

export default function PlutoMissionCatalog({ moon, initialSelection, solo, onFlight, onPhoto, onInspectCraft }: {
  moon?: PlutoMoonId
  initialSelection?: string
  solo?: boolean
  onFlight: (flight: GiantPlanetFlight) => void
  onPhoto: (photo: PlutoPhoto) => void
  onInspectCraft?: (id: CraftId) => void
}) {
  return <OuterSystemMissionCatalog
    planet="pluto"
    missions={plutoMissions}
    flyby={flyby}
    moon={moon}
    solo={solo}
    initialSelection={initialSelection}
    onFlight={onFlight}
    framedPhotos={plutoPhotos}
    onPhoto={photo => {
      const match = plutoPhotos.find(item => item.id === photo.id)
      if (match) onPhoto(match)
    }}
    onInspectCraft={onInspectCraft}
  />
}
