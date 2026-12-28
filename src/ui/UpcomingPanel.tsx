import { useEffect, useMemo, useState } from 'react'
import { useDataset } from '../lazyDataset'
import { skyEventCatalog, skyEventGroups } from '../scene/skyEvents'
import type { SkyEvent } from '../scene/skyEvents'
import GalleryMore, { galleryInitial } from './GalleryMore'
import { artemisMissions } from '../missions/lunar/lunarMissions'
import { milestoneIsCurrent, upcomingMissions, upcomingTelescopes } from '../missions/upcomingMissions'

const launchApi = 'https://ll.thespacedevs.com/2.3.0/launches/'
const schedules = ['lsp__id=121', 'lsp__id=44', 'mission__agency__ids=44']
const refreshMs = 15 * 60_000
const lunarMilestones = artemisMissions
  .filter(mission => /^(Planned|Future)/.test(mission.status))
  .map(mission => ({
    id: mission.id, name: mission.name, agency: 'NASA',
    milestone: mission.period, source: mission.source,
  }))
const plannedMissions = [...new Map([...lunarMilestones, ...Object.values(upcomingMissions).flat(), ...upcomingTelescopes]
  .map(mission => [mission.id, mission])).values()]

type LaunchLink = {
  priority?: number
  source?: string
  publisher?: string
  title?: string
  url: string
  type?: { name: string } | null
}

type Launch = {
  id: string
  name: string
  net: string
  net_precision?: { name: string } | null
  status: { name: string; abbrev: string }
  launch_service_provider: { name: string }
  webcast_live?: boolean
  vid_urls?: LaunchLink[]
  info_urls?: LaunchLink[]
}

type Schedule = { launches: Launch[]; unavailable: boolean; retryAt?: number }

const throttleKey = 'launch-library-throttle-until'
const cached = new Map<string, { expires: number; request: Promise<Launch[]> }>()

function throttleUntil() {
  const stored = Number(sessionStorage.getItem(throttleKey))
  return Number.isFinite(stored) ? stored : 0
}

function noteThrottle(response: Response, body: string) {
  const header = Number(response.headers.get('retry-after'))
  const mentioned = /available in (\d+) seconds/i.exec(body)
  const seconds = header > 0 ? header : mentioned ? Number(mentioned[1]) : 10 * 60
  const until = Date.now() + seconds * 1000
  sessionStorage.setItem(throttleKey, String(until))
  return until
}

function loadFeed(filter: string) {
  if (Date.now() < throttleUntil()) return Promise.reject(new Error('throttled'))
  const previous = cached.get(filter)
  if (previous && previous.expires > Date.now()) return previous.request

  const entry = {
    expires: Date.now() + refreshMs,
    request: fetch(launchApi + 'upcoming/?format=json&mode=detailed&ordering=net&limit=12&' + filter, {
      signal: AbortSignal.timeout(12_000),
    }).then(async response => {
      if (response.status === 429) {
        entry.expires = noteThrottle(response, await response.text())
        throw new Error('throttled')
      }
      if (!response.ok) throw new Error('Launch schedule unavailable')
      const data = await response.json() as { results: Launch[] }
      if (!Array.isArray(data.results)) throw new Error('Invalid launch schedule')
      return data.results
    }).catch(error => {
      if (throttleUntil() <= Date.now()) entry.expires = Date.now() + 5 * 60_000
      throw error
    }),
  }
  cached.set(filter, entry)
  return entry.request
}

async function loadSchedule(): Promise<Schedule> {
  const paused = throttleUntil()
  if (paused > Date.now()) return { launches: [], unavailable: true, retryAt: paused }
  const feeds = await Promise.allSettled(schedules.map(loadFeed))
  const launches = new Map<string, Launch>()
  for (const feed of feeds) {
    if (feed.status !== 'fulfilled') continue
    for (const launch of feed.value) launches.set(launch.id, launch)
  }
  const retryAt = throttleUntil()
  return {
    launches: [...launches.values()].sort((first, second) => Date.parse(first.net) - Date.parse(second.net)),
    unavailable: feeds.some(feed => feed.status === 'rejected'),
    retryAt: retryAt > Date.now() ? retryAt : undefined,
  }
}

const localTime = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
})

