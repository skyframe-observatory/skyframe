import { interpolateTrajectory, orbitSampleIndex } from './trajectory'
import data from './roman-data.json'
import extraObservations from './telescope-observations.json'
import type { ImageWcs } from '../scene/skyGeometry'

export const telescopeIds = ['roman', 'hubble', 'webb', 'chandra', 'euclid', 'tess', 'spitzer', 'gaia', 'kepler', 'iss'] as const
export type TelescopeId = typeof telescopeIds[number]
export const telescopes = {
  roman: { name: 'Roman', fullName: 'Nancy Grace Roman Space Telescope', lengthKm: 0.0127,
    modelSource: 'https://science.nasa.gov/mission/roman-space-telescope/roman-observatory/' },
  hubble: { name: 'Hubble', fullName: 'Hubble Space Telescope', lengthKm: 0.0132,
    modelSource: 'https://science.nasa.gov/3d-resources/hubble-space-telescope-a/' },
  webb: { name: 'Webb', fullName: 'James Webb Space Telescope', lengthKm: 0.0212,
    modelSource: 'https://science.nasa.gov/3d-resources/james-webb-space-telescope-b/' },
  chandra: { name: 'Chandra', fullName: 'Chandra X-ray Observatory', lengthKm: 0.0138,
    modelSource: 'https://www.si.edu/object/3d/chandra-x-ray-observatory%3A571330ee-71f5-4f81-b09e-ebb1ff0236d0' },
  euclid: { name: 'Euclid', fullName: 'Euclid Space Telescope', lengthKm: 0.0047,
    modelSource: 'https://scifleet.esa.int/model-downloads' },
  tess: { name: 'TESS', fullName: 'Transiting Exoplanet Survey Satellite', lengthKm: 0.0039,
    modelSource: 'https://asd.gsfc.nasa.gov/archive/tess/3d_model.html' },
  spitzer: { name: 'Spitzer', fullName: 'Spitzer Space Telescope', lengthKm: 0.00445,
    modelSource: 'https://science.nasa.gov/3d-resources/spitzer-space-telescope/' },
  gaia: { name: 'Gaia', fullName: 'Gaia', lengthKm: 0.0102,
    modelSource: 'https://scifleet.esa.int/downloads/gaia/' },
  kepler: { name: 'Kepler', fullName: 'Kepler Space Telescope', lengthKm: 0.0047,
    modelSource: 'https://science.nasa.gov/3d-resources/kepler-a/' },
  iss: { name: 'ISS', fullName: 'International Space Station', lengthKm: 0.109,
    modelSource: 'https://science.nasa.gov/3d-resources/international-space-station-iss-d-igoal/' },
} as const

export type Visit = { id: string; start: string; end?: string; filters: string; ra: number; dec: number; position?: number[] }
export type ArchiveExposure = { id: string; start: string; end?: string; duration?: number; filter?: string; instrument?: string }
export type Observation = {
  id: string; telescope: TelescopeId; name: string; window: string; program: string; description: string;
  image: string; thumb?: string; source: string; wcs: ImageWcs; visits: readonly Visit[];
  filters: string; instrument: string; color?: string; credit: string;
  reference?: { start: string; end?: string; position?: number[]; id: string };
  published?: string;
  productVersion?: string;
  exposures?: readonly ArchiveExposure[];
  detectorPreview?: boolean;
  linearizedFrame?: boolean;
  approximateFrame?: boolean;
  distanceLy?: number;
  variedDistance?: boolean;
}

const archive = 'https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets'
const asset = (file: string) => import.meta.env.BASE_URL + file

const romanObservations = [
  {
    id: 'fornax', name: 'Fornax A', window: 'November 10–11, 2026 UTC', program: '1060 · CAR-169.2',
    description: 'Roman captured Fornax A and the nearby spiral galaxy NGC 1317 in the same field. Faint shells around Fornax A trace its merger history.',
    image: asset('fornax-a-replay.webp'), thumb: asset('fornax-a-thumb.webp'), source: 'https://science.nasa.gov/asset/roman/fornax-a/',
    wcs: data.wcs.fornax, visits: data.visits.fornax, filters: 'F062, F146, F158, F213',
    color: 'F062 blue · F158 green · F213 red · F146 luminance',
    productVersion: 'MAST product level 2',
    distanceLy: 60_000_000,
  },
  {
    id: 'carina', name: 'Carina Nebula Complex', window: 'October 23, 2026 UTC', program: '1059 · CAR-169.1',
    description: 'This mosaic takes in three regions of a stellar nursery, including Gum 31, where young stars have carved a bubble in the surrounding gas.',
    image: asset('carina.jpg'), thumb: asset('carina-thumb.webp'), source: 'https://www.stsci.edu/contents/media/images/01M8PNH1R695ME1QFH6XFKF164',
    wcs: data.wcs.carina, visits: data.visits.carina, filters: 'F062, F087, F106, F129, F158, F184, F213',
    color: 'F062 + F087 blue · F106 + F129 green · F158 + F184 + F213 red',
    productVersion: 'MAST product level 2',
    distanceLy: 7600,
  },
  {
    id: 'lmc', name: 'Large Magellanic Cloud', window: 'November 9–10, 2026 UTC', program: '1006 · CAR-138',
    description: 'Roman imaged the dense stellar bar of this neighboring galaxy, including stars that regularly brighten and fade.',
    image: asset('lmc.jpg'), thumb: asset('lmc-thumb.webp'), source: 'https://science.nasa.gov/asset/roman/large-magellanic-cloud/',
    wcs: data.wcs.lmc, visits: data.visits.lmc, filters: 'F062, F087, F106, F146, F158, F184, F213',
    color: 'F062 blue · F087 + F106 cyan · F146 + F158 green · F184 orange · F213 red',
    productVersion: 'MAST product level 2',
    distanceLy: 163_000,
  },
].map(observation => ({
  ...observation, telescope: 'roman' as const, instrument: 'Wide Field Instrument',
  credit: 'NASA, STScI, Caltech/IPAC',
}))

