/** Shared labels for mission catalog / top-banner replay buttons. */
export function replayLabel(kind: string) {
  if (kind === 'orbit') return 'Replay orbit'
  if (kind === 'cruise') return 'Replay balloon path'
  if (kind === 'descent') return 'Replay descent'
  if (kind === 'approach') return 'Replay approach'
  if (kind === 'flyby-mars') return 'Replay Mars flyby'
  return 'Replay flyby'
}

export function marsFlightLabel(kind: string) {
  if (kind === 'orbit') return 'Replay orbit'
  if (kind === 'flyby') return 'Replay Mars flyby'
  return 'Replay approach'
}

export function giantPlanetFlightLabel(kind: string) {
  if (kind === 'descent') return 'Replay descent'
  if (kind === 'orbit') return 'Replay orbit'
  return 'Replay flyby'
}

/** Number duplicate labels when the same CTA appears more than once (Replay flyby 1, 2, …). */
export function numberDuplicateLabels(labels: string[]): string[] {
  const totals = new Map<string, number>()
  for (const label of labels) totals.set(label, (totals.get(label) ?? 0) + 1)
  const seen = new Map<string, number>()
  return labels.map(label => {
    const total = totals.get(label) ?? 1
    if (total < 2) return label
    const index = (seen.get(label) ?? 0) + 1
    seen.set(label, index)
    return label + ' ' + index
  })
}

export function withNumberedActionLabels<T extends { label: string }>(actions: T[]): T[] {
  const labels = numberDuplicateLabels(actions.map(action => action.label))
  return actions.map((action, index) =>
    labels[index] === action.label ? action : { ...action, label: labels[index]! })
}
