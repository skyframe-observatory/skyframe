import OuterSystemMissionCatalog from '../OuterSystemMissionCatalog'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import type { UranusMoonId } from '../../scene/bodies/uranusSystem'
import { uranusEncounters, uranusMissions, uranusMoonPhotos, uranusVoyagerGallery } from './uranusMissions'

export { EncounterImage as UranusImage } from '../OuterSystemMissionCatalog'

const voyager = {
  missionId: 'voyager-2', name: 'Voyager 2', modelSource: 'https://science.nasa.gov/resource/voyager-3d-model/',
  encounters: uranusEncounters, moonPhotos: uranusMoonPhotos, portraits: uranusVoyagerGallery,
  planetPhotoIds: ['uranus-voyager-portrait', 'uranus-voyager-true-false', 'uranus-voyager-ring-plane', 'uranus-epsilon-color', 'pia00143'],
}

export default function UranusMissionCatalog(props: {
  moon?: UranusMoonId; initialSelection?: string; onFlight: (flight: GiantPlanetFlight) => void
}) {
  return <OuterSystemMissionCatalog planet='uranus' missions={uranusMissions} flyby={voyager} {...props} />
}
