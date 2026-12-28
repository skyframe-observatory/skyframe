import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { formatSkyEventDay, formatSkyEventTime, skyEventGroups, skyEventLocation, skyEventSources } from '../scene/skyEvents'
import type { SkyEvent, SkyEventGroup } from '../scene/skyEvents'
import GalleryMore, { galleryInitial } from './GalleryMore'
import { SkyEventSearch } from './SceneSearch'

const firstYear = 2001
const lastYear = 2099
const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index)

export function SkyEventCredit() {
  return <p className="sources">
    Times are calculated with <a href={skyEventSources.engine.url}>{skyEventSources.engine.label}</a>. Meteor showers come from
    the <a href={skyEventSources.meteors.url}>{skyEventSources.meteors.label}</a>, and asteroid flybys from <a href={skyEventSources.asteroids.url}>{skyEventSources.asteroids.label}</a>.
  </p>
}

function SkyEventDetails({ event }: { event: SkyEvent }) {
  const location = useMemo(() => skyEventLocation(event), [event])
  const facts = [{ label: 'Time', value: formatSkyEventTime(event.time) }, ...event.facts, { label: 'Constellation', value: location.constellation }]
  return <section aria-label={event.name} className="sky-event-details" style={{ '--mission-group-accent': skyEventGroups[event.group].color } as CSSProperties}>
    <strong style={{ color: skyEventGroups[event.group].color }}>{event.name}</strong>
    <p>{event.description}</p>
    <dl className="mission-facts">
      {facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
    </dl>
    <p className="sources"><a href={event.source.url}>{event.source.label}</a></p>
  </section>
}

export default function SkyEventsPanel({ events, groups, choice, viewAvailable, onChoose, onView }: {
  events: readonly SkyEvent[] | null
  groups: readonly SkyEventGroup[]
  choice: SkyEvent | null
  viewAvailable: boolean
  onChoose: (event: SkyEvent) => void
  onView: (event: SkyEvent) => void
}) {
  const [now] = useState(Date.now)
  const [range, setRange] = useState('upcoming')
  const [highlightsOnly, setHighlightsOnly] = useState(true)
  const [limit, setLimit] = useState(galleryInitial)
  const top = useRef<HTMLDivElement>(null)
  const [reveal, setReveal] = useState(0)

  const choose = (event: SkyEvent) => {
    onChoose(event)
    setReveal(count => count + 1)
  }

  useEffect(() => {
    if (!reveal) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    top.current?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
  }, [reveal])

  const listed = useMemo(() => {
    if (!events) return []
    const matching = events.filter(event => groups.includes(event.group) && (!highlightsOnly || event.highlight))
    if (range === 'upcoming') return matching.filter(event => event.time >= now)
    if (range === 'past') return matching.filter(event => event.time < now).reverse()
    const year = Number(range)
    const start = Date.UTC(year, 0, 1)
    const end = Date.UTC(year + 1, 0, 1)
    return matching.filter(event => event.time >= start && event.time < end)
  }, [events, groups, highlightsOnly, now, range])

  if (!events) return <div className="visit-picker"><p role="status">Loading sky events…</p></div>

  return <div ref={top} className="visit-picker sky-events-panel">
    {choice && <>
      <button type="button" className="quiet" disabled={!viewAvailable} onClick={() => onView(choice)}>View on the sky</button>
      <SkyEventDetails event={choice} />
    </>}
    <label htmlFor="sky-event-range">Show</label>
    <div className="constellation-picker">
      <select id="sky-event-range" value={range} onChange={event => { setRange(event.currentTarget.value); setLimit(galleryInitial) }}>
        <option value="upcoming">Upcoming events</option>
        <option value="past">Past events</option>
        {years.map(year => <option key={year} value={year}>{year}</option>)}
      </select>
      <SkyEventSearch events={events} onSelect={choose} />
    </div>
    <div className="visit-actions">
      <button type="button" className="quiet mission-toggle" aria-pressed={highlightsOnly}
        onClick={() => { setHighlightsOnly(true); setLimit(galleryInitial) }}>Highlights</button>
      <button type="button" className="quiet mission-toggle" aria-pressed={!highlightsOnly}
        onClick={() => { setHighlightsOnly(false); setLimit(galleryInitial) }}>All events</button>
    </div>
    <p className="muted">{listed.length.toLocaleString('en-US')} events</p>
    <ul className="sky-event-list">
      {listed.slice(0, limit).map(event => (
        <li key={event.id}>
          <button type="button" className="quiet sky-event-row" aria-pressed={choice?.id === event.id} onClick={() => choose(event)}>
            <strong style={{ color: skyEventGroups[event.group].color }}>{event.name}</strong>
            <small>{formatSkyEventDay(event.time)} · {event.summary}</small>
          </button>
        </li>
      ))}
    </ul>
    {listed.length - limit <= 400
      ? <GalleryMore remaining={listed.length - limit} onMore={count => setLimit(value => value + count)} onAll={() => setLimit(listed.length)} />
      : <div className="gallery-more-row">
        <button type="button" className="quiet gallery-more" onClick={() => setLimit(value => value + 20)}>
          Load more ({(listed.length - limit).toLocaleString('en-US')} remaining)
        </button>
      </div>}
    <p>Sky events from {firstYear} through {lastYear}, with transits through 2125. View on the sky moves the scene to that date and looks toward the event from Earth. What you can see in person depends on where you are.</p>
    <SkyEventCredit />
  </div>
}
