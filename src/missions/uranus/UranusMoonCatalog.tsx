import OuterSystemMoonCatalog, { OuterSystemAllMoons } from '../OuterSystemMoonCatalog'
import { uranusMoonCatalog, uranusMoonIds, uranusMoonProfiles, uranusMoonRecord } from '../../scene/bodies/uranusSystem'
import type { UranusMoonId } from '../../scene/bodies/uranusSystem'

const featured = uranusMoonIds.map(id => ({ id, color: uranusMoonProfiles[id].color, moon: uranusMoonRecord(id) }))

export function UranusAllMoons(props: { pressed: boolean; onToggle: () => void }) {
  return <OuterSystemAllMoons host='Uranus' count={uranusMoonCatalog.length} {...props} />
}

export default function UranusMoonCatalog(props: {
  onSelect: (id: UranusMoonId) => void
  showAllMoons: boolean
  onToggleAllMoons: () => void
  hideMoonOrbits: boolean
  onToggleHideMoonOrbits: () => void
}) {
  return <OuterSystemMoonCatalog planet='uranus' host='Uranus' moons={uranusMoonCatalog} featured={featured} {...props} />
}
