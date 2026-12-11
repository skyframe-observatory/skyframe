import OuterSystemMissionCatalog from '../OuterSystemMissionCatalog'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import type { NeptuneMoonId } from '../../scene/bodies/neptuneSystem'
import { neptuneEncounters, neptuneMissions, neptuneMoonPhotos, neptuneVoyagerGallery } from './neptuneMissions'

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

export default function NeptuneMissionCatalog(props: {
  moon?: NeptuneMoonId; initialSelection?: string; onFlight: (flight: GiantPlanetFlight) => void
}) {
  return <OuterSystemMissionCatalog planet="neptune" missions={neptuneMissions} flyby={voyager} {...props} />
}