function launchWindowEnd(date: Date, precision: string) {
  const end = new Date(date)
  const quarter = /^quarter ([1-4])$/.exec(precision)
  if (quarter) {
    end.setUTCMonth(Number(quarter[1]) * 3, 1)
    end.setUTCHours(0, 0, 0, 0)
    return end
  }
  const half = /^year half ([12])$/.exec(precision)
  if (half) {
    end.setUTCMonth(half[1] === '1' ? 6 : 12, 1)
    end.setUTCHours(0, 0, 0, 0)
    return end
  }
  if (precision === 'year') {
    end.setUTCFullYear(end.getUTCFullYear() + 1, 0, 1)
    end.setUTCHours(0, 0, 0, 0)
    return end
  }
  if (precision === 'month') {
    end.setUTCMonth(end.getUTCMonth() + 1, 1)
    end.setUTCHours(0, 0, 0, 0)
    return end
  }
  if (precision === 'day' || precision === 'none' || precision === '') {
    end.setUTCDate(end.getUTCDate() + 1)
    end.setUTCHours(0, 0, 0, 0)
    return end
  }
  if (precision === 'hour') end.setUTCHours(end.getUTCHours() + 1)
  return end
}

function launchHasPassed(launch: Launch, now: number) {
  if (/success|fail|partial/i.test(launch.status.abbrev)) return true
  const date = new Date(launch.net)
  if (!Number.isFinite(date.getTime())) return true
  return launchWindowEnd(date, launch.net_precision?.name.toLowerCase() ?? '').getTime() <= now
}

function launchDate(date: Date, precision: string) {
  const quarter = /^quarter ([1-4])$/.exec(precision)
  if (quarter) return 'Q' + quarter[1] + ' ' + date.getUTCFullYear()
  const half = /^year half ([12])$/.exec(precision)
  if (half) return (half[1] === '1' ? 'First half of ' : 'Second half of ') + date.getUTCFullYear()
  if (/minute|second/.test(precision)) return localTime.format(date)
  if (precision === 'hour') return 'Around ' + new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', timeZoneName: 'short',
  }).format(date)
  if (/day|month|year/.test(precision)) {
    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric', month: precision === 'year' ? undefined : 'short',
      day: precision === 'day' ? 'numeric' : undefined, timeZone: 'UTC',
    }).format(date)
  }
  if (precision === 'none' || precision === '') {
    return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', timeZone: 'UTC' }).format(date)
  }
  return 'Launch date to be confirmed'
}

function retryLabel(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60_000))
  return minutes === 1 ? 'about a minute' : `about ${minutes} minutes`
}

function countdown(ms: number) {
  const minutes = Math.ceil(ms / 60_000)
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor(minutes / 60) % 24
  return [days ? days + 'd' : '', hours || days ? hours + 'h' : '', minutes % 60 + 'm'].filter(Boolean).join(' ')
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return ''
  }
}

function isYoutube(url: string) {
  const host = hostOf(url)
  return host === 'youtube.com' || host === 'youtu.be' || host.endsWith('.youtube.com')
}

function publisherScore(link: LaunchLink) {
  const publisher = (link.publisher || link.source || '').toLowerCase()
  if (/\bnasa\b|nasa tv|nasatv/.test(publisher)) return 0
  if (/\bspacex\b/.test(publisher)) return 1
  if (/\besa\b/.test(publisher)) return 2
  if (/spaceflight now|nasaspaceflight/.test(publisher)) return 3
  return 8
}

function videoScore(link: LaunchLink) {
  const host = hostOf(link.url)
  const hostRank = isYoutube(link.url) ? 0 : host === 'x.com' || host === 'twitter.com' ? 4 : 2
  return publisherScore(link) * 10 + hostRank * 2 + (link.priority ?? 50)
}

function agencyWatchUrl(provider: string) {
  const name = provider.toLowerCase()
  if (name.includes('spacex')) return 'https://www.youtube.com/@SpaceX/streams'
  if (name.includes('national aeronautics') || name === 'nasa' || /\bnasa\b/.test(name)) {
    return 'https://www.youtube.com/@NASA/streams'
  }
  if (name.includes('esa') || name.includes('european space')) return 'https://www.youtube.com/@ESA/streams'
  return null
}

type WatchDestination = {
  id: 'youtube' | 'x' | 'spacex' | 'nasa' | 'esa' | 'web'
  name: string
}

function watchDestination(url: string): WatchDestination {
  const host = hostOf(url)
  if (isYoutube(url)) return { id: 'youtube', name: 'YouTube' }
  if (host === 'x.com' || host === 'twitter.com') return { id: 'x', name: 'X' }
  if (host === 'spacex.com' || host.endsWith('.spacex.com')) return { id: 'spacex', name: 'SpaceX' }
  if (host === 'nasa.gov' || host.endsWith('.nasa.gov')) return { id: 'nasa', name: 'NASA' }
  if (host === 'esa.int' || host.endsWith('.esa.int')) return { id: 'esa', name: 'ESA' }
  return { id: 'web', name: host || 'Website' }
}

