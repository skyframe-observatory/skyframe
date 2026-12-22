import { Vector3 } from 'three'
import { EARTH_RADIUS_KM, geocentricScenePosition } from '../skyGeometry'
import { interpolateTrajectory, orbitSampleIndex } from '../../telescopes/trajectory'
import { lazyDataset } from '../../lazyDataset'
import type { LazyDataset } from '../../lazyDataset'
import type { SmallBodyEvent, SmallBodyMissionId } from './smallBodyMissions'

/** Published values for a target from the JPL Small-Body Database, as text with units (for example "0.4929 km"). */
export type Physical = Record<string, string | undefined>
export type TargetData = { rows: number[][]; physical: Physical; closest?: { epoch: number; km: number }; /** When set, the rows are offsets from this target, not positions from the Sun. */ relativeTo?: string }
/**
 * Horizons Sun-centered ICRF vectors made by scripts/cache-small-body-ephemeris.py. Each row is Unix milliseconds,
 * kilometers, and kilometers per second. A target only has rows around its own encounter, so it appears only then.
 * A moon's rows are offsets from its dwarf planet, so the moon stays beside the drawn planet.
 */
export type SmallBodyData = { craft: number[][]; targets: Record<string, TargetData> }

const loaders = import.meta.glob('./small-body/*.json', { import: 'default' }) as Record<string, () => Promise<SmallBodyData>>
const datasets = new Map<SmallBodyMissionId, LazyDataset<SmallBodyData>>()

/** One lazily loaded dataset per mission, each its own chunk. */
export function smallBodyDataset(id: SmallBodyMissionId) {
  let dataset = datasets.get(id)
  if (!dataset) {
    const load = loaders[`./small-body/${id}.json`]
    dataset = lazyDataset(load ?? (() => Promise.reject(new Error('No trajectory for ' + id))))
    datasets.set(id, dataset)
  }
  return dataset
}

type Place = { index: number; t: number }

function place(rows: number[][], epoch: number): Place | null {
  if (!rows.length || epoch < rows[0][0] || epoch > rows[rows.length - 1][0]) return null
  const index = orbitSampleIndex(rows, epoch)
  if (index === 0 || rows[index][0] === epoch) return { index, t: 0 }
  return { index, t: (epoch - rows[index - 1][0]) / (rows[index][0] - rows[index - 1][0]) }
}

/** Offset from the Sun in scene units, or null outside the sampled dates. */
export function rowsOffset(rows: number[][], epoch: number) {
  const where = place(rows, epoch)
  if (!where) return null
  if (where.t === 0) return geocentricScenePosition(rows[where.index].slice(1, 4))
  return geocentricScenePosition(interpolateTrajectory(rows[where.index - 1], rows[where.index], where.t))
}

/** Speed relative to the Sun in km/s. */
export function rowsSpeed(rows: number[][], epoch: number) {
  const where = place(rows, epoch)
  if (!where) return null
  const next = rows[where.index]
  if (where.t === 0) return Math.hypot(next[4], next[5], next[6])
  const previous = rows[where.index - 1]
  return Math.hypot(...[4, 5, 6].map(axis => previous[axis] + (next[axis] - previous[axis]) * where.t))
}

export const craftOffset = (data: SmallBodyData | null, epoch: number) => data ? rowsOffset(data.craft, epoch) : null
export const craftSpeed = (data: SmallBodyData | null, epoch: number) => data ? rowsSpeed(data.craft, epoch) : null
export function targetOffset(data: SmallBodyData | null, key: string, epoch: number): Vector3 | null {
  const target = data?.targets[key]
  if (!target) return null
  const place = rowsOffset(target.rows, epoch)
  if (!place || !target.relativeTo) return place
  const parent = targetOffset(data, target.relativeTo, epoch)
  return parent ? parent.add(place) : null
}

export function targetSpeed(data: SmallBodyData | null, key: string, epoch: number): number | null {
  const target = data?.targets[key]
  if (!target) return null
  if (target.relativeTo) return targetSpeed(data, target.relativeTo, epoch)
  return rowsSpeed(target.rows, epoch)
}

export const craftPath = (data: SmallBodyData | null) => data ? data.craft.map(row => geocentricScenePosition(row.slice(1, 4))) : []
export const targetPath = (data: SmallBodyData | null, key: string) => data?.targets[key]?.rows.map(row => geocentricScenePosition(row.slice(1, 4))) ?? []

export const rowsRange = (rows: number[][]) => rows.length ? { first: rows[0][0], last: rows[rows.length - 1][0] } : null

/** Direction and size of the target's velocity in km/s as a scene vector, or null outside the sampled dates. */
export function targetVelocity(data: SmallBodyData | null, key: string, epoch: number) {
  if (data?.targets[key]?.relativeTo) return null
  const rows = data?.targets[key]?.rows
  const where = rows ? place(rows, epoch) : null
  if (!rows || !where) return null
  const next = rows[where.index]
  const previous = where.t === 0 ? next : rows[where.index - 1]
  const mix = [4, 5, 6].map(axis => previous[axis] + (next[axis] - previous[axis]) * where.t)
  return geocentricScenePosition(mix)
}

