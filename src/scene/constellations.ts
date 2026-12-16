import catalog from './constellations.json'
import { skyDirection } from './skyGeometry'

export type Constellation = typeof catalog[number]
export const constellations = catalog
export const constellationSource = 'https://github.com/ofrohn/d3-celestial/tree/7e720a3de062059d4c5400a379146a601d9010e0/data'

export function constellationCoordinates(constellation: Constellation) {
  const [ra, dec] = constellation.center
  return { ra: ((ra + 360) % 360).toFixed(2) + '°', dec: (dec >= 0 ? '+' : '') + dec.toFixed(2) + '°' }
}

export function constellationFrame(constellation: Constellation, aspect: number) {
  const direction = skyDirection(constellation.center[0], constellation.center[1])
  const edge = Math.max(...constellation.lines.flat().map(([ra, dec]) => direction.angleTo(skyDirection(ra, dec))))
  const half = Math.min(edge * 1.18, Math.PI * 0.45)
  const fov = (360 / Math.PI) * Math.atan(Math.tan(half) / Math.min(aspect, 1))
  return { direction, fov: Math.max(26, Math.min(125, fov)) }
}