function DestinationMark({ destination }: { destination: WatchDestination }) {
  return (
    <span className={`upcoming-destination upcoming-destination-${destination.id}`} title={`Opens ${destination.name}`}>
      <svg className="upcoming-destination-icon" aria-hidden="true" viewBox="0 0 16 16">
        {destination.id === 'youtube' && (
          <>
            <rect x="1.5" y="3.5" width="13" height="9" rx="2.2" fill="currentColor" opacity="0.92" />
            <path d="M7 6.1v3.8L10.4 8Z" fill="#0b1220" />
          </>
        )}
        {destination.id === 'x' && (
          <path
            fill="currentColor"
            d="M3.2 3.2h2.3l2.1 2.9 2.5-2.9h2.5L9.1 7.4l3.7 5.4h-2.3L8.3 9.6 5.6 12.8H3.1l3.8-4.4Z"
          />
        )}
        {destination.id === 'spacex' && (
          <path
            fill="currentColor"
            d="M2.2 11.2 8 2.8l5.8 8.4H11L8 6.7 5 11.2Zm2.3 1.2h7v1.2h-7z"
          />
        )}
        {destination.id === 'nasa' && (
          <path
            fill="currentColor"
            d="M8 1.6a6.4 6.4 0 1 1 0 12.8A6.4 6.4 0 0 1 8 1.6Zm0 1.3a5.1 5.1 0 1 0 0 10.2A5.1 5.1 0 0 0 8 2.9Zm-3.4 4.4h6.8v1.4H4.6Z"
          />
        )}
        {destination.id === 'esa' && (
          <path
            fill="currentColor"
            d="M3 4.2h10v1.4H5.6v1.8H12v1.4H5.6v2.2H13V12H3Z"
          />
        )}
        {destination.id === 'web' && (
          <>
            <circle cx="8" cy="8" r="5.4" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <path
              d="M2.6 8h10.8M8 2.6c1.6 1.7 2.4 3.5 2.4 5.4S9.6 11.7 8 13.4C6.4 11.7 5.6 9.9 5.6 8S6.4 4.3 8 2.6Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </>
        )}
      </svg>
      <span>{destination.name}</span>
    </span>
  )
}

