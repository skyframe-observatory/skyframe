import { MathUtils } from 'three'
import { EARTH_RADIUS_KM, skyDirection } from '../skyGeometry'
import catalog from './jupiter-moons.json'

export type JupiterMoonGroup = 'galilean' | 'inner' | 'irregular'

export type JupiterMoonRecord = {
  id: string
  name: string
  group: JupiterMoonGroup
  radiusKm: number | null
  gmKm3s2?: number
  densityGcm3?: number
  orbitKm: number
  eccentricity: number
  periapsis: number
  mean: number
  inclination: number
  node: number
  periodDays: number
  pole: [number, number] | null
}

export const jupiterMoonCatalog = catalog as JupiterMoonRecord[]

// Scene colors distinguish the four moons from Jupiter's cloud bands.
export const galileanMoons = {
  io: {
    color: '#e6b15a',
    summary: 'The most volcanically active world in the solar system. Jupiter, Europa, and Ganymede flex its interior, and hundreds of volcanoes resurface it.',
    visits: 'Voyager 1 found active volcanoes in 1979. Most of what is known comes from Galileo. Juno made a close approach on Dec. 30, 2023.',
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/io/',
    model: 'https://science.nasa.gov/resource/io-3d-model/',
  },
  europa: {
    color: '#d5e4ef',
    summary: 'An ice-covered moon with a global saltwater ocean that may hold more liquid water than Earth. Chaos terrain, ridges, and magnetic signatures point to exchange between the ice and ocean—one of the best places in the solar system to look for environments that could support life.',
    visits: 'Pioneer 10 and 11, Voyager 1 and 2, Galileo, and Juno have observed Europa. JunoCam flew by on Sept. 29, 2022. Europa Clipper, launched Oct. 14, 2024, will make dozens of flybys starting in 2030 to study ice thickness, ocean chemistry, and habitability.',
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/',
    model: 'https://science.nasa.gov/resource/europa-3d-model/',
  },
  ganymede: {
    color: '#c4b6a4',
    summary: 'The largest moon in the solar system, bigger than Mercury, and the only moon known to have its own magnetic field. A deep saltwater ocean likely lies between ice layers beneath the surface.',
    visits: 'Pioneer 10 returned the first close images. Galileo’s first Ganymede encounter was June 26, 1996, and Juno photographed it on June 7, 2021. ESA’s JUICE mission will enter Ganymede orbit in the 2030s.',
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/',
    model: 'https://science.nasa.gov/resource/ganymede-3d-model/',
  },
  callisto: {
    color: '#9a9086',
    summary: 'The most heavily cratered large moon. Its ancient surface hides a possible deep salty ocean under a thick icy crust—quieter than Europa, but still part of the outer solar system’s ocean-world story.',
    visits: 'The Galileo orbiter studied Callisto through 2003. Cassini and New Horizons also observed it. JUICE will fly by Callisto many times on the way to Ganymede.',
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/callisto/',
    model: 'https://science.nasa.gov/resource/callisto-3d-model/',
  },
} as const

export type JupiterMoonId = keyof typeof galileanMoons
export const jupiterMoonIds = Object.keys(galileanMoons) as JupiterMoonId[]
export const isJupiterMoonId = (id: string): id is JupiterMoonId => Object.hasOwn(galileanMoons, id)

export function jupiterMoonRecord(id: JupiterMoonId) {
  const moon = jupiterMoonCatalog.find(entry => entry.id === id)
  if (!moon?.radiusKm || !moon.pole) throw new Error('Missing Galilean moon record')
  return moon
}

export const jupiterMoonRadius = (id: JupiterMoonId) => jupiterMoonRecord(id).radiusKm! / EARTH_RADIUS_KM

// GM / mean-radius², from the JPL satellite physical parameters. km³/s² and km give m/s².
export function jupiterMoonGravity(moon: Pick<JupiterMoonRecord, 'gmKm3s2' | 'radiusKm'>) {
  if (moon.gmKm3s2 == null || moon.radiusKm == null) return null
  return 1000 * moon.gmKm3s2 / moon.radiusKm ** 2
}

// Jupiter system GM from the same JPL physical-parameter table, km³/s².
const jupiterGmKm3s2 = 126686531.9

export function jupiterMoonEscape(moon: Pick<JupiterMoonRecord, 'gmKm3s2' | 'radiusKm'>) {
  if (moon.gmKm3s2 == null || moon.radiusKm == null) return null
  return Math.sqrt(2 * moon.gmKm3s2 / moon.radiusKm)
}

export function jupiterMoonOrbitSpeed(moon: Pick<JupiterMoonRecord, 'orbitKm'>) {
  return Math.sqrt(jupiterGmKm3s2 / moon.orbitKm)
}

export function jupiterMoonRange(moon: Pick<JupiterMoonRecord, 'orbitKm' | 'eccentricity'>) {
  return {
    closestKm: moon.orbitKm * (1 - moon.eccentricity),
    farthestKm: moon.orbitKm * (1 + moon.eccentricity),
  }
}

export const otherJupiterMoons = jupiterMoonCatalog.filter(moon => moon.group !== 'galilean')

export const innerMoonColor = '#f0a36a'
export const outerMoonColor = '#a8b8ee'

export function jupiterOtherMoonColor(moon: JupiterMoonRecord) {
  return moon.group === 'inner' ? innerMoonColor : outerMoonColor
}

// Irregular-moon elements in the JPL table are referred to the ecliptic of J2000.
const eclipticPole: [number, number] = [270, 66.56]

// JPL JUP365 mean elements. Regular moons use their Laplace pole. Irregular moons use the ecliptic.
// The approximation uses a fixed node and apsis and is intended for scene context.
export function jupiterMoonSceneOffset(moon: JupiterMoonRecord, date: Date, epoch = Date.UTC(2000, 0, 1, 12), solveKepler = false) {
  const days = (date.getTime() - epoch) / 86_400_000
  const mean = MathUtils.degToRad(MathUtils.euclideanModulo(moon.mean + days / moon.periodDays * 360, 360))
  let anomaly = mean + moon.eccentricity * Math.sin(mean)
  if (solveKepler) {
    for (let iteration = 0; iteration < 8; iteration++) {
      anomaly -= (anomaly - moon.eccentricity * Math.sin(anomaly) - mean) / (1 - moon.eccentricity * Math.cos(anomaly))
    }
  }
  const x = moon.orbitKm * (Math.cos(anomaly) - moon.eccentricity)
  const y = moon.orbitKm * Math.sqrt(1 - moon.eccentricity ** 2) * Math.sin(anomaly)
  const [ra, dec] = moon.pole ?? eclipticPole
  const pole = skyDirection(ra, dec)
  const node = skyDirection(ra + 90, 0).applyAxisAngle(pole, MathUtils.degToRad(moon.node))
  const orbitPole = pole.clone().applyAxisAngle(node, MathUtils.degToRad(moon.inclination))
  const periapsis = node.applyAxisAngle(orbitPole, MathUtils.degToRad(moon.periapsis))
  return periapsis.clone().multiplyScalar(x).addScaledVector(orbitPole.cross(periapsis), y).divideScalar(EARTH_RADIUS_KM)
}

export function jupiterMoonOffset(id: JupiterMoonId, date: Date) {
  return jupiterMoonSceneOffset(jupiterMoonRecord(id), date)
}

export function jupiterFrameDistance() {
  const callisto = jupiterMoonRecord('callisto').orbitKm / EARTH_RADIUS_KM
  return callisto / Math.tan(MathUtils.degToRad(19.5)) * 1.15
}
