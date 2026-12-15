import { Body, GeoMoon, HelioVector, KM_PER_AU, MakeTime, RotateVector, RotationAxis, Rotation_EQD_EQJ, SiderealTime, Vector } from 'astronomy-engine'
import { Matrix4, MathUtils, Quaternion, Vector3 } from 'three'
import { jupiterMoonIds, jupiterMoonOffset } from './jupiterSystem'
import { plutoMoonIds, plutoMoonOffset } from './plutoSystem'
import { neptuneMoonIds, neptuneMoonOffset } from './neptuneSystem'
import { uranusMoonIds, uranusMoonOffset } from './uranusSystem'
import { saturnMoonIds, saturnMoonOffset } from './saturnSystem'
import { marsMoonOffset } from './marsSystem'
import { planetIds, planets } from './planets'
import type { PlanetId } from './planets'
import { EARTH_RADIUS_KM, geocentricScenePosition, skyDirection } from '../skyGeometry'

export const au = KM_PER_AU / EARTH_RADIUS_KM
export const moonRadius = 1737.4 / EARTH_RADIUS_KM
export const sunRadius = 695700 / EARTH_RADIUS_KM

const axis = ({ x, y, z }: { x: number; y: number; z: number }) => new Vector3(x, z, -y)

function bodyOrientation(prime: Vector3, north: Vector3) {
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(prime, north, prime.clone().cross(north)))
}

function positionFromAu({ x, y, z }: { x: number; y: number; z: number }) {
  return geocentricScenePosition([x * KM_PER_AU, y * KM_PER_AU, z * KM_PER_AU])
}

function planetRecord<T>(entry: (id: PlanetId) => T): Record<PlanetId, T> {
  return Object.fromEntries(planetIds.map(id => [id, entry(id)])) as Record<PlanetId, T>
}

function sampleOrbit(start: number, step: number, count: number, position: (date: Date) => Vector3) {
  return {
    start, step,
    points: Array.from({ length: count }, (_, index) => position(new Date(start + index * step))),
  }
}

export function sampleMoonOrbit(utcDay: number) {
  const day = 86_400_000
  const anchor = utcDay * day
  return sampleOrbit(anchor - 14 * day, day / 12, 337, date => positionFromAu(GeoMoon(date)))
}

export function samplePlanetOrbits(utcDay: number) {
  const day = 86_400_000
  const anchor = utcDay * day
  return {
    earth: sampleOrbit(anchor - 184 * day, day, 369, date => positionFromAu(HelioVector(Body.Earth, date))),
    planets: planetRecord(id => {
      const period = planets[id].period * day
      return sampleOrbit(anchor - period / 2, period / 512, 513,
        date => positionFromAu(HelioVector(planets[id].body, date)))
    }),
  }
}

export function solarSystemAt(date: Date) {
  const time = MakeTime(date)
  const earth = HelioVector(Body.Earth, time)
  const moon = GeoMoon(time)
  const earthToJ2000 = Rotation_EQD_EQJ(time)
  const sidereal = SiderealTime(time) * Math.PI / 12
  const earthPrime = axis(RotateVector(earthToJ2000, new Vector(Math.cos(sidereal), Math.sin(sidereal), 0, time)))
  const earthNorth = axis(RotateVector(earthToJ2000, new Vector(0, 0, 1, time)))

  const rotationAt = (body: Body) => {
    const rotation = RotationAxis(body, time)
    const north = axis(rotation.north)
    const prime = skyDirection(rotation.ra * 15 + 90, 0).applyAxisAngle(north, MathUtils.degToRad(rotation.spin % 360))
    return bodyOrientation(prime, north)
  }
  const sun = positionFromAu(earth).negate()
  const planetStates = planetRecord(id => ({
    position: positionFromAu(HelioVector(planets[id].body, time)).add(sun),
    rotation: rotationAt(planets[id].body),
  }))
  return {
    sun,
    moon: positionFromAu(moon),
    earthRotation: bodyOrientation(earthPrime, earthNorth),
    moonRotation: rotationAt(Body.Moon),
    planets: planetStates,
    marsMoons: {
      phobos: marsMoonOffset('phobos', date).add(planetStates.mars.position),
      deimos: marsMoonOffset('deimos', date).add(planetStates.mars.position),
    },
    saturnMoons: Object.fromEntries(saturnMoonIds.map(id => [id, saturnMoonOffset(id, date).add(planetStates.saturn.position)])) as Record<typeof saturnMoonIds[number], Vector3>,
    uranusMoons: Object.fromEntries(uranusMoonIds.map(id => [id, uranusMoonOffset(id, date).add(planetStates.uranus.position)])) as Record<typeof uranusMoonIds[number], Vector3>,
    plutoMoons: Object.fromEntries(plutoMoonIds.map(id => [id, plutoMoonOffset(id, date).add(planetStates.pluto.position)])) as Record<typeof plutoMoonIds[number], Vector3>,
    neptuneMoons: Object.fromEntries(neptuneMoonIds.map(id => [id, neptuneMoonOffset(id, date).add(planetStates.neptune.position)])) as Record<typeof neptuneMoonIds[number], Vector3>,
    jupiterMoons: Object.fromEntries(jupiterMoonIds.map(id => [id, jupiterMoonOffset(id, date).add(planetStates.jupiter.position)])) as Record<typeof jupiterMoonIds[number], Vector3>,
  }
}

export type SolarSystemState = ReturnType<typeof solarSystemAt>
