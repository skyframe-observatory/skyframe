import type { MissionBannerAction } from '../missions/missionBannerActions'

export default function TopBarMissionActions({ actions, onAction }: {
  actions: MissionBannerAction[]
  onAction: (action: MissionBannerAction) => void
}) {
  if (actions.length === 0) return null
  return (
    <div className="topbar-mission-actions" role="group" aria-label="Mission actions">
      {actions.map(action => (
        <button
          key={action.id}
          type="button"
          className="quiet replay-frame"
          title={action.title ?? action.label}
          aria-label={action.title ? action.label + ': ' + action.title : action.label}
          onClick={() => onAction(action)}
        >
          {action.label}
        </button>
      ))}
    </div>
  )
}
