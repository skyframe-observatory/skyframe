import { Body, GeoMoon, HelioVector, KM_PER_AU, MakeTime, RotateVector, RotationAxis, Rotation_EQD_EQJ, SiderealTime, Vector } from 'astronomy-engine'
import { Matrix4, MathUtils, Quaternion, Vector3 } from 'three'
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

export function sampleNaturalOrbits(utcDay: number) {
  const day = 86_400_000
  const start = utcDay * day
  return {
    earth: Array.from({ length: 185 }, (_, i) => positionFromAu(HelioVector(Body.Earth, new Date(start + i * 2 * day)))),
    moon: Array.from({ length: 113 }, (_, i) => positionFromAu(GeoMoon(new Date(start + i * day / 4)))),
    planets: planetRecord(id => Array.from({ length: 257 }, (_, i) => {
      const date = new Date(start + (i / 256 - 0.5) * planets[id].period * day)
      return positionFromAu(HelioVector(planets[id].body, date))
    })),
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
  }
}

export type SolarSystemState = ReturnType<typeof solarSystemAt>
