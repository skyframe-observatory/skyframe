import { Vector3 } from 'three'
import { EARTH_RADIUS_KM, geocentricScenePosition } from '../skyGeometry'
import { interpolateTrajectory, orbitSampleIndex } from '../../telescopes/trajectory'
import { lazyDataset } from '../../lazyDataset'

export const jupiterCruiseIds = ['europa-clipper', 'juice'] as const
export type JupiterCruiseId = typeof jupiterCruiseIds[number]
export const isJupiterCruiseId = (id: string): id is JupiterCruiseId => (jupiterCruiseIds as readonly string[]).includes(id)

// Horizons Sun-centered ICRF vectors from just after launch to the planned Jupiter arrival, made by
// scripts/cache-jupiter-cruise-ephemeris.py. Each row is Unix milliseconds, kilometers, and kilometers per second.
// Spacing is 6 hours, with 1 hour steps for two days around each flyby. The files load as their own chunks.
export const jupiterCruiseEphemerides = lazyDataset(() => Promise.all([
  import('./europa-clipper-ephemeris.json'),
  import('./juice-ephemeris.json'),
]).then(([clipper, juice]): Record<JupiterCruiseId, number[][]> => ({
  'europa-clipper': clipper.default as number[][],
  juice: juice.default as number[][],
})))

const noRows: number[][] = []
const rowsFor = (id: JupiterCruiseId) => jupiterCruiseEphemerides.get()?.[id] ?? noRows

export const jupiterCruiseCraft = {
  'europa-clipper': {
    name: 'Europa Clipper',
    agency: 'NASA',
    color: '#f0b36a',
    horizons: -159,
    launched: 'October 14, 2024',
    launch: Date.UTC(2024, 9, 14, 16, 6),
    arrival: Date.UTC(2030, 3, 11, 12, 0),
    arrivalLabel: 'April 11, 2030',
    meters: 30.5,
    model: 'https://science.nasa.gov/resource/europa-clipper-3d-model/',
    modelFile: 'jupiter/probes/europa-clipper.glb',
    missionSource: 'https://science.nasa.gov/mission/europa-clipper/',
  },
  juice: {
    name: 'JUICE',
    agency: 'ESA',
    color: '#8fd4a8',
    horizons: -28,
    launched: 'April 14, 2023',
    launch: Date.UTC(2023, 3, 14, 12, 14),
    arrival: Date.UTC(2031, 6, 21, 0, 0),
    arrivalLabel: 'July 2031',
    meters: 27,
    model: 'https://juicesoc.esac.esa.int/help/82_spacecraft_model.html',
    modelFile: 'jupiter/probes/juice.glb',
    missionSource: 'https://www.esa.int/Science_Exploration/Space_Science/Juice',
  },
} as const

export const jupiterCruiseHorizonsSource = 'https://ssd.jpl.nasa.gov/horizons/'

/** Marker size in scene units. The real craft is tens of meters, far smaller than a pixel on the cruise. */
export const jupiterCruiseSceneLength = (id: JupiterCruiseId) => jupiterCruiseCraft[id].meters * 0.001 / EARTH_RADIUS_KM

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const dateTimeFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' })

export const jupiterCruiseDate = (epoch: number) => dateTimeFormat.format(new Date(epoch)) + ' UTC'

export function jupiterCruiseCoverage(id: JupiterCruiseId) {
  const rows = rowsFor(id)
  if (!rows.length) return null
  return dateFormat.formatRange(new Date(rows[0][0]), new Date(rows[rows.length - 1][0])) + ' UTC'
}

const dayMs = 86_400_000
const nearNowMs = 36 * 3_600_000

export type JupiterCruisePhase = 'before' | 'cruise' | 'arrived'

export type JupiterCruiseState = {
  phase: JupiterCruisePhase
  live: boolean
  progress: number
  percent: number
  daysLeft: number
  daysUntilLaunch: number
  nextTitle: string | null
  nextEpoch: number | null
  listLabel: string
  headline: string
  detail: string
}

function daysBetween(from: number, to: number) {
  return Math.max(0, Math.ceil((to - from) / dayMs))
}

function dayCount(days: number) {
  return days === 1 ? '1 day' : days.toLocaleString('en-US') + ' days'
}

