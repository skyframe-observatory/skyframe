import { jupiterCruiseCraft, jupiterCruiseDate, jupiterCruiseState } from '../scene/bodies/jupiterCruiseTrajectory'
import type { JupiterCruiseId } from '../scene/bodies/jupiterCruiseTrajectory'

export default function CruiseStatus({ id, epoch, variant }: {
  id: JupiterCruiseId
  epoch: number
  variant: 'list' | 'page'
}) {
  const state = jupiterCruiseState(id, epoch)
  const craft = jupiterCruiseCraft[id]
  const badge = state.phase === 'cruise' ? (state.live ? 'Live' : 'On the way') : state.phase === 'before' ? 'Before launch' : 'At Jupiter'
  if (variant === 'list') {
    return (
      <span className="cruise-chip" data-phase={state.phase} style={{ color: craft.color }}>
        <span className="cruise-chip-row">
          <span className="cruise-live-pip" aria-hidden="true" />
          <span>{state.listLabel}</span>
        </span>
        {state.phase === 'cruise' && (
          <span className="cruise-chip-track" aria-hidden="true">
            <span style={{ width: state.percent + '%' }} />
          </span>
        )}
      </span>
    )
  }
  return (
    <div className="cruise-status" data-phase={state.phase} style={{ color: craft.color }}>
      <p className="cruise-status-kicker">
        <span className="cruise-live-pip" aria-hidden="true" />
        {badge}
      </p>
      <p className="cruise-status-headline">{state.headline}</p>
      <div
        className="cruise-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={state.percent}
        aria-label={craft.name + ' cruise from launch to Jupiter'}
      >
        <span className="cruise-track-fill" style={{ width: state.percent + '%' }} />
        <span className="cruise-track-craft" style={{ left: state.percent + '%' }} />
      </div>
      <p className="cruise-status-ends"><span>Launch · {craft.launched}</span><span>Jupiter · {craft.arrivalLabel}</span></p>
      <p className="cruise-status-detail">{state.detail}</p>
      {state.phase === 'cruise' && state.nextTitle && state.nextEpoch !== null && (
        <p className="cruise-status-next">Next on the path: {state.nextTitle} · {jupiterCruiseDate(state.nextEpoch)}</p>
      )}
    </div>
  )
}
