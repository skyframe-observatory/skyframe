import IceGiantMissionCatalog from '../IceGiantMissionCatalog'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import type { NeptuneMoonId } from '../../scene/bodies/neptuneSystem'
import { neptuneEncounters, neptuneMissions, neptuneMoonPhotos, neptuneVoyagerGallery } from './neptuneMissions'

const voyager = {
  encounters: neptuneEncounters,
  moonPhotos: neptuneMoonPhotos,
  portraits: neptuneVoyagerGallery,
  planetPhotoIds: [
    'neptune-voyager-portrait', 'neptune-closest', 'neptune-spot-detail', 'neptune-clouds',
    'neptune-entire-ring-system', 'neptune-ring-arcs', 'neptune-crescents',
  ],
}

export default function NeptuneMissionCatalog(props: {
  moon?: NeptuneMoonId; initialSelection?: string; onFlight: (flight: GiantPlanetFlight) => void
}) {
  return <IceGiantMissionCatalog planet="neptune" missions={neptuneMissions} voyager={voyager} {...props} />
}