export const observations: Observation[] = [
  ...romanObservations,
  ...extraObservations.map(observation => ({
    ...observation, telescope: observation.telescope as TelescopeId,
    image: asset('telescopes/' + observation.id + '.webp'),
    thumb: asset('telescopes/' + observation.id + '-thumb.webp'), visits: [],
  })),
]
export const archiveSource = archive
export const trajectorySource = 'https://ssd.jpl.nasa.gov/horizons/'
export const romanOrbitSamples = data.current
const coverageDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' })
export const currentCoverage = coverageDate.formatRange(
  new Date(romanOrbitSamples[0][0]), new Date(romanOrbitSamples.at(-1)![0]),
) + ' UTC'

export function currentRomanPosition(time: number) {
  const rows = data.current
  if (time < rows[0][0] || time > rows[rows.length - 1][0]) return null
  const index = orbitSampleIndex(rows, time)
  if (index === 0 || rows[index][0] === time) return rows[index].slice(1, 4)
  const a = rows[index - 1]
  const b = rows[index]
  const weight = (time - a[0]) / (b[0] - a[0])
  return interpolateTrajectory(a, b, weight)
}

export function formatVisit(visit: { start: string }) {
  return visit.start.slice(0, 19).replace('T', ' ') + ' UTC'
}

export function formatStamp(stamp: string) {
  return stamp.slice(0, 19).replace('T', ' ') + ' UTC'
}

function finitePosition(position?: number[] | null): position is number[] {
  return Array.isArray(position) && position.length === 3 && position.every(Number.isFinite)
}

export function spacecraftPosition(observation: Observation, visit?: Visit | null) {
  if (visit) return finitePosition(visit.position) ? visit.position : null
  const visitPosition = observation.visits[0]?.position
  if (finitePosition(visitPosition)) return visitPosition
  const referencePosition = observation.reference?.position
  return finitePosition(referencePosition) ? referencePosition : null
}

export function isSkyOnlyReplay(observation: Observation, visit?: Visit | null) {
  return spacecraftPosition(observation, visit) === null
}

function parseUtc(stamp: string) {
  const value = Date.parse(stamp)
  return Number.isFinite(value) ? value : null
}

function isoStamp(time: number) {
  return new Date(time).toISOString()
}

export function midpointStamp(start: string, end: string) {
  const from = parseUtc(start)
  const to = parseUtc(end)
  if (from === null || to === null || to <= from) return start
  return isoStamp((from + to) / 2)
}

export function parseWindowInterval(window: string) {
  const sameDay = window.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) to (\d{2}:\d{2}:\d{2}) UTC$/)
  if (sameDay) return { start: sameDay[1] + 'T' + sameDay[2] + 'Z', end: sameDay[1] + 'T' + sameDay[3] + 'Z' }
  const span = window.match(/^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) to (\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) UTC$/)
  if (span) return { start: span[1].replace(' ', 'T') + 'Z', end: span[2].replace(' ', 'T') + 'Z' }
  return null
}

function exposureEnd(exposure: ArchiveExposure) {
  if (exposure.end) return exposure.end
  if (exposure.duration && exposure.duration > 0) {
    const start = parseUtc(exposure.start)
    if (start !== null) return isoStamp(start + exposure.duration * 1000)
  }
  return null
}

