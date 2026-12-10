import { useMemo, useState } from 'react'
import HelpDialog from './HelpDialog'

const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone

export default function SceneClock({ date, replay, reference }: { date: Date; replay: boolean; reference: boolean }) {
  const [local, setLocal] = useState(false)
  const timeZone = local ? localZone : 'UTC'
  const formatter = useMemo(() => new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'short',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    ...(replay && { month: 'short', day: 'numeric', year: 'numeric' }),
  }), [timeZone, replay])

  const twelveHourFormatter = useMemo(() => new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h12',
    hour: 'numeric',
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
      <HelpDialog />
      <span className={replay ? 'mode replay' : 'mode'}>{reference ? 'Replay reference' : replay ? 'Replay' : 'Now'}</span>
      <time dateTime={date.toISOString()}>
        <span>{timestamp}</span>
        <small>{twelveHourFormatter.format(date)}</small>
      </time>
      <button type="button" className="quiet clock-zone" data-local={local}
        title={switchLabel + ' (' + (local ? localZone : 'UTC') + ')'}
        aria-label={zoneLabel + '. ' + switchLabel}
        onClick={() => setLocal(value => !value)}>
        {zoneLabel}
      </button>
    </div>
  )
}
