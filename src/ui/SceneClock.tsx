import { useMemo } from 'react'
import useBooleanPreference from '../hooks/useBooleanPreference'
import HelpDialog from './HelpDialog'
import SceneSearch from './SceneSearch'
import type { SearchTarget } from './SceneSearch'

const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone

export default function SceneClock({ date, replay, reference, skyOnly = false, showDate = false, onSearch, onNow, onStartTutorial, onSizeCompare }: {
  date: Date; replay: boolean; reference: boolean; skyOnly?: boolean; showDate?: boolean; onNow: () => void; onSearch: (target: SearchTarget) => void; onStartTutorial: () => void; onSizeCompare?: () => void
}) {
  const [local, setLocal] = useBooleanPreference('local-time')
  const timeZone = local ? localZone : 'UTC'
  const formatter = useMemo(() => new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'short',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }), [timeZone])

  const dateFormatter = useMemo(() => new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }), [timeZone])

  const twelveHourFormatter = useMemo(() => new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h12',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }), [timeZone])

  const parts = formatter.formatToParts(date)
  const timestamp = parts.filter(part => part.type !== 'timeZoneName').map(part => part.value).join('').trim()
  const zone = parts.find(part => part.type === 'timeZoneName')?.value ?? timeZone
  const zoneLabel = local && zone === 'UTC' ? 'Local' : zone
  const switchLabel = local ? 'Switch to UTC' : 'Use your local time zone'

  return (
    <div className="clock">
      {!replay && <SceneSearch onSelect={onSearch} />}
      <HelpDialog onStartTutorial={replay ? undefined : onStartTutorial} onSizeCompare={onSizeCompare} />
      {replay ? <span className="mode replay">{skyOnly ? 'Sky-only replay' : reference ? 'Replay reference' : 'Replay'}</span>
        : <button type="button" className="mode quiet" data-tour="now" onClick={onNow} title="Go to Earth">Now</button>}
      <time dateTime={date.toISOString()} data-tour="clock">
        {(replay || showDate) && <span>{dateFormatter.format(date)}</span>}
        <span>{timestamp}</span>
        <small>{twelveHourFormatter.format(date)}</small>
      </time>
      <button type="button" className="quiet clock-zone" data-local={local}
        title={switchLabel + ' (' + (local ? localZone : 'UTC') + ')'}
        data-tour="clock"
        aria-label={zoneLabel + '. ' + switchLabel}
        onClick={() => setLocal(value => !value)}>
        {zoneLabel}
      </button>
    </div>
  )
}
