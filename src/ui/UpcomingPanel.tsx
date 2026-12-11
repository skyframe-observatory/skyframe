import { useEffect, useState } from 'react'
import { artemisMissions } from '../missions/lunar/lunarMissions'
import { milestoneIsCurrent, upcomingMissions } from '../missions/upcomingMissions'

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
    request: fetch(launchApi + 'upcoming/?format=json&ordering=net&limit=12&' + filter, {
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

export default function UpcomingPanel() {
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
      <p>Launch times are shown in your time zone and may change.</p>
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
        {missions.map(mission => <li key={mission.id}>
          <a href={mission.source}>{mission.name}</a>
          <small>{mission.agency}</small>
          <span>{mission.milestone}</span>
        </li>)}
      </ul>
    </div>
  </aside>
}
