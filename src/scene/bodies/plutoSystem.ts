import { MathUtils, Matrix4, Quaternion, Vector3 } from 'three'
import { EARTH_RADIUS_KM, skyDirection } from '../skyGeometry'
import { jupiterMoonSceneOffset } from './jupiterSystem'
import type { JupiterMoonRecord } from './jupiterSystem'
import type { SolarSystemState } from './solarSystem'

const pole: [number, number] = [132.993, -6.163]
const epoch = Date.UTC(2000, 0, 1, 12)
const plutoSystemGm = 975.5
const charonMassFraction = 106.1 / plutoSystemGm

export const plutoMoonProfiles = {
  charon: {
    color: '#d1b4b2',
    summary: 'Pluto’s largest moon has a reddish polar cap, a long system of chasms, and broad plains. Pluto and Charon keep the same faces turned toward each other.',
    visits: 'New Horizons’ Charon closest sample is 12:02 UTC on July 14, 2015—about 14 minutes after Pluto closest approach. Hubble discovered the smaller moons; Webb later detected CO₂ and H₂O₂ on Charon.',
  },
  styx: {
    color: '#b6bccb',
    summary: 'The innermost of Pluto’s four small moons. Hubble discovered Styx in 2012, and New Horizons later resolved its elongated shape.',
    visits: 'Hubble found Styx in 2012. New Horizons resolved its shape during the July 2015 flyby. Like Nix, Kerberos, and Hydra, it orbits the Pluto–Charon barycenter.',
  },
  nix: {
    color: '#e7cbaa',
    summary: 'Hubble discovered Nix in 2005. New Horizons found a bright, irregular moon with a reddish patch around a large crater.',
    visits: 'Hubble discovered Nix in 2005. New Horizons returned the sharpest small-moon imagery, including a reddish crater association, in July 2015.',
  },
  kerberos: {
    color: '#b2d5c0',
    summary: 'Hubble discovered Kerberos in 2011. Its New Horizons portrait revealed two lobes and a brighter surface than researchers had expected.',
    visits: 'Hubble discovered Kerberos in 2011. New Horizons imaged its double-lobed shape during the 2015 encounter.',
  },
  hydra: {
    color: '#b7c9ec',
    summary: 'The outermost known moon of Pluto. Hubble discovered Hydra in 2005, and New Horizons measured a bright, water-ice-rich surface.',
    visits: 'Hubble discovered Hydra in 2005. New Horizons photographed its irregular outline and water-ice signature in July 2015.',
  },
} as const

export type PlutoMoonId = keyof typeof plutoMoonProfiles
export const plutoMoonIds = Object.keys(plutoMoonProfiles) as PlutoMoonId[]
export const isPlutoMoonId = (id: string): id is PlutoMoonId => Object.hasOwn(plutoMoonProfiles, id)

function orbit(id: PlutoMoonId, radiusKm: number, orbitKm: number, periodDays: number, eccentricity: number,
  periapsis: number, mean: number, inclination: number, node: number, gmKm3s2?: number, densityGcm3?: number): JupiterMoonRecord {
  return { id, name: id[0].toUpperCase() + id.slice(1), group: 'inner', pole, radiusKm, orbitKm, periodDays,
    eccentricity, periapsis, mean, inclination, node, gmKm3s2, densityGcm3 }
}

// JPL PLU060 mean equatorial elements. The four small moons orbit the Pluto–Charon barycenter.
const catalog = {
  charon: orbit('charon', 606, 19_600, 6.387222, 0, 0, 304.1, 0, 0, 106.1, 1.853),
  styx: orbit('styx', 5.2, 43_200, 20.16, .025, 322.5, 358.1, 0, 0),
  nix: orbit('nix', 18, 49_300, 24.85, .015, 31.4, 338.2, 0, 0, .0015, .88),
  kerberos: orbit('kerberos', 6, 58_300, 32.17, .010, 32.1, 276.1, .4, 314.3),
  hydra: orbit('hydra', 18.5, 65_200, 38.20, .009, 139.3, 335, .3, 114.3, .0020, 1.21),
}
export const plutoMoonRecord = (id: PlutoMoonId) => catalog[id]
export const plutoMoonCatalog = plutoMoonIds.map(plutoMoonRecord)
export const plutoMoonRadius = (id: PlutoMoonId) => catalog[id].radiusKm! / EARTH_RADIUS_KM
export const plutoMoonOrbitOffset = (id: PlutoMoonId, date: Date) => jupiterMoonSceneOffset(catalog[id], date, epoch, true)
export const plutoMoonOffset = (id: PlutoMoonId, date: Date) => {
  const offset = plutoMoonOrbitOffset(id, date)
  return id === 'charon' ? offset : offset.addScaledVector(plutoMoonOrbitOffset('charon', date), charonMassFraction)
}
export const plutoBarycenter = (system: SolarSystemState) => system.planets.pluto.position.clone()
  .lerp(system.plutoMoons.charon, charonMassFraction)
export function plutoFrameDistance(aspect: number, fov: number) {
  const verticalHalf = MathUtils.degToRad(fov / 2)
  const halfAngle = Math.min(verticalHalf, Math.atan(Math.tan(verticalHalf) * aspect))
  const outerOrbit = catalog.hydra.orbitKm * (1 + catalog.hydra.eccentricity)
  const barycenterOffset = catalog.charon.orbitKm * charonMassFraction
  return (outerOrbit + barycenterOffset) * 1.3 / (EARTH_RADIUS_KM * Math.sin(halfAngle))
}
export const plutoMoonOrbitSpeed = (id: PlutoMoonId) => 2 * Math.PI * catalog[id].orbitKm / (catalog[id].periodDays * 86_400)

export const plutoSmallMoonDimensions = {
  styx: [16, 8, 9],
  nix: [50, 33, 35],
  kerberos: [19, 9, 10],
  hydra: [65, 25, 45],
} as const

export const plutoMoonExtent = (id: PlutoMoonId) => id === 'charon'
  ? plutoMoonRadius(id)
  : plutoSmallMoonDimensions[id][0] / (2 * EARTH_RADIUS_KM)

export function charonRotation(system: SolarSystemState) {
  const towardPluto = system.planets.pluto.position.clone().sub(system.plutoMoons.charon).normalize()
  const north = skyDirection(...pole)
  const side = towardPluto.clone().cross(north).normalize()
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(towardPluto, side.clone().cross(towardPluto), side))
}

export function plutoMoonPath(id: PlutoMoonId) {
  return Array.from({ length: 361 }, (_, index) =>
    plutoMoonOrbitOffset(id, new Date(epoch + catalog[id].periodDays * 86_400_000 * index / 360)))
}

export function plutoMoonOverviewDirection(system: SolarSystemState) {
  return system.sun.clone().sub(system.planets.pluto.position).normalize().addScaledVector(new Vector3(0, 1, 0), .25).normalize()
}