/** Scene-clock state for a Jupiter cruise: waiting, still flying, or at Jupiter. */
export function jupiterCruiseState(id: JupiterCruiseId, epoch: number, now = Date.now()): JupiterCruiseState {
  const craft = jupiterCruiseCraft[id]
  const span = craft.arrival - craft.launch
  const next = jupiterCruiseEventsFor(id).find(event => event.epoch > epoch) ?? null
  if (epoch < craft.launch) {
    const daysUntilLaunch = daysBetween(epoch, craft.launch)
    return {
      phase: 'before', live: false, progress: 0, percent: 0, daysLeft: daysBetween(epoch, craft.arrival), daysUntilLaunch,
      nextTitle: next?.title ?? null, nextEpoch: next?.epoch ?? null,
      listLabel: 'Before launch · ' + dayCount(daysUntilLaunch) + ' to go',
      headline: 'Waiting to launch',
      detail: dayCount(daysUntilLaunch) + ' until launch',
    }
  }
  if (epoch < craft.arrival) {
    const progress = Math.min(1, Math.max(0, (epoch - craft.launch) / span))
    const percent = Math.round(progress * 100)
    const daysLeft = daysBetween(epoch, craft.arrival)
    const live = Math.abs(epoch - now) <= nearNowMs
    return {
      phase: 'cruise', live, progress, percent, daysLeft, daysUntilLaunch: 0,
      nextTitle: next?.title ?? null, nextEpoch: next?.epoch ?? null,
      listLabel: (live ? 'Live · still flying' : 'Still flying') + ' · ' + percent + '% · ' + dayCount(daysLeft) + ' to Jupiter',
      headline: 'Still flying to Jupiter',
      detail: percent + '% of the cruise · ' + dayCount(daysLeft) + ' until Jupiter',
    }
  }
  return {
    phase: 'arrived', live: false, progress: 1, percent: 100, daysLeft: 0, daysUntilLaunch: 0,
    nextTitle: next?.title ?? null, nextEpoch: next?.epoch ?? null,
    listLabel: 'At Jupiter',
    headline: 'At Jupiter',
    detail: 'The cruise to Jupiter is done at this clock time',
  }
}

/** Short list label for the scene clock: before launch, still flying, or at Jupiter. */
export function jupiterCruiseStatus(id: JupiterCruiseId, epoch: number) {
  return jupiterCruiseState(id, epoch).listLabel
}

function fraction(id: JupiterCruiseId, epoch: number) {
  const rows = rowsFor(id)
  if (!rows.length || epoch < rows[0][0] || epoch > rows[rows.length - 1][0]) return null
  const index = orbitSampleIndex(rows, epoch)
  const next = rows[index]
  if (index === 0 || next[0] === epoch) return { index, t: 0 }
  return { index, t: (epoch - rows[index - 1][0]) / (next[0] - rows[index - 1][0]) }
}

/** Offset from the Sun in scene units, or null outside the sampled dates. */
export function jupiterCruiseOffset(id: JupiterCruiseId, epoch: number) {
  const place = fraction(id, epoch)
  if (!place) return null
  const rows = rowsFor(id)
  const next = rows[place.index]
  if (place.t === 0) return geocentricScenePosition(next.slice(1, 4))
  return geocentricScenePosition(interpolateTrajectory(rows[place.index - 1], next, place.t))
}

