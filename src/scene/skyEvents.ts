import { Constellation, KM_PER_AU } from 'astronomy-engine'
import { Vector3 } from 'three'
import { lazyDataset } from '../lazyDataset'
import { planets } from './bodies/planets'
import type { PlanetId } from './bodies/planets'
import { solarSystemAt } from './bodies/solarSystem'
import type { SolarSystemState } from './bodies/solarSystem'
import { skyCoordinates, skyDirection } from './skyGeometry'

type SkyEventKind = 'solar' | 'lunar' | 'transit' | 'meteor' | 'conjunction' | 'opposition' | 'elongation'
  | 'brightness' | 'season' | 'apsis' | 'moon' | 'rings' | 'asteroid'
type SkyBody = 'sun' | 'moon' | PlanetId
type SkyEventRecord = {
  k: SkyEventKind; t: number; s?: string; b?: SkyBody; c?: SkyBody; i?: number
  o?: number; lat?: number; lon?: number; d?: number; dt?: number; p?: number
  v?: number; m?: number; x?: number; au?: number; km?: number; ra?: number; dec?: number
}
type MeteorShower = { code: string; name: string; active: string; longitude: number; ra: number; dec: number; speed: number; zhr?: number; parent?: string }
type AsteroidApproach = { des: string; name: string; au: number; speed: number; h: number; sigma: string }
type SkyEventFile = { built: string; showers: MeteorShower[]; asteroids: AsteroidApproach[]; events: SkyEventRecord[] }

export type SkyEventGroup = 'eclipse' | 'transit' | 'meteor' | 'conjunction' | 'planet' | 'moon' | 'season' | 'asteroid'
export const skyEventGroups: Record<SkyEventGroup, { label: string; color: string }> = {
  eclipse: { label: 'Eclipses', color: '#ffcf6e' },
  transit: { label: 'Transits', color: '#ff9f7a' },
  meteor: { label: 'Meteor showers', color: '#8fd3ff' },
  conjunction: { label: 'Conjunctions', color: '#f2a6d8' },
  planet: { label: 'Planets', color: '#a8e6b4' },
  moon: { label: 'Full Moons', color: '#e4e8f2' },
  season: { label: 'Seasons', color: '#c9e58a' },
  asteroid: { label: 'Asteroid flybys', color: '#d6b8ff' },
}
export const skyEventGroupIds = Object.keys(skyEventGroups) as SkyEventGroup[]

export const skyEventSources = {
  engine: { label: 'Astronomy Engine', url: 'https://github.com/cosinekitty/astronomy' },
  meteors: { label: 'IMO Meteor Shower Calendar', url: 'https://www.imo.net/calendar/' },
  asteroids: { label: 'JPL close approaches', url: 'https://cneos.jpl.nasa.gov/ca/' },
  eclipses: { label: 'NASA eclipse guide', url: 'https://science.nasa.gov/eclipses/' },
}

export type SkyEvent = {
  id: string
  kind: SkyEventKind
  group: SkyEventGroup
  name: string
  time: number
  summary: string
  description: string
  facts: { label: string; value: string }[]
  bodies: SkyBody[]
  radiant?: { ra: number; dec: number; label: string }
  shadow?: number
  distanceKm?: number
  speedKmPerSecond?: number
  fov: number
  highlight: boolean
  source: { label: string; url: string }
}

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const dateTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const dayOnly = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' })

export const formatSkyEventTime = (time: number) => dateTime.format(time) + ' UTC'
export const formatSkyEventDay = (time: number) => dayOnly.format(time)

function bodyLabel(body: SkyBody) {
  return body === 'sun' ? 'Sun' : body === 'moon' ? 'Moon' : planets[body].name
}

function capitalize(value: string) {
  return value[0].toUpperCase() + value.slice(1)
}

function duration(minutes: number) {
  const seconds = Math.round(minutes * 60)
  if (seconds < 3600) return Math.floor(seconds / 60) + ' min ' + seconds % 60 + ' s'
  const whole = Math.round(seconds / 60)
  return Math.floor(whole / 60) + ' h ' + whole % 60 + ' min'
}

function place(lat: number, lon: number) {
  return Math.abs(lat).toFixed(1) + '° ' + (lat < 0 ? 'S' : 'N') + ', ' + Math.abs(lon).toFixed(1) + '° ' + (lon < 0 ? 'W' : 'E')
}

