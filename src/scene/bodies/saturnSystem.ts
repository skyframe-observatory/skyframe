import { MathUtils, Matrix4, Quaternion, Vector3 } from 'three'
import { EARTH_RADIUS_KM, skyDirection } from '../skyGeometry'
import { jupiterMoonSceneOffset } from './jupiterSystem'
import type { JupiterMoonRecord } from './jupiterSystem'
import type { SolarSystemState } from './solarSystem'
import catalog from './saturn-moons.json'

export const saturnMoonProfiles = {
  titan: {
    color: '#e5ad65',
    summary: 'A nitrogen-rich atmosphere hides lakes and seas of liquid methane and ethane—the only stable surface liquids beyond Earth. Gravity data also point to a deep water–ammonia ocean under the ice. Huygens landed here in 2005; Dragonfly will explore prebiotic chemistry in the 2030s.',
    visits: 'Pioneer 11 and Voyager 1 made distant passes. Cassini mapped lakes and dunes for 13 years, and Huygens landed on January 14, 2005. Dragonfly is planned to explore the surface in the 2030s.',
  },
  enceladus: {
    color: '#b8e6f6',
    summary: 'Jets of water vapor and ice escape through south-polar fractures from a global ocean. Cassini sampled salts, organics, and silica from the plumes—material that had been in contact with a warm rocky seafloor, making Enceladus a leading ocean world for habitability studies.',
    visits: 'Voyager 2 imaged Enceladus in 1981. Cassini discovered the south-polar plumes, flew through them on October 28, 2015, and made its final close pass in December 2015.',
  },
  mimas: {
    color: '#cbbec0',
    summary: 'The impact crater Herschel spans nearly a third of this icy moon. Cassini’s measurements of its wobble point to a surprising young subsurface ocean under the ice.',
    visits: 'Voyager 1 and 2 resolved Herschel crater. Cassini’s February 2010 flyby mapped the surface in detail.',
  },
  tethys: {
    color: '#d6d1c5',
    summary: 'The giant Odysseus crater and the long Ithaca Chasma canyon stand out on this mostly icy moon.',
    visits: 'Voyager and Cassini surveyed Odysseus and Ithaca Chasma. Cassini’s September 2005 flyby is archived in this viewer.',
  },
  dione: {
    color: '#c0c7df',
    summary: 'Cassini resolved the bright, wispy markings on Dione into steep ice cliffs.',
    visits: 'Voyager 1 and 2 returned the first close views. Cassini’s final targeted pass was August 17, 2015.',
  },
  rhea: {
    color: '#e0d3b9',
    summary: 'Saturn’s second-largest moon has an old, heavily cratered surface and a very thin oxygen and carbon dioxide atmosphere.',
    visits: 'Voyager imaged Rhea in 1980–1981. Cassini’s November 2005 encounter mapped its cratered ice.',
  },
  iapetus: {
    color: '#a99785',
    summary: 'Iapetus has a bright side, a dark leading side, and a tall ridge that follows much of its equator.',
    visits: 'Voyager revealed the two-tone surface. Cassini’s September 2007 flyby examined the equatorial ridge up close.',
  },
  hyperion: {
    color: '#ceaa91',
    summary: 'This low-density moon has deep, sponge-like craters and tumbles chaotically as it orbits Saturn.',
    visits: 'Voyager 2 imaged Hyperion in 1981. Cassini’s final close pass was in May 2015.',
  },
  phoebe: {
    color: '#9dacc7',
    summary: 'This dark, cratered moon follows a distant retrograde orbit. Cassini flew past it before entering Saturn orbit.',
    visits: 'Voyager 2 obtained a distant view in 1981. Cassini flew by Phoebe in June 2004 before Saturn orbit insertion.',
  },
} as const

export type SaturnMoonId = keyof typeof saturnMoonProfiles
export const saturnMoonIds = Object.keys(saturnMoonProfiles) as SaturnMoonId[]
export const isSaturnMoonId = (id: string): id is SaturnMoonId => Object.hasOwn(saturnMoonProfiles, id)

export type SaturnMoonRecord = JupiterMoonRecord & { epochMs: number }
export const saturnMoonCatalog = catalog as SaturnMoonRecord[]
const byId = new Map(saturnMoonCatalog.map(moon => [moon.id, moon]))
export const saturnMoonRecord = (id: SaturnMoonId) => byId.get(id)!
export const saturnMoonRadius = (id: SaturnMoonId) => saturnMoonRecord(id).radiusKm! / EARTH_RADIUS_KM
export const otherSaturnMoons = saturnMoonCatalog.filter(moon => !isSaturnMoonId(moon.id))

export const saturnMoonSceneOffset = (moon: JupiterMoonRecord, date: Date) =>
  jupiterMoonSceneOffset(moon, date, (moon as SaturnMoonRecord).epochMs, true)
export const saturnMoonOffset = (id: SaturnMoonId, date: Date) => saturnMoonSceneOffset(saturnMoonRecord(id), date)
export const saturnFrameDistance = () => saturnMoonRecord('iapetus').orbitKm / EARTH_RADIUS_KM / Math.tan(MathUtils.degToRad(19.5)) * 1.15

export const saturnOtherMoonColor = (moon: JupiterMoonRecord) =>
  moon.group === 'inner' ? '#f0a36a' : moon.inclination > 90 ? '#cf9cb7' : '#a8b8ee'

export const saturnMoonSource = (id: SaturnMoonId) => 'https://science.nasa.gov/saturn/moons/' + id + '/'
export const saturnMoonModelSource = (id: SaturnMoonId) => id === 'phoebe'
  ? 'https://pds.nasa.gov/ds-view/pds/viewBundle.jsp?identifier=urn%3Anasa%3Apds%3Asatellite-phoebe.cassini.shape-models-maps&version=1.0'
  : 'https://science.nasa.gov/resource/' + id + '-3d-model/'

export const huygensLanding = {
  name: 'Huygens landing site', latitude: -10.25, longitudeWest: 192.32,
  source: 'https://science.nasa.gov/mission/cassini-huygens/',
}

export function saturnMoonRotation(id: SaturnMoonId, system: SolarSystemState) {
  const [ra, dec] = saturnMoonRecord(id).pole ?? [40.589, 83.537]
  const x = system.planets.saturn.position.clone().sub(system.saturnMoons[id]).normalize()
  const z = x.clone().cross(skyDirection(ra, dec)).normalize()
  const y = z.clone().cross(x)
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
}

export function huygensSiteOffset(system: SolarSystemState) {
  const latitude = MathUtils.degToRad(huygensLanding.latitude)
  const longitude = MathUtils.degToRad(huygensLanding.longitudeWest)
  return new Vector3(Math.cos(latitude) * Math.cos(longitude), Math.sin(latitude), Math.cos(latitude) * Math.sin(longitude))
    .multiplyScalar(saturnMoonRadius('titan')).applyQuaternion(saturnMoonRotation('titan', system))
}