/** Speed relative to the Sun in km/s. */
export function jupiterCruiseSpeed(id: JupiterCruiseId, epoch: number) {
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

export function jupiterCruisePath(id: JupiterCruiseId) {
  return rowsFor(id).map(sample => geocentricScenePosition(sample.slice(1, 4)))
}

export type JupiterCruiseEvent = {
  id: string
  craft: JupiterCruiseId
  title: string
  epoch: number
  summary: string
  kind: 'launch' | 'earth' | 'moon' | 'mars' | 'venus' | 'jupiter'
  source: string
}

const horizonsClosestApproach = 'Closest approach from JPL Horizons vectors, to the minute.'
const horizonsPrediction = 'This time is from the planned Horizons trajectory and can change.'

export const jupiterCruiseEvents: JupiterCruiseEvent[] = [
  {
    id: 'europa-clipper-launch', craft: 'europa-clipper', title: 'Launch', kind: 'launch',
    epoch: Date.UTC(2024, 9, 14, 17, 0),
    summary: 'Europa Clipper launched on a Falcon Heavy at 16:06 UTC on October 14, 2024. The Horizons trajectory starts at 17:00 UTC, so the clock jumps to then.',
    source: 'https://science.nasa.gov/mission/europa-clipper/',
  },
  {
    id: 'europa-clipper-mars', craft: 'europa-clipper', title: 'Mars flyby', kind: 'mars',
    epoch: Date.UTC(2025, 2, 1, 17, 57),
    summary: 'A gravity assist at Mars on March 1, 2025 at 17:57 UTC bent the path and sent the spacecraft on toward its Earth flyby. Closest approach was about 4,300 km from the center of Mars. ' + horizonsClosestApproach,
    source: 'https://www.jpl.nasa.gov/news/nasas-europa-clipper-uses-mars-to-go-the-distance/',
  },
  {
    id: 'europa-clipper-earth', craft: 'europa-clipper', title: 'Earth flyby', kind: 'earth',
    epoch: Date.UTC(2026, 11, 3, 20, 14),
    summary: 'On December 3, 2026 at 20:14 UTC Europa Clipper flew past Earth for a gravity assist, about 9,600 km from Earth’s center, the last planetary flyby before Jupiter. Afterward a star tracker looked back and photographed Earth. ' + horizonsClosestApproach,
    source: 'https://www.nasa.gov/missions/europa-clipper/nasas-europa-clipper-snaps-earth-images-on-way-to-jupiters-icy-moon/',
  },
  {
    id: 'europa-clipper-jupiter', craft: 'europa-clipper', title: 'Jupiter arrival', kind: 'jupiter',
    epoch: Date.UTC(2030, 3, 11, 12, 0),
    summary: 'Europa Clipper is planned to arrive at Jupiter on April 11, 2030. This date comes from the planned trajectory and can change. The Horizons sample ends at this arrival window.',
    source: 'https://science.nasa.gov/mission/europa-clipper/',
  },
  {
    id: 'juice-launch', craft: 'juice', title: 'Launch', kind: 'launch',
    epoch: Date.UTC(2023, 3, 14, 13, 0),
    summary: 'JUICE launched on an Ariane 5 at 12:14 UTC on April 14, 2023. The Horizons trajectory starts at 13:00 UTC, so the clock jumps to then.',
    source: 'https://www.esa.int/Science_Exploration/Space_Science/Juice',
  },
  {
    id: 'juice-moon', craft: 'juice', title: 'Moon flyby', kind: 'moon',
    epoch: Date.UTC(2024, 7, 19, 21, 15),
    summary: 'On August 19, 2024 at 21:15 UTC JUICE flew past the Moon, about 2,500 km from its center, the first half of a combined Moon and Earth gravity assist. ' + horizonsClosestApproach,
    source: 'https://www.esa.int/Science_Exploration/Space_Science/Juice',
  },
  {
    id: 'juice-earth-moon', craft: 'juice', title: 'Earth flyby', kind: 'earth',
    epoch: Date.UTC(2024, 7, 20, 21, 56),
    summary: 'On August 20, 2024 at 21:56 UTC JUICE flew past Earth, about 13,200 km from its center, the day after the Moon flyby. ' + horizonsClosestApproach,
    source: 'https://www.esa.int/Science_Exploration/Space_Science/Juice',
  },
  {
    id: 'juice-venus', craft: 'juice', title: 'Venus flyby', kind: 'venus',
    epoch: Date.UTC(2025, 7, 31, 5, 29),
    summary: 'On August 31, 2025 at 05:29 UTC JUICE flew past Venus for a gravity assist on the way to Jupiter, about 11,100 km from the center of Venus. ' + horizonsClosestApproach,
    source: 'https://www.esa.int/Enabling_Support/Operations/Juice_team_resolves_anomaly_on_approach_to_Venus',
  },
  {
    id: 'juice-earth-2', craft: 'juice', title: 'Earth flyby, 2026', kind: 'earth',
    epoch: Date.UTC(2026, 8, 28, 11, 45),
    summary: 'On September 28, 2026 at 11:45 UTC JUICE flew past Earth again for a gravity assist, about 15,000 km from Earth’s center. ' + horizonsClosestApproach,
    source: 'https://www.esa.int/Science_Exploration/Space_Science/Juice',
  },
  {
    id: 'juice-earth-3', craft: 'juice', title: 'Earth flyby, January 2029', kind: 'earth',
    epoch: Date.UTC(2029, 0, 17, 18, 32),
    summary: 'A third Earth flyby is planned for January 17, 2029 at 18:32 UTC. ' + horizonsPrediction,
    source: 'https://www.esa.int/Science_Exploration/Space_Science/Juice',
  },
  {
    id: 'juice-jupiter', craft: 'juice', title: 'Jupiter arrival', kind: 'jupiter',
    epoch: Date.UTC(2031, 6, 21, 0, 0),
    summary: 'JUICE is planned to arrive at Jupiter in July 2031. The Horizons sample ends on July 21, 2031. This date comes from the planned trajectory and can change.',
    source: 'https://www.esa.int/Science_Exploration/Space_Science/Juice',
  },
]

export function jupiterCruiseEventsFor(id: JupiterCruiseId) {
  return jupiterCruiseEvents.filter(event => event.craft === id)
}

export function jupiterCruiseEvent(eventId: string) {
  return jupiterCruiseEvents.find(event => event.id === eventId) ?? null
}