function kilometers(au: number) {
  return whole.format(Math.round(au * KM_PER_AU / 1000) * 1000) + ' km'
}

function uncertainty(sigma: string) {
  const match = /^(?:(\d+)_)?(\d+):(\d+)$/.exec(sigma)
  if (!match) return null
  const minutes = Number(match[1] ?? 0) * 1440 + Number(match[2]) * 60 + Number(match[3])
  return minutes >= 10 ? '±' + duration(minutes) : null
}

const seasonNames: Record<string, [string, string]> = {
  march: ['March equinox', 'The Sun crosses the celestial equator heading north. Day and night are nearly equal everywhere.'],
  june: ['June solstice', 'The Sun reaches its northernmost point in the sky. This is the longest day in the Northern Hemisphere and the shortest in the Southern Hemisphere.'],
  september: ['September equinox', 'The Sun crosses the celestial equator heading south. Day and night are nearly equal everywhere.'],
  december: ['December solstice', 'The Sun reaches its southernmost point in the sky. This is the shortest day in the Northern Hemisphere and the longest in the Southern Hemisphere.'],
}

function buildEvent(record: SkyEventRecord, file: SkyEventFile): SkyEvent {
  const time = record.t * 60000
  const base = {
    id: [record.k, record.t, record.i ?? record.b ?? '', record.c ?? ''].join('-'),
    kind: record.k, time, source: skyEventSources.engine,
  }
  const facts: SkyEvent['facts'] = []
  const fact = (label: string, value: string) => facts.push({ label, value })
  const body = record.b as PlanetId
  const name = body ? bodyLabel(body) : ''

  switch (record.k) {
    case 'solar': {
      const kind = record.s!
      if (record.o !== undefined) fact('Sun covered at the peak', Math.round(record.o * 100) + '%')
      if (record.d !== undefined) fact(kind === 'total' ? 'Longest totality' : 'Longest annular phase', duration(record.d))
      if (record.lat !== undefined && record.lon !== undefined) fact('Peak location', place(record.lat, record.lon))
      const description = kind === 'total'
        ? 'The Moon completely covers the Sun along a narrow path across Earth.'
        : kind === 'annular'
          ? 'The Moon passes in front of the Sun and leaves a bright ring of sunlight around it.'
          : 'The Moon covers part of the Sun. No place on Earth sees a total or annular eclipse.'
      return {
        ...base, group: 'eclipse', name: capitalize(kind) + ' solar eclipse', summary: 'Solar eclipse', description, facts,
        bodies: ['sun', 'moon'], fov: 3, highlight: true, source: skyEventSources.eclipses,
      }
    }
    case 'lunar': {
      const kind = record.s!
      if (record.o) fact('Moon in Earth’s shadow', Math.round(record.o * 100) + '%')
      if (record.dt) fact('Totality', duration(record.dt))
      if (record.d) fact('Partial phase', duration(record.d))
      if (record.p) fact('Whole eclipse', duration(record.p))
      const description = kind === 'total'
        ? 'The whole Moon moves into Earth’s dark shadow and often turns red. Anyone with the Moon above the horizon can see it.'
        : kind === 'partial'
          ? 'Part of the Moon moves into Earth’s dark shadow. Anyone with the Moon above the horizon can see it.'
          : 'The Moon passes through the faint outer part of Earth’s shadow and dims slightly.'
      return {
        ...base, group: 'eclipse', name: capitalize(kind) + ' lunar eclipse', summary: 'Lunar eclipse', description, facts,
        bodies: ['moon'], shadow: record.o || undefined, fov: 3, highlight: kind !== 'penumbral', source: skyEventSources.eclipses,
      }
    }
    case 'transit':
      fact('Duration', duration(record.d!))
      fact('Closest to the Sun’s center', record.v + ' arcminutes')
      return {
        ...base, group: 'transit', name: 'Transit of ' + name, summary: 'Transit', facts,
        description: name + ' crosses in front of the Sun as a small dark dot. Viewing needs a proper solar filter.',
        bodies: ['sun', body], fov: 1.5, highlight: true,
      }
    case 'meteor': {
      const shower = file.showers[record.i!]
      const daytime = shower.name.startsWith('Daytime')
      fact('Active', shower.active)
      fact('Peak rate', shower.zhr ? 'About ' + shower.zhr + ' meteors per hour' : 'Varies from year to year')
      fact('Speed', shower.speed + ' km/s')
      fact('Moon lit', record.m + '%')
      if (shower.parent) fact('Source', shower.parent)
      const description = daytime
        ? 'A daytime shower whose radiant is close to the Sun. It is mostly tracked by radio and radar.'
        : shower.code === 'PUP'
          ? 'A broad shower with no sharp peak. The date marks its reference radiant.'
          : 'Meteors appear to stream out from this point in the sky. The peak rate assumes a dark, clear sky with that point overhead.'
      return {
        ...base, group: 'meteor', name: shower.name, summary: shower.zhr ? 'Meteor shower · ' + shower.zhr + ' per hour' : 'Meteor shower',
        description, facts, bodies: [], radiant: { ra: shower.ra, dec: shower.dec, label: shower.name + ' radiant' },
        speedKmPerSecond: shower.speed, fov: 50, highlight: !daytime && (shower.zhr ?? 0) >= 15, source: skyEventSources.meteors,
      }
    }
    case 'conjunction': {
      const first = record.b!
      const second = record.c!
      const separation = record.v!
      fact('Closest separation', separation.toFixed(2) + '°')
      if (record.m !== undefined) fact('Moon lit', record.m + '%')
      const description = record.x
        ? 'The Moon passes close to ' + bodyLabel(second) + ' and may hide it from view for observers in part of the world.'
        : bodyLabel(first) + ' and ' + bodyLabel(second) + ' appear close together in the sky.'
      return {
        ...base, group: 'conjunction', name: bodyLabel(first) + ' and ' + bodyLabel(second),
        summary: (record.x ? 'Possible occultation' : 'Conjunction') + ' · ' + separation.toFixed(2) + '° apart',
        description, facts, bodies: [first, second], fov: Math.max(4, separation * 5),
        highlight: first !== 'moon' && separation <= 1.5,
      }
    }
    case 'opposition':
      fact('Brightness', 'Magnitude ' + record.v)
      fact('Distance from Earth', record.au + ' AU')
      return {
        ...base, group: 'planet', name: name + ' at opposition', summary: 'Opposition · magnitude ' + record.v, facts,
        description: name + ' is opposite the Sun in the sky, so it is up all night and near its brightest for the year.',
        bodies: [body], fov: 12, highlight: body === 'mars' || body === 'jupiter' || body === 'saturn',
      }
    case 'elongation':
      fact('Angle from the Sun', record.v + '°')
      fact('Best seen', record.s === 'morning' ? 'Before sunrise' : 'After sunset')
      return {
        ...base, group: 'planet', name: name + ' at greatest ' + record.s + ' elongation', summary: 'Greatest elongation · ' + record.v + '°', facts,
        description: name + ' reaches its widest angle from the Sun, which makes it easier to spot in twilight.',
        bodies: [body, 'sun'], fov: Math.min(100, record.v! * 1.6), highlight: body === 'venus',
      }
    case 'brightness':
      fact('Brightness', 'Magnitude ' + record.v)
      fact('Best seen', record.s === 'morning' ? 'Before sunrise' : 'After sunset')
      return {
        ...base, group: 'planet', name: 'Venus at its brightest', summary: 'Peak brightness · magnitude ' + record.v, facts,
        description: 'Venus reaches its peak brightness in the ' + record.s + ' sky.',
        bodies: ['venus'], fov: 12, highlight: true,
      }
    case 'rings':
      return {
        ...base, group: 'planet', name: 'Saturn’s rings edge-on', summary: 'Ring-plane crossing', facts,
        description: 'Earth crosses the plane of Saturn’s rings, so the rings appear as a thin line and nearly disappear.',
        bodies: ['saturn'], fov: 8, highlight: true,
      }
    case 'season': {
      const [title, description] = seasonNames[record.s!]
      return { ...base, group: 'season', name: title, summary: 'Season', description, facts, bodies: ['sun'], fov: 20, highlight: true }
    }
    case 'apsis': {
      const closest = record.s === 'perihelion'
      fact('Distance from the Sun', kilometers(record.au!))
      return {
        ...base, group: 'season', name: closest ? 'Earth at perihelion' : 'Earth at aphelion', summary: closest ? 'Closest to the Sun' : 'Farthest from the Sun', facts,
        description: closest ? 'Earth reaches the closest point to the Sun in its orbit.' : 'Earth reaches the farthest point from the Sun in its orbit.',
        bodies: ['sun'], fov: 20, highlight: false,
      }
    }
    case 'moon': {
      const perigee = record.s === 'perigee'
      fact('Distance from Earth', whole.format(record.km!) + ' km')
      return {
        ...base, group: 'moon', name: perigee ? 'Supermoon' : 'Full Moon', summary: perigee ? 'Full Moon near perigee' : 'Full Moon', facts,
        description: perigee
          ? 'The full Moon falls within a day of its closest point to Earth, so it looks slightly larger and brighter.'
          : 'The Moon is opposite the Sun, and its whole near side is lit.',
        bodies: ['moon'], fov: 3, highlight: perigee,
      }
    }
    case 'asteroid': {
      const asteroid = file.asteroids[record.i!]
      const lunarDistances = asteroid.au * KM_PER_AU / 384400
      fact('Closest distance', kilometers(asteroid.au) + ' (' + lunarDistances.toFixed(lunarDistances < 1 ? 2 : 1) + '× the Moon’s distance)')
      fact('Speed', asteroid.speed + ' km/s')
      if (record.v !== undefined) fact('Brightness', 'Magnitude ' + record.v)
      const spread = uncertainty(asteroid.sigma)
      if (spread) fact('Timing uncertainty', spread)
      return {
        ...base, group: 'asteroid', name: asteroid.name, summary: 'Asteroid flyby · ' + kilometers(asteroid.au), facts,
        description: 'This asteroid makes its closest approach to Earth.',
        bodies: [], radiant: { ra: record.ra!, dec: record.dec!, label: asteroid.name }, distanceKm: asteroid.au * KM_PER_AU, speedKmPerSecond: asteroid.speed, fov: 12,
        highlight: lunarDistances < 2 || (record.v ?? 99) < 12,
        source: { label: 'JPL Small-Body Database', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=' + encodeURIComponent(asteroid.des) },
      }
    }
  }
}

export const skyEventCatalog = lazyDataset(() => import('./sky-events.json').then(module => {
  const file = module.default as unknown as SkyEventFile
  return file.events.map(record => buildEvent(record, file))
}))

export function upcomingSkyEvents(events: readonly SkyEvent[], now: number) {
  return events.filter(event => event.time >= now)
}

export function skyBodyPosition(system: SolarSystemState, body: SkyBody) {
  return body === 'sun' ? system.sun : body === 'moon' ? system.moon : system.planets[body].position
}

export function skyBodyName(body: SkyBody) {
  return bodyLabel(body)
}

export function skyBodyColor(body: SkyBody) {
  return body === 'sun' ? '#ffd36e' : body === 'moon' ? '#e6e6e6' : planets[body].color
}

export function skyEventAim(event: SkyEvent, system: SolarSystemState) {
  if (event.radiant) return skyDirection(event.radiant.ra, event.radiant.dec)
  const aim = new Vector3()
  for (const body of event.bodies) aim.add(skyBodyPosition(system, body).clone().normalize())
  return aim.normalize()
}

export function skyEventFrame(event: SkyEvent, aspect: number) {
  const system = solarSystemAt(new Date(event.time))
  const aim = skyEventAim(event, system)
  const height = 1.03
  let observer = aim.clone().multiplyScalar(height)
  if (event.kind === 'solar' || event.kind === 'transit') {
    // Stand on the line through the Sun and the passing body, as close to Earth as possible.
    const passing = skyBodyPosition(system, event.bodies[1])
    const axis = passing.clone().sub(system.sun).normalize()
    const closest = passing.clone().addScaledVector(axis, -passing.dot(axis))
    const offset = closest.length()
    if (offset < height) observer = closest.addScaledVector(axis, -Math.sqrt(height * height - offset * offset))
    else if (event.kind === 'solar') observer = closest.setLength(height)
  }
  const direction = event.radiant ? aim : skyBodyPosition(system, event.bodies[0]).clone().sub(observer).normalize()
  if (!event.radiant && event.bodies.length > 1) {
    direction.set(0, 0, 0)
    for (const body of event.bodies) direction.add(skyBodyPosition(system, body).clone().sub(observer).normalize())
    direction.normalize()
  }
  return { observer, direction, fov: Math.min(110, event.fov / Math.min(aspect, 1)) }
}

export function skyEventLocation(event: SkyEvent) {
  const { ra, dec } = event.radiant ?? skyCoordinates(skyEventAim(event, solarSystemAt(new Date(event.time))))
  return { ra, dec, constellation: Constellation(ra / 15, dec).name }
}