export function captureInterval(observation: Observation, visit?: Visit | null) {
  if (visit) return { start: visit.start, end: visit.end ?? visit.start }
  const window = parseWindowInterval(observation.window)
  if (window) return window
  if (observation.reference?.end) return { start: observation.reference.start, end: observation.reference.end }
  const exposures = [...(observation.exposures ?? [])].sort((a, b) => a.start.localeCompare(b.start))
  if (exposures.length) {
    const first = exposures[0]
    const last = exposures[exposures.length - 1]
    return { start: first.start, end: exposureEnd(last) ?? last.start }
  }
  if (observation.reference) return { start: observation.reference.start, end: observation.reference.start }
  if (observation.visits[0]) return { start: observation.visits[0].start, end: observation.visits[0].end ?? observation.visits[0].start }
  return null
}

export function formatCaptureInterval(observation: Observation, visit?: Visit | null) {
  const interval = captureInterval(observation, visit)
  if (!interval) return observation.window
  if (interval.start === interval.end) return formatStamp(interval.start)
  return formatVisitSpan(interval)
}

/** Individual visits and single exposures open at the midpoint of the recorded interval. Composites keep the reference start. */
export function replayTimestamp(observation: Observation, visit?: Visit | null) {
  if (visit?.end) return midpointStamp(visit.start, visit.end)
  if (visit) return visit.start
  const exposures = observation.exposures ?? []
  const single = exposures.length <= 1 && observation.visits.length === 0
  if (single) {
    const interval = captureInterval(observation)
    if (interval && interval.end !== interval.start) {
      const start = parseUtc(interval.start)
      const end = parseUtc(interval.end)
      // A mosaic campaign is a composite, so the replay stays on the archive reference time.
      if (start !== null && end !== null && end - start > 2 * 86_400_000) {
        return observation.reference?.start ?? interval.start
      }
      return midpointStamp(interval.start, interval.end)
    }
  }
  return observation.reference?.start ?? observation.visits[0]?.start ?? ''
}

export function formatDuration(seconds: number) {
  if (seconds >= 3600) {
    const hours = seconds / 3600
    return (Math.round(hours * 100) / 100).toLocaleString('en-US') + (hours === 1 ? ' hour' : ' hours')
  }
  if (seconds >= 60) {
    const minutes = seconds / 60
    return (Math.round(minutes * 100) / 100).toLocaleString('en-US') + (minutes === 1 ? ' minute' : ' minutes')
  }
  return (Math.round(seconds * 100) / 100).toLocaleString('en-US') + (seconds === 1 ? ' second' : ' seconds')
}

export function integrationTime(observation: Observation, visit?: Visit | null) {
  const exposures = observation.exposures ?? []
  const durations = exposures.map(exposure => exposure.duration).filter((value): value is number => typeof value === 'number' && value > 0)
  if (!visit && durations.length && durations.length === exposures.length) return durations.reduce((sum, value) => sum + value, 0)
  if (!visit && exposures.length === 1) {
    const end = exposureEnd(exposures[0])
    const start = parseUtc(exposures[0].start)
    const stop = end ? parseUtc(end) : null
    if (start !== null && stop !== null && stop > start) return (stop - start) / 1000
  }
  if (!visit && observation.reference?.end && (exposures.length <= 1)) {
    const start = parseUtc(observation.reference.start)
    const end = parseUtc(observation.reference.end)
    if (start !== null && end !== null && end > start) return (end - start) / 1000
  }
  return null
}

/** Pause between visits while playing: unhurried for a few visits, brisk for a long program. */
export function visitStepDelay(visitCount: number) {
  return Math.round(Math.min(2500, Math.max(300, 90_000 / Math.max(1, visitCount))))
}

/** "F213×18" reads as exposures in one filter; every exposure records all 18 Wide Field detectors. */
export function visitSummary(visit: { filters: string }) {
  const [band, count] = visit.filters.split('×')
  const exposures = Number(count)
  if (!band || !Number.isInteger(exposures)) return visit.filters
  return band + ' · ' + exposures + (exposures === 1 ? ' exposure' : ' exposures') + ' × 18 detectors'
}

/** Exact UTC bounds of a visit: the first exposure start to the last exposure end. */
export function formatVisitSpan(visit: { start: string; end?: string }) {
  if (!visit.end) return formatVisit(visit)
  const day = visit.start.slice(0, 10)
  const end = visit.end.slice(0, 10) === day ? visit.end.slice(11, 19) : visit.end.slice(0, 19).replace('T', ' ')
  return visit.start.slice(0, 19).replace('T', ' ') + ' to ' + end + ' UTC'
}

export function formatTargetDistance(lightYears: number) {
  const compact = (value: number) => (Math.round(value * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })
  if (lightYears >= 1_000_000_000) return compact(lightYears / 1_000_000_000) + ' billion light-years'
  if (lightYears >= 1_000_000) return compact(lightYears / 1_000_000) + ' million light-years'
  return Math.round(lightYears).toLocaleString('en-US') + ' light-years'
}

export function formatDistance(km: number[]) {
  return Math.round(Math.hypot(...km)).toLocaleString('en-US') + ' km'
}
