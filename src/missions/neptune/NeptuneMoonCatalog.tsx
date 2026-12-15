import OuterSystemMoonCatalog, { OuterSystemAllMoons } from '../OuterSystemMoonCatalog'
import { neptuneMoonCatalog, neptuneMoonIds, neptuneMoonProfiles, neptuneMoonRecord } from '../../scene/bodies/neptuneSystem'
import type { NeptuneMoonId } from '../../scene/bodies/neptuneSystem'

const featured = neptuneMoonIds.map(id => ({ id, color: neptuneMoonProfiles[id].color, moon: neptuneMoonRecord(id) }))

export function NeptuneAllMoons(props: { pressed: boolean; onToggle: () => void }) {
  return <OuterSystemAllMoons host='Neptune' count={neptuneMoonCatalog.length} {...props} />
}

export default function NeptuneMoonCatalog(props: {
  onSelect: (id: NeptuneMoonId) => void
  showAllMoons: boolean
  onToggleAllMoons: () => void
  hideMoonOrbits: boolean
  onToggleHideMoonOrbits: () => void
}) {
  return <OuterSystemMoonCatalog planet='neptune' host='Neptune' moons={neptuneMoonCatalog} featured={featured} {...props} />
}
