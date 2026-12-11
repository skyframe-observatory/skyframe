import { useEffect, useState } from 'react'
import { artemisMissions } from '../missions/lunar/lunarMissions'
import { upcomingMissions } from '../missions/upcomingMissions'

const launchApi = 'https://ll.thespacedevs.com/2.3.0/launches/'
const schedules = ['lsp__id=121', 'lsp__id=44', 'mission__agency__ids=44']
const refreshMs = 15 * 60_000
const lunarMilestones = artemisMissions
  .filter(mission => /^(Planned|Future)/.test(mission.status))
  .map(mission => ({
    id: mission.id, name: mission.name, agency: 'NASA',
    milestone: mission.period, source: mission.source,
  }))
const plannedMissions = [...new Map([...lunarMilestones, ...Object.values(upcomingMissions).flat()]
  .map(mission => [mission.id, mission])).values()]

type Launch = {
  id: string
  name: string
  net: string
  net_precision?: { name: string } | null
  status: { name: string; abbrev: string }
  launch_service_provider: { name: string }
}

type Schedule = { launches: Launch[]; unavailable: boolean }

const cached = new Map<string, { expires: number; request: Promise<Launch[]> }>()

function loadFeed(filter: string) {
  const previous = cached.get(filter)
  if (previous && previous.expires > Date.now()) return previous.request

  const entry = {
    expires: Date.now() + refreshMs,
    request: fetch(launchApi + 'upcoming/?format=json&ordering=net&limit=12&' + filter, {
      signal: AbortSignal.timeout(12_000),
    }).then(async response => {
      if (!response.ok) throw new Error('Launch schedule unavailable')
      const data = await response.json() as { results: Launch[] }
      if (!Array.isArray(data.results)) throw new Error('Invalid launch schedule')
      return data.results
    }).catch(error => {
      entry.expires = Date.now() + 5 * 60_000
      throw error
    }),
  }
  cached.set(filter, entry)
  return entry.request
}

async function loadSchedule(): Promise<Schedule> {
  const feeds = await Promise.allSettled(schedules.map(loadFeed))
  const launches = new Map<string, Launch>()
  for (const feed of feeds) {
    if (feed.status !== 'fulfilled') continue
    for (const launch of feed.value) launches.set(launch.id, launch)
  }
  return {
    launches: [...launches.values()].sort((first, second) => Date.parse(first.net) - Date.parse(second.net)),
    unavailable: feeds.some(feed => feed.status === 'rejected'),
  }
}

const localTime = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
})

function launchDate(date: Date, precision: string) {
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
  return 'Launch date to be confirmed'
}

function countdown(ms: number) {
  const minutes = Math.ceil(ms / 60_000)
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor(minutes / 60) % 24
  return [days ? days + 'd' : '', hours || days ? hours + 'h' : '', minutes % 60 + 'm'].filter(Boolean).join(' ')
}

export default function UpcomingPanel() {
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let active = true
    const refresh = () => void loadSchedule().then(data => { if (active) setSchedule(data) })
    refresh()
    const polling = window.setInterval(refresh, refreshMs)
    const clock = window.setInterval(() => setNow(Date.now()), 1000)
    return () => {
      active = false
      window.clearInterval(clock)
      window.clearInterval(polling)
    }
  }, [])

  const launches = schedule?.launches.filter(launch => {
    const date = new Date(launch.net)
    const precision = launch.net_precision?.name.toLowerCase() ?? ''
    if (!Number.isFinite(date.getTime())) return false
    if (precision === 'year') date.setUTCFullYear(date.getUTCFullYear() + 1)
    if (precision === 'month') date.setUTCMonth(date.getUTCMonth() + 1)
    if (precision === 'day') date.setUTCDate(date.getUTCDate() + 1)
    return date.getTime() > now || (launch.status.abbrev === 'TBD' && date.getTime() > now - 86_400_000)
  }) ?? []

  return <aside id="upcoming-drawer" className="panel" aria-labelledby="upcoming-heading">
    <div className="mission-content upcoming-content">
      <h1 id="upcoming-heading">Upcoming</h1>
      <h2>NASA &amp; SpaceX launches</h2>
      <p>Launch times are shown in your time zone and may change.</p>
      {!schedule && <p role="status">Loading launch schedule…</p>}
      {schedule?.unavailable && <p role="status">Part of the live schedule is unavailable. Check the official schedules below.</p>}
      {schedule && !schedule.unavailable && !launches.length && <p>No future launches are listed right now.</p>}
      <ul className="upcoming-list">
        {launches.map(launch => {
          const date = new Date(launch.net)
          const precision = launch.net_precision?.name.toLowerCase() ?? ''
          const remaining = date.getTime() - now
          const timed = /minute|second/.test(precision) && remaining > 0 && /^(Go|TBC|TBD)$/i.test(launch.status.abbrev)
          return <li key={launch.id}>
            <a href={launchApi + encodeURIComponent(launch.id) + '/'}>{launch.name}</a>
            <small>{launch.launch_service_provider.name} · {launch.status.name}</small>
            <time dateTime={launch.net}>{launchDate(date, precision)}</time>
            {timed && <span className="upcoming-countdown">T− {countdown(remaining)}</span>}
          </li>
        })}
      </ul>
      <p className="sources upcoming-sources">
        <a href="https://ll.thespacedevs.com/docs">Launch Library 2</a>
        <a href="https://www.nasa.gov/event-type/launch-schedule/">NASA schedule</a>
        <a href="https://www.spacex.com/launches">SpaceX schedule</a>
      </p>
      <h2>Planned missions and milestones</h2>
      <ul className="upcoming-list">
        {plannedMissions.map(mission => <li key={mission.id}>
          <a href={mission.source}>{mission.name}</a>
          <small>{mission.agency}</small>
          <span>{mission.milestone}</span>
        </li>)}
      </ul>
    </div>
  </aside>
}