/** The spacecraft and target positions for a milestone, relative to the Sun, for framing the camera. */
export function eventOffsets(data: SmallBodyData | null, event: SmallBodyEvent) {
  return {
    craft: craftOffset(data, event.epoch),
    target: event.target ? targetOffset(data, event.target, event.epoch) : null,
  }
}

const dateTimeFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' })
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const shortDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

export const smallBodyDate = (epoch: number, dateOnly = false) => dateOnly ? dateFormat.format(new Date(epoch)) + ' (UTC)' : dateTimeFormat.format(new Date(epoch)) + ' UTC'
export const smallBodyRange = (first: number, last: number) => shortDate.formatRange(new Date(first), new Date(last)) + ' UTC'

const number = (text: string | undefined) => {
  const value = text === undefined ? NaN : parseFloat(text)
  return Number.isFinite(value) ? value : null
}

/** The published values for a target, with a catalog size filled in when the database has none. */
export function targetPhysical(data: SmallBodyData | null, key: string, extentKm?: number[], published?: Physical): Physical {
  const physical: Physical = { ...(data?.targets[key]?.physical ?? {}) }
  // Published values fill in what the database lacks and never replace what it has.
  for (const [name, value] of Object.entries(published ?? {})) if (!physical[name]) physical[name] = value
  if (!physical.extent && extentKm) physical.extent = extentKm.join(' x ') + ' km'
  return physical
}

/** Half-axes in kilometers: from the published extents when there are any, otherwise a sphere from the diameter or brightness. */
export function targetRadii(physical: Physical): [number, number, number] {
  const extent = physical.extent?.replace(/km/i, '').split(/x/i).map(part => parseFloat(part)).filter(value => Number.isFinite(value))
  if (extent && extent.length >= 3) return [extent[0] / 2, extent[1] / 2, extent[2] / 2]
  if (extent && extent.length === 2) return [extent[0] / 2, extent[1] / 2, extent[1] / 2]
  const diameter = number(physical.diameter)
  if (diameter) return [diameter / 2, diameter / 2, diameter / 2]
  const magnitude = number(physical.H)
  const albedo = number(physical.albedo) ?? 0.12
  const estimate = magnitude === null ? 2 : 1329 / Math.sqrt(albedo) * 10 ** (-magnitude / 5)
  return [estimate / 2, estimate / 2, estimate / 2]
}

/** Scene length of the largest half-axis. */
export const targetSceneRadius = (physical: Physical) => Math.max(...targetRadii(physical)) / EARTH_RADIUS_KM

export function targetFacts(physical: Physical) {
  const facts: { label: string; value: string }[] = []
  const extent = physical.extent?.replace(/\s*km/i, '')
  if (extent) facts.push({ label: 'Size', value: extent.replace(/x/gi, ' × ') + ' km' })
  else if (physical.diameter) facts.push({ label: 'Diameter', value: physical.diameter })
  else if (number(physical.H) === null) facts.push({ label: 'Diameter', value: 'not measured: the nucleus is hidden by the comet’s cloud, so a placeholder 2 km sphere is drawn' })
  else facts.push({ label: 'Diameter', value: 'about ' + (Math.max(...targetRadii(physical)) * 2).toPrecision(2) + ' km, estimated from its brightness' })
  if (physical.rot_per) facts.push({ label: 'Rotation period', value: physical.rot_per })
  if (physical.albedo) facts.push({ label: 'Reflectivity (albedo)', value: physical.albedo })
  const semimajor = number(physical.orbit_a)
  const eccentricity = number(physical.orbit_e)
  const inclination = number(physical.orbit_i)
  const listedPeriod = number(physical.orbit_per)
  // Kepler's third law, for a closed orbit the database gives no period for
  const period = listedPeriod ?? (semimajor !== null && eccentricity !== null && semimajor > 0 && eccentricity < 1 ? semimajor ** 1.5 * 365.25 : null)
  const perihelion = number(physical.orbit_q)
  if (eccentricity !== null && semimajor !== null) {
    const closed = period !== null && semimajor > 0
    const parts: string[] = []
    if (closed) {
      parts.push(`${semimajor.toPrecision(3)} AU wide, ${eccentricity > 0.995 ? 'a very long, thin ellipse' : 'e = ' + eccentricity.toFixed(2)}`)
      if (inclination !== null) parts.push(`tilted ${inclination.toFixed(1)}°`)
      const years = period! / 365.25
      parts.push(years >= 1000 ? `a ${Math.round(years / 100) * 100}-year orbit around the Sun (very approximate)` : `${years.toPrecision(3)}-year orbit around the Sun`)
    } else {
      parts.push(`an open orbit (e = ${eccentricity.toFixed(2)}): it passes the Sun once and does not come back`)
      if (inclination !== null) parts.push(`tilted ${inclination.toFixed(1)}°`)
    }
    facts.push({ label: 'Orbit', value: parts.join(', ') })
  }
  if (perihelion !== null) facts.push({ label: 'Closest to the Sun', value: perihelion.toPrecision(3) + ' AU' })
  return facts
}

