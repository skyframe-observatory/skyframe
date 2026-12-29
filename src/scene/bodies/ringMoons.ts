import { saturnMoonCatalog } from './saturnSystem'
import { uranusMoonCatalog } from './uranusSystem'
import { neptuneMoonCatalog } from './neptuneSystem'
import type { JupiterMoonRecord } from './jupiterSystem'

export const saturnShepherdIds = ['pan', 'daphnis', 'atlas', 'prometheus', 'pandora'] as const
export const uranusRingMoonIds = ['cordelia', 'ophelia', 'mab'] as const
export const neptuneRingMoonIds = ['galatea'] as const

const saturnById = new Map(saturnMoonCatalog.map(moon => [moon.id, moon]))
const uranusById = new Map(uranusMoonCatalog.map(moon => [moon.id, moon]))
const neptuneById = new Map(neptuneMoonCatalog.map(moon => [moon.id, moon]))

export const saturnShepherdMoons = saturnShepherdIds.map(id => saturnById.get(id)!)
export const uranusRingMoons = uranusRingMoonIds.map(id => uranusById.get(id)!)
export const neptuneRingMoons = neptuneRingMoonIds.map(id => neptuneById.get(id)!)

export const saturnShepherdIdSet = new Set<string>(saturnShepherdIds)
export const uranusRingMoonIdSet = new Set<string>(uranusRingMoonIds)
export const neptuneRingMoonIdSet = new Set<string>(neptuneRingMoonIds)

/** NASA published radii where JPL lists none. Daphnis is 3.8 km; Cordelia, Ophelia, and Mab come from the NASA satellite fact sheet. */
export function ringMoonRadiusKm(moon: JupiterMoonRecord) {
  if (moon.radiusKm != null) return moon.radiusKm
  if (moon.id === 'daphnis') return 3.8
  if (moon.id === 'cordelia') return 20
  if (moon.id === 'ophelia') return 21
  if (moon.id === 'mab') return 12
  return 8
}

export const ringMoonColor = (moon: JupiterMoonRecord) =>
  moon.id === 'mab' ? '#8eb4d4' : moon.id === 'galatea' ? '#c5d0ea' : '#e8d7b0'
