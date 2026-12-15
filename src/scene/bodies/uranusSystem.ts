import { MathUtils, Matrix4, Quaternion } from 'three'
import { EARTH_RADIUS_KM, skyDirection } from '../skyGeometry'
import { jupiterMoonSceneOffset } from './jupiterSystem'
import type { JupiterMoonRecord } from './jupiterSystem'
import type { SolarSystemState } from './solarSystem'
import catalog from './uranus-moons.json'

export const uranusMoonProfiles = {
  puck: {
    color: '#b6aca4',
    summary: 'The largest of Uranus’s small inner moons. Voyager 2 discovered Puck in approach images in 1985 and photographed its cratered surface.',
    visits: 'Voyager 2 discovered Puck in 1985 approach images and obtained a closer cratered view during the January 24, 1986 flyby. Hubble later resolved several of Uranus’s small inner moons from Earth orbit.',
  },
  miranda: {
    color: '#d7cac3',
    summary: 'Miranda’s surface has enormous fault scarps, grooved regions, and sharp boundaries between different terrains. Voyager 2 made its closest of the five major moon encounters here.',
    visits: 'Voyager 2 made its closest major-moon pass at Miranda on January 24, 1986, returning the high-resolution south-polar mosaic and fault views archived in this viewer.',
  },
  ariel: {
    color: '#d3dfed',
    summary: 'Deep canyons cut through Ariel’s bright, icy surface. Smoother terrain in the valleys suggests some regions were resurfaced after older craters formed.',
    visits: 'Voyager 2 photographed Ariel’s southern canyons and cratered plains during the 1986 encounter. No later spacecraft has visited.',
  },
  umbriel: {
    color: '#a5acbe',
    summary: 'Umbriel is the darkest of Uranus’s five major moons. A bright ring inside the crater Wunda stands out against its dark, heavily cratered terrain.',
    visits: 'Voyager 2 imaged Umbriel near closest approach in January 1986, highlighting Wunda’s bright floor deposit on the dark disk.',
  },
  titania: {
    color: '#e0c4a9',
    summary: 'Uranus’s largest moon has an old, cratered surface crossed by long faults and valleys. Voyager 2 photographed part of its southern hemisphere in January 1986.',
    visits: 'Voyager 2 recorded Titania’s fractures and cratered terrain in 1986. It remains the only close spacecraft view of the largest Uranian moon.',
  },
  oberon: {
    color: '#b5a5a8',
    summary: 'The outermost of the five large moons has bright rays around some craters and dark deposits on crater floors. Voyager 2 saw a high mountain on its limb.',
    visits: 'Voyager 2’s approach images of Oberon in January 1986 show bright crater rays and dark floor deposits on the outermost major moon.',
  },
} as const

export type UranusMoonId = keyof typeof uranusMoonProfiles
export const uranusMoonIds = Object.keys(uranusMoonProfiles) as UranusMoonId[]
export const isUranusMoonId = (id: string): id is UranusMoonId => Object.hasOwn(uranusMoonProfiles, id)
type UranusMoonRecord = JupiterMoonRecord & { epochMs: number; frame: 'laplace' | 'equatorial' | 'ecliptic' }
export const uranusMoonCatalog = catalog as UranusMoonRecord[]
const byId = new Map(uranusMoonCatalog.map(moon => [moon.id, moon]))
export const uranusMoonRecord = (id: UranusMoonId) => byId.get(id)!
// NASA describes Puck as about 150 km across. JPL supplies radii for the five large moons.
export const uranusMoonRadiusKm = (id: UranusMoonId) => id === 'puck' ? 75 : uranusMoonRecord(id).radiusKm!
export const uranusMoonRadius = (id: UranusMoonId) => uranusMoonRadiusKm(id) / EARTH_RADIUS_KM
export const otherUranusMoons = uranusMoonCatalog.filter(moon => !isUranusMoonId(moon.id))
export const uranusMoonSceneOffset = (moon: JupiterMoonRecord, date: Date) =>
  jupiterMoonSceneOffset(moon, date, (moon as UranusMoonRecord).epochMs, true)
export const uranusMoonOffset = (id: UranusMoonId, date: Date) => uranusMoonSceneOffset(uranusMoonRecord(id), date)
export const uranusFrameDistance = () => uranusMoonRecord('oberon').orbitKm / EARTH_RADIUS_KM / Math.tan(MathUtils.degToRad(19.5)) * 1.25
export const uranusOtherMoonColor = (moon: JupiterMoonRecord) =>
  moon.group === 'inner' ? '#f0a36a' : moon.inclination > 90 ? '#cf9cb7' : '#a8b8ee'

export function uranusMoonRotation(id: UranusMoonId, system: SolarSystemState) {
  const towardUranus = system.planets.uranus.position.clone().sub(system.uranusMoons[id]).normalize()
  const north = skyDirection(257.311, -15.175)
  const side = towardUranus.clone().cross(north).normalize()
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(towardUranus, side.clone().cross(towardUranus), side))
}
