import { Quaternion, Vector3 } from 'three'
import { KM_PER_AU } from 'astronomy-engine'
import { EARTH_RADIUS_KM, geocentricScenePosition } from '../skyGeometry'
import { interpolateTrajectory, orbitSampleIndex } from '../../telescopes/trajectory'
import { lazyDataset } from '../../lazyDataset'

export const solarProbeIds = ['parker', 'solar-orbiter'] as const
export type SolarProbeId = typeof solarProbeIds[number]
export const isSolarProbeId = (id: string): id is SolarProbeId => (solarProbeIds as readonly string[]).includes(id)

// Horizons Sun-centered ICRF vectors from just after launch through late 2030, made by
// scripts/cache-solar-probe-ephemeris.py. Each row is Unix milliseconds, kilometers, and kilometers per second.
// Parker Solar Probe has 6 hour steps and 1 hour steps near each perihelion. Solar Orbiter has 12 hour steps.
// About 2.4 MB of JSON, so it loads as its own chunk. Until it arrives every lookup reports no data.
export const solarProbeEphemerides = lazyDataset(() => Promise.all([
  import('./parker-solar-probe-ephemeris.json'),
  import('./solar-orbiter-ephemeris.json'),
]).then(([parker, orbiter]): Record<SolarProbeId, number[][]> => ({
  parker: parker.default as number[][],
  'solar-orbiter': orbiter.default as number[][],
})))

const noRows: number[][] = []
const rowsFor = (id: SolarProbeId) => solarProbeEphemerides.get()?.[id] ?? noRows

export const sunRadiusKm = 695_700

export const solarProbeCraft = {
  parker: {
    name: 'Parker Solar Probe',
    agency: 'NASA',
    color: '#ff9f5a',
    horizons: -96,
    launched: 'August 12, 2018',
    /** Longest dimension of the NASA model in meters (antennas and magnetometer boom included). */
    meters: 6.6,
    model: 'https://science.nasa.gov/resource/parker-solar-probe-3d-model/',
    modelFile: 'sun/probes/parker-solar-probe.glb',
    missionSource: 'https://science.nasa.gov/mission/parker-solar-probe/',
  },
  'solar-orbiter': {
    name: 'Solar Orbiter',
    agency: 'ESA / NASA',
    color: '#7fd1ff',
    horizons: -144,
    launched: 'February 9, 2020 (February 10 UTC)',
    /** Longest published dimension with the solar arrays deployed. */
    meters: 18,
    model: 'https://scifleet.esa.int/#/model-downloads',
    modelFile: 'sun/probes/solar-orbiter.glb',
    missionSource: 'https://science.nasa.gov/mission/solar-orbiter/',
  },
} as const

export const solarProbeHorizonsSource = 'https://ssd.jpl.nasa.gov/horizons/'
export const solarOrbiterFlybySource = 'https://www.esa.int/articles/about-us/directorates/science/solar-orbiter/solar-orbiter-perihelia-and-flybys'

export const solarProbeSceneLength = (id: SolarProbeId) => solarProbeCraft[id].meters * 0.001 / EARTH_RADIUS_KM

/** Heat shield (model -Z) aimed at the Sun, which both spacecraft keep facing. */
export function solarProbeAttitude(position: Vector3, sun: Vector3) {
  const towardSun = sun.clone().sub(position)
  const attitude = new Quaternion()
  if (towardSun.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 0, -1), towardSun.normalize())
  return attitude
}

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const dateTimeFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' })

export const solarProbeDate = (epoch: number) => dateTimeFormat.format(new Date(epoch)) + ' UTC'

export function solarProbeCoverage(id: SolarProbeId) {
  const rows = rowsFor(id)
  if (!rows.length) return null
  return dateFormat.formatRange(new Date(rows[0][0]), new Date(rows[rows.length - 1][0])) + ' UTC'
}

function fraction(id: SolarProbeId, epoch: number) {
  const rows = rowsFor(id)
  if (!rows.length || epoch < rows[0][0] || epoch > rows[rows.length - 1][0]) return null
  const index = orbitSampleIndex(rows, epoch)
  const next = rows[index]
  if (index === 0 || next[0] === epoch) return { index, t: 0 }
  return { index, t: (epoch - rows[index - 1][0]) / (next[0] - rows[index - 1][0]) }
}

/** Offset from the Sun in scene units, or null outside the sampled dates. */
export function solarProbeOffset(id: SolarProbeId, epoch: number) {
  const place = fraction(id, epoch)
  if (!place) return null
  const rows = rowsFor(id)
  const next = rows[place.index]
  if (place.t === 0) return geocentricScenePosition(next.slice(1, 4))
  return geocentricScenePosition(interpolateTrajectory(rows[place.index - 1], next, place.t))
}

