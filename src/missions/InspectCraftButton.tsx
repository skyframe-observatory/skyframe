import type { CSSProperties } from 'react'
import { craftModel } from './craftModels'
import type { CraftId } from './craftModels'

export default function InspectCraftButton({ craftId, onInspect }: {
  craftId: CraftId
  onInspect: (id: CraftId) => void
}) {
  const craft = craftModel(craftId)
  return (
    <button
      type="button"
      className="inspect-craft"
      style={{ '--craft-color': craft.color } as CSSProperties}
      onClick={() => onInspect(craftId)}
    >
      <span className="inspect-craft-dot" aria-hidden />
      Inspect {craft.name}
    </button>
  )
}
