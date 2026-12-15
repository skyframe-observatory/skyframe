import OuterSystemMoonCatalog from '../OuterSystemMoonCatalog'
import { plutoMoonCatalog, plutoMoonIds, plutoMoonProfiles, plutoMoonRecord } from '../../scene/bodies/plutoSystem'
import type { PlutoMoonId } from '../../scene/bodies/plutoSystem'

const featured = plutoMoonIds.map(id => ({ id, color: plutoMoonProfiles[id].color, moon: plutoMoonRecord(id) }))

export default function PlutoMoonCatalog(props: {
  onSelect: (id: PlutoMoonId) => void
  hideMoonOrbits: boolean
  onToggleHideMoonOrbits: () => void
}) {
  return <OuterSystemMoonCatalog planet="pluto" host="Pluto" moons={plutoMoonCatalog} featured={featured} {...props} />
}