function launchWatch(launch: Launch) {
  const videos = [...(launch.vid_urls ?? [])]
    .filter(link => /^https:\/\//i.test(link.url))
    .sort((first, second) => videoScore(first) - videoScore(second))
  if (videos[0]) {
    return {
      href: videos[0].url,
      label: launch.webcast_live ? 'Watch live' : 'Watch coverage',
      destination: watchDestination(videos[0].url),
    }
  }
  const official = (launch.info_urls ?? []).find(link =>
    link.type?.name === 'Official Page' && /^https:\/\//i.test(link.url),
  )
  if (official) {
    return {
      href: official.url,
      label: 'Launch page',
      destination: watchDestination(official.url),
    }
  }
  const agency = agencyWatchUrl(launch.launch_service_provider.name)
  if (agency) {
    return {
      href: agency,
      label: 'Agency livestreams',
      destination: watchDestination(agency),
    }
  }
  return {
    href: 'https://www.nasa.gov/live/',
    label: 'NASA Live',
    destination: watchDestination('https://www.nasa.gov/live/'),
  }
}

function libraryUrl(id: string) {
  return launchApi + encodeURIComponent(id) + '/'
}

function UpcomingSkyEvents({ now, onOpen }: { now: number; onOpen: (event: SkyEvent) => void }) {
  const catalog = useDataset(skyEventCatalog)
  const [limit, setLimit] = useState(galleryInitial)
  const [all, setAll] = useState(false)
  const minute = Math.floor(now / 60000)
  const events = useMemo(() => {
    const start = minute * 60000
    const end = start + 365 * 86400000
    return (catalog ?? []).filter(event => event.time >= start && event.time < end && (all || event.highlight))
  }, [all, catalog, minute])
  return <>
    <h2>Sky events</h2>
    <p>Eclipses, meteor showers, conjunctions, and other sky events over the next year.</p>
    <div className="visit-actions">
      <button type="button" className="quiet mission-toggle" aria-pressed={!all} onClick={() => { setAll(false); setLimit(galleryInitial) }}>Highlights</button>
      <button type="button" className="quiet mission-toggle" aria-pressed={all} onClick={() => { setAll(true); setLimit(galleryInitial) }}>All events</button>
    </div>
    {!catalog && <p role="status">Loading sky events…</p>}
    <ul className="upcoming-list">
      {events.slice(0, limit).map(event => (
        <li key={event.id}>
          <strong style={{ color: skyEventGroups[event.group].color }}>{event.name}</strong>
          <small>{event.summary}</small>
          <time dateTime={new Date(event.time).toISOString()}>{localTime.format(event.time)}</time>
          <span className="upcoming-countdown">In {countdown(event.time - now)}</span>
          <button type="button" className="quiet sky-event-open" onClick={() => onOpen(event)}>Open sky event</button>
        </li>
      ))}
    </ul>
    <GalleryMore remaining={events.length - limit} onMore={count => setLimit(value => value + count)} onAll={() => setLimit(events.length)} />
  </>
}

export default function UpcomingPanel({ onSkyEvent }: { onSkyEvent: (event: SkyEvent) => void }) {
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let active = true
    let retryTimer = 0
    const refresh = () => void loadSchedule().then(data => {
      if (!active) return
      setSchedule(data)
      window.clearTimeout(retryTimer)
      if (data.retryAt) {
        const delay = data.retryAt - Date.now() + 1500
        if (delay > 0) retryTimer = window.setTimeout(refresh, delay)
      }
    })
    refresh()
    const polling = window.setInterval(refresh, refreshMs)
    const clock = window.setInterval(() => setNow(Date.now()), 1000)
    return () => {
      active = false
      window.clearInterval(clock)
      window.clearInterval(polling)
      window.clearTimeout(retryTimer)
    }
  }, [])

  const launches = schedule?.launches.filter(launch => !launchHasPassed(launch, now)) ?? []
  const missions = plannedMissions.filter(mission => milestoneIsCurrent(mission, now))

  return <aside id="upcoming-drawer" className="panel" aria-labelledby="upcoming-heading">
    <div className="mission-content upcoming-content">
      <h1 id="upcoming-heading">Upcoming</h1>
      <h2>NASA &amp; SpaceX launches</h2>
      <p>Launch names open livestream or coverage when available. Times are shown in your time zone and may change.</p>
      {!schedule && <p role="status">Loading launch schedule…</p>}
      {schedule?.unavailable && <p role="status">{schedule.retryAt && schedule.retryAt > now
        ? `Launch Library is limiting requests, so the live SpaceX and NASA list is paused. It should load again in ${retryLabel(schedule.retryAt - now)}.`
        : 'Part of the live schedule is unavailable. Check the official schedules below.'}</p>}
      {schedule && !schedule.unavailable && !launches.length && <p>No future launches are listed right now.</p>}
      <ul className="upcoming-list">
        {launches.map(launch => {
          const date = new Date(launch.net)
          const precision = launch.net_precision?.name.toLowerCase() ?? ''
          const remaining = date.getTime() - now
          const timed = /minute|second/.test(precision) && remaining > 0 && /^(Go|TBC|TBD)$/i.test(launch.status.abbrev)
          const watch = launchWatch(launch)
          return <li key={launch.id}>
            <a className="upcoming-launch-heading" href={watch.href} target="_blank" rel="noreferrer">
              <span className="upcoming-launch-name">{launch.name}</span>
              <DestinationMark destination={watch.destination} />
            </a>
            <small>{launch.launch_service_provider.name} · {launch.status.name} · {watch.label}</small>
            <time dateTime={launch.net}>{launchDate(date, precision)}</time>
            {timed && <span className="upcoming-countdown">T− {countdown(remaining)}</span>}
            <a className="upcoming-library-link" href={libraryUrl(launch.id)} target="_blank" rel="noreferrer">
              Launch Library record
            </a>
          </li>
        })}
      </ul>
      <p className="sources upcoming-sources">
        <a href="https://ll.thespacedevs.com/docs">Launch Library 2</a>
        <a href="https://www.nasa.gov/event-type/launch-schedule/">NASA schedule</a>
        <a href="https://www.spacex.com/launches">SpaceX schedule</a>
      </p>
      <UpcomingSkyEvents now={now} onOpen={onSkyEvent} />
      <h2>Planned missions and milestones</h2>
      <ul className="upcoming-list">
        {missions.map(mission => <li key={mission.id}>
          <a href={mission.source}>{mission.name}</a>
          <small>{mission.agency}</small>
          <span>{mission.milestone}</span>
        </li>)}
      </ul>
    </div>
  </aside>
}
