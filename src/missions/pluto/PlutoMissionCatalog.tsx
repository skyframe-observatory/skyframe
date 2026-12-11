import OuterSystemMissionCatalog from '../OuterSystemMissionCatalog'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import type { PlutoMoonId } from '../../scene/bodies/plutoSystem'
import { plutoEncounters, plutoMissions, plutoMoonPhotos, plutoPhotoIds } from './plutoMissions'

const flyby = {
  missionId: 'new-horizons', name: 'New Horizons', modelSource: 'https://science.nasa.gov/resource/new-horizons-3d-model/',
  encounters: plutoEncounters, moonPhotos: plutoMoonPhotos, planetPhotoIds: plutoPhotoIds, portraits: [],
}

export default function PlutoMissionCatalog(props: {
  moon?: PlutoMoonId; initialSelection?: string; onFlight: (flight: GiantPlanetFlight) => void
}) {
  return <OuterSystemMissionCatalog planet="pluto" missions={plutoMissions} flyby={flyby} {...props} />
}

