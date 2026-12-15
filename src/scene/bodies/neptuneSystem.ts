import { MathUtils, Matrix4, Quaternion } from 'three'
import { EARTH_RADIUS_KM, skyDirection } from '../skyGeometry'
import { jupiterMoonSceneOffset } from './jupiterSystem'
import type { JupiterMoonRecord } from './jupiterSystem'
import type { SolarSystemState } from './solarSystem'
import catalog from './neptune-moons.json'

export const neptuneMoonProfiles = {
  larissa: {
    color: '#b7a99c',
    summary: 'A small, irregular, cratered inner moon. It was detected in a stellar occultation in 1981 and recovered in Voyager 2 images in 1989.',
    visits: 'Voyager 2 recovered Larissa during the August 25, 1989 encounter and imaged its irregular outline near Neptune’s rings.',
  },
  proteus: {
    color: '#b0acaa',
    summary: 'Neptune’s second-largest moon is dark and irregular. Voyager 2 discovered it and photographed its prominent crater Pharos.',
    visits: 'Voyager 2 discovered Proteus in 1989 and returned the only close views of its dark, angular surface and the Pharos basin.',
  },
  triton: {
    color: '#e5c7bb',
    summary: 'Neptune’s largest moon travels backward around the planet. Voyager 2 found nitrogen frost, cantaloupe terrain, and active dark plumes—signs of a young surface that may still hide a subsurface ocean.',
    visits: 'Voyager 2 made its closest Triton pass on August 25, 1989 (archived sample 09:10 UTC). Hubble and Webb continue remote monitoring from Earth orbit. Triton’s orbit is retrograde (inclination 157.3°).',
  },
  nereid: {
    color: '#b0bdd2',
    summary: 'Gerard Kuiper discovered Nereid in 1949. Its elongated orbit takes it from roughly 1.4 million to 9.7 million kilometers from Neptune.',
    visits: 'Voyager 2 obtained only distant images of Nereid during the 1989 Neptune encounter. No later spacecraft has visited.',
  },
} as const

export type NeptuneMoonId = keyof typeof neptuneMoonProfiles
export const neptuneMoonIds = Object.keys(neptuneMoonProfiles) as NeptuneMoonId[]
export const isNeptuneMoonId = (id: string): id is NeptuneMoonId => Object.hasOwn(neptuneMoonProfiles, id)
type NeptuneMoonRecord = JupiterMoonRecord & { epochMs: number; frame: 'laplace' | 'equatorial' | 'ecliptic' }
export const neptuneMoonCatalog = catalog as NeptuneMoonRecord[]
const byId = new Map(neptuneMoonCatalog.map(moon => [moon.id, moon]))
export const neptuneMoonRecord = (id: NeptuneMoonId) => byId.get(id)!
export const neptuneMoonRadius = (id: NeptuneMoonId) => neptuneMoonRecord(id).radiusKm! / EARTH_RADIUS_KM
export const otherNeptuneMoons = neptuneMoonCatalog.filter(moon => !isNeptuneMoonId(moon.id))
export const neptuneMoonSceneOffset = (moon: JupiterMoonRecord, date: Date) =>
  jupiterMoonSceneOffset(moon, date, (moon as NeptuneMoonRecord).epochMs, true)
export const neptuneMoonOffset = (id: NeptuneMoonId, date: Date) => neptuneMoonSceneOffset(neptuneMoonRecord(id), date)
export const neptuneFrameDistance = () => neptuneMoonRecord('triton').orbitKm / EARTH_RADIUS_KM / Math.tan(MathUtils.degToRad(19.5)) * 1.25
export const neptuneOtherMoonColor = (moon: JupiterMoonRecord) =>
  moon.group === 'inner' ? '#f0a36a' : moon.inclination > 90 ? '#cf9cb7' : '#a8b8ee'

// Semiaxes of the Voyager-derived ellipsoid approximations, in kilometers.
export const neptuneMoonShapeRadii = { larissa: [104, 89, 96], proteus: [218, 201, 208] } as const

const [neptunePoleRa, neptunePoleDec] = neptuneMoonRecord('triton').pole!
const neptuneNorth = skyDirection(neptunePoleRa, neptunePoleDec)
const tritonOrbit = neptuneMoonRecord('triton')
const tritonNode = skyDirection(neptunePoleRa + 90, 0)
  .applyAxisAngle(neptuneNorth, MathUtils.degToRad(tritonOrbit.node))
// Use the north-facing normal of Triton's retrograde orbit for the synchronous globe.
const tritonNorth = neptuneNorth.clone()
  .applyAxisAngle(tritonNode, MathUtils.degToRad(tritonOrbit.inclination)).negate()

export function neptuneMoonRotation(id: NeptuneMoonId, system: SolarSystemState) {
  const towardNeptune = system.planets.neptune.position.clone().sub(system.neptuneMoons[id]).normalize()
  const north = id === 'triton' ? tritonNorth : neptuneNorth
  const side = towardNeptune.clone().cross(north).normalize()
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(towardNeptune, side.clone().cross(towardNeptune), side))
}