/** Speed relative to the Sun in km/s. */
export function solarProbeSpeed(id: SolarProbeId, epoch: number) {
  const place = fraction(id, epoch)
  if (!place) return null
  const rows = rowsFor(id)
  const next = rows[place.index]
  const velocity = place.t === 0 ? next.slice(4, 7) : [4, 5, 6].map(axis => {
    const previous = rows[place.index - 1]
    return previous[axis] + (next[axis] - previous[axis]) * place.t
  })
  return Math.hypot(...velocity)
}

export function solarProbePath(id: SolarProbeId) {
  return rowsFor(id).map(sample => geocentricScenePosition(sample.slice(1, 4)))
}

export function solarProbeSunDistance(offset: Vector3) {
  return offset.length() * EARTH_RADIUS_KM
}

export type SolarProbePerihelion = { epoch: number; distanceKm: number; speed: number }

const perihelionCache = new WeakMap<number[][], SolarProbePerihelion[]>()

/** Every local minimum of the distance from the Sun in the sampled data. */
export function solarProbePerihelia(id: SolarProbeId): SolarProbePerihelion[] {
  const rows = rowsFor(id)
  if (!rows.length) return []
  const cached = perihelionCache.get(rows)
  if (cached) return cached
  const distance = (row: number[]) => Math.hypot(row[1], row[2], row[3])
  const found: SolarProbePerihelion[] = []
  for (let i = 1; i < rows.length - 1; i++) {
    const here = distance(rows[i])
    if (here < distance(rows[i - 1]) && here <= distance(rows[i + 1])) {
      found.push({ epoch: rows[i][0], distanceKm: here, speed: Math.hypot(rows[i][4], rows[i][5], rows[i][6]) })
    }
  }
  perihelionCache.set(rows, found)
  return found
}

/** The perihelia on either side of an epoch, for the "Where it is" readout. */
export function solarProbePerihelionAround(id: SolarProbeId, epoch: number) {
  const all = solarProbePerihelia(id)
  const next = all.findIndex(item => item.epoch > epoch)
  if (next === -1) return { previous: all[all.length - 1] ?? null, next: null, count: all.length }
  return { previous: next > 0 ? all[next - 1] : null, next: all[next], count: next }
}

export type SolarProbeEvent = {
  id: string
  craft: SolarProbeId
  title: string
  epoch: number
  summary: string
  kind: 'launch' | 'venus' | 'earth' | 'perihelion' | 'corona'
  source: string
}

const horizonsClosestApproach = 'Closest approach from JPL Horizons vectors, to the minute.'

