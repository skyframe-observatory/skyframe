import featured from './exoplanets-featured.json'
import { lazyDataset } from '../lazyDataset'
import { sceneColors } from './sceneColors'
import { skyDirection } from './skyGeometry'

export type ExoplanetGroup = 'kepler' | 'k2' | 'tess' | 'other'
export type Exoplanet = {
  n: string; y?: number; f?: string; m?: string
  p?: number; r?: number; e?: number; a?: number; t?: number; min?: number
}
export type ExoplanetSystem = {
  id: string; ra: number; dec: number; group: ExoplanetGroup
  ly?: number; star?: string; starK?: number; starR?: number
  planets: Exoplanet[]; name?: string; note?: string
}

export const exoplanetSource = 'https://exoplanetarchive.ipac.caltech.edu/'
export const exoplanetRetrieved = featured.retrieved
export const featuredExoplanets = featured.systems as ExoplanetSystem[]
const featuredById = new Map(featuredExoplanets.map(system => [system.id, system]))

export const exoplanetGroups: Record<ExoplanetGroup, { label: string; color: string }> = {
  kepler: { label: 'Kepler', color: sceneColors.kepler },
  k2: { label: 'K2', color: '#6fb6ff' },
  tess: { label: 'TESS', color: sceneColors.tess },
  other: { label: 'Other observatories', color: '#c9b8ff' },
}
export const exoplanetGroupIds = Object.keys(exoplanetGroups) as ExoplanetGroup[]

// Every confirmed system. The file is large, so it loads as its own chunk.
export const exoplanetCatalog = lazyDataset(() => import('./exoplanets.json').then(module =>
  (module.default.systems as ExoplanetSystem[]).map(system => featuredById.get(system.id) ?? system)))

export const keplerDiscoveries = featuredExoplanets.filter(system => system.group === 'kepler' || system.group === 'k2')

export function exoplanetName(system: ExoplanetSystem) {
  return system.name ?? system.id
}

export function exoplanetUrl(system: ExoplanetSystem) {
  return exoplanetSource + 'overview/' + encodeURIComponent(system.id)
}

export function exoplanetCoordinates(system: ExoplanetSystem) {
  return { ra: system.ra.toFixed(2) + '°', dec: (system.dec >= 0 ? '+' : '') + system.dec.toFixed(2) + '°' }
}

export function exoplanetFrame(system: ExoplanetSystem, aspect: number) {
  const fov = 24 / Math.min(aspect, 1)
  return { direction: skyDirection(system.ra, system.dec), fov: Math.min(60, fov) }
}

const compact = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 })
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const amount = (value: number) => value >= 1000 ? whole.format(value) : compact.format(value)

export function formatExoplanetDistance(lightYears: number) {
  return amount(lightYears) + ' light-years'
}

export function planetCount(system: ExoplanetSystem) {
  const count = system.planets.length
  return count + (count === 1 ? ' planet' : ' planets')
}

export function planetFacts(planet: Exoplanet) {
  const facts: string[] = []
  if (planet.r !== undefined) facts.push(amount(planet.r) + '× Earth’s radius')
  if (planet.e !== undefined) facts.push((planet.min ? 'at least ' : '') + amount(planet.e) + '× Earth’s mass')
  if (planet.p !== undefined) {
    // Long periods are easier to read in years.
    if (planet.p >= 730) {
      const years = planet.p / 365.25
      facts.push('orbits every ' + amount(years) + (years === 1 ? ' year' : ' years'))
    } else facts.push('orbits every ' + amount(planet.p) + (planet.p === 1 ? ' day' : ' days'))
  }
  if (planet.a !== undefined) facts.push(amount(planet.a) + ' AU from its star')
  if (planet.t !== undefined) facts.push('about ' + whole.format(planet.t) + ' K')
  return facts.join(' · ')
}

export function planetDiscovery(planet: Exoplanet) {
  return [planet.y ? 'Discovered ' + planet.y : 'Discovered', planet.f, planet.m].filter(Boolean).join(' · ')
}

export function starFacts(system: ExoplanetSystem) {
  const facts: string[] = []
  if (system.star) facts.push(system.star + ' star')
  if (system.starK !== undefined) facts.push(whole.format(system.starK) + ' K')
  if (system.starR !== undefined) facts.push(amount(system.starR) + '× the Sun’s radius')
  return facts.join(' · ')
}

export function countDiscoveries(systems: readonly ExoplanetSystem[], facility: string) {
  let planets = 0
  let hosts = 0
  for (const system of systems) {
    const found = system.planets.filter(planet => planet.f === facility).length
    if (found) {
      planets += found
      hosts++
    }
  }
  return { planets, hosts }
}