const fixedEvents: SolarProbeEvent[] = [
  {
    id: 'parker-launch', craft: 'parker', title: 'Launch', kind: 'launch',
    epoch: Date.UTC(2018, 7, 12, 9, 0),
    summary: 'Parker Solar Probe lifted off on a Delta IV Heavy at 07:31 UTC on August 12, 2018. The Horizons trajectory starts at 09:00 UTC, so the clock jumps to then.',
    source: 'https://science.nasa.gov/mission/parker-solar-probe/',
  },
  ...([
    [Date.UTC(2018, 9, 3, 8, 44), 1, 'The first of seven Venus gravity assists. Each one slows the spacecraft, which lets it fall closer to the Sun.'],
    [Date.UTC(2019, 11, 26, 18, 15), 2, 'The second Venus flyby tightened the orbit again.'],
    [Date.UTC(2020, 6, 11, 3, 24), 3, 'The third Venus flyby.'],
    [Date.UTC(2021, 1, 20, 20, 6), 4, 'The fourth Venus flyby.'],
    [Date.UTC(2021, 9, 16, 9, 31), 5, 'The fifth Venus flyby, a few months after Parker first flew through the corona.'],
    [Date.UTC(2023, 7, 21, 12, 3), 6, 'The sixth Venus flyby set up the last few close orbits.'],
    [Date.UTC(2024, 10, 6, 18, 44), 7, 'The seventh and final Venus flyby put Parker on its closest orbit, which repeats every 88 days.'],
  ] as const).map(([epoch, number, summary]): SolarProbeEvent => ({
    id: 'parker-venus-' + number, craft: 'parker', title: `Venus flyby ${number} of 7`, kind: 'venus', epoch,
    summary: summary + ' ' + horizonsClosestApproach, source: solarProbeHorizonsSource,
  })),
  {
    id: 'parker-corona', craft: 'parker', title: 'First flight through the corona', kind: 'corona',
    epoch: Date.UTC(2021, 3, 28, 12, 0),
    summary: 'On April 28, 2021, during its eighth close approach, Parker crossed into the Sun’s corona for the first time. NASA announced it on December 14, 2021. A date without a published hour is placed at 12:00 UTC.',
    source: 'https://science.nasa.gov/mission/parker-solar-probe/',
  },
  {
    id: 'solar-orbiter-launch', craft: 'solar-orbiter', title: 'Launch', kind: 'launch',
    epoch: Date.UTC(2020, 1, 10, 12, 0),
    summary: 'Solar Orbiter launched from Cape Canaveral on the night of February 9, 2020 (February 10 UTC) on an Atlas V. The Horizons trajectory starts at 12:00 UTC on February 10, so the clock jumps to then.',
    source: 'https://science.nasa.gov/mission/solar-orbiter/',
  },
  ...([
    [Date.UTC(2020, 11, 27, 12, 39), 'Venus flyby 1', 'venus', 'The first Venus gravity assist. ESA said no pictures of Venus were possible, because the spacecraft must keep facing the Sun.'],
    [Date.UTC(2021, 7, 9, 4, 41), 'Venus flyby 2', 'venus', 'The second Venus gravity assist.'],
    [Date.UTC(2021, 10, 27, 4, 31), 'Earth flyby', 'earth', 'A gravity assist at Earth, about 6,800 km from its center, set up the following Venus flybys.'],
    [Date.UTC(2022, 8, 4, 1, 26), 'Venus flyby 3', 'venus', 'The third Venus gravity assist, which brought the orbit down to about 0.29 AU.'],
    [Date.UTC(2025, 1, 18, 20, 49), 'Venus flyby 4', 'venus', 'ESA reports a pass within 379 km of Venus. It tilted the orbit from about 7.7° to about 17° to the Sun’s equator, so the cameras could see the Sun’s south pole.'],
    [Date.UTC(2026, 11, 24, 22, 58), 'Venus flyby 5', 'venus', 'Solar Orbiter flew past Venus on December 24, 2026. ESA’s plan for this flyby was to raise the tilt to about 24° and start the high-latitude part of the mission. Later flybys are planned to reach 33°.'],
    [Date.UTC(2028, 2, 18, 8, 16), 'Venus flyby 6', 'venus', 'ESA lists this planned flyby for March 18, 2028, one of the later passes that raise the orbit toward 33°.'],
    [Date.UTC(2029, 5, 10, 17, 41), 'Venus flyby 7', 'venus', 'ESA lists this planned flyby for June 10, 2029.'],
    [Date.UTC(2030, 8, 3, 2, 58), 'Venus flyby 8', 'venus', 'The Horizons prediction places this planned flyby on September 3, 2030. ESA’s table lists September 2, and says the dates can change.'],
  ] as const).map(([epoch, title, kind, summary]): SolarProbeEvent => ({
    id: 'solar-orbiter-' + title.toLowerCase().replace(/\s+/g, '-'), craft: 'solar-orbiter', title, kind, epoch,
    summary: summary + ' ' + horizonsClosestApproach, source: solarOrbiterFlybySource,
  })),
]

const auText = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 })
const millions = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

/** Launch, flybys, and each perihelion that came closer to the Sun than every one before it, in date order. */
export function solarProbeEvents(id: SolarProbeId): SolarProbeEvent[] {
  const records: SolarProbeEvent[] = []
  let closest = Infinity
  solarProbePerihelia(id).forEach((perihelion, index) => {
    if (perihelion.distanceKm >= closest * 0.99) return
    closest = perihelion.distanceKm
    const au = perihelion.distanceKm / KM_PER_AU
    records.push({
      id: id + '-perihelion-' + (index + 1), craft: id, kind: 'perihelion',
      title: `Perihelion ${index + 1} · ${auText.format(au)} AU`,
      epoch: perihelion.epoch,
      summary: `A new closest approach to the Sun: ${millions.format(perihelion.distanceKm / 1_000_000)} million km from its center `
        + `(${millions.format((perihelion.distanceKm - sunRadiusKm) / 1_000_000)} million km above the visible surface), moving at ${auText.format(perihelion.speed)} km/s. `
        + 'Times are to the hour, from the sample spacing.',
      source: solarProbeHorizonsSource,
    })
  })
  return [...fixedEvents.filter(event => event.craft === id), ...records].sort((a, b) => a.epoch - b.epoch)
}

export function solarProbeEvent(eventId: string) {
  for (const id of solarProbeIds) {
    const found = solarProbeEvents(id).find(event => event.id === eventId)
    if (found) return found
  }
  return null
}
