import { Matrix4, Quaternion, Vector3 } from 'three'
import { skyDirection } from '../skyGeometry'
import { isJupiterMoonId, jupiterMoonRadius } from './jupiterSystem'
import { jupiterMoonRotation } from './JupiterObjects'
import { isMarsMoonId, marsMoonRadius, marsMoons } from './marsSystem'
import { isNeptuneMoonId, neptuneMoonRadius, neptuneMoonRotation } from './neptuneSystem'
import { isPlanetId, planetRadius } from './planets'
import { charonRotation, isPlutoMoonId, plutoMoonRadius } from './plutoSystem'
import { isSaturnMoonId, saturnMoonRadius, saturnMoonRotation } from './saturnSystem'
import { moonRadius, solarSystemAt } from './solarSystem'
import type { SolarSystemState } from './solarSystem'
import { isUranusMoonId, uranusMoonRadius, uranusMoonRotation } from './uranusSystem'

export type BodyPose = {
  position: Vector3
  rotation: Quaternion
  radius: number
}

const earthCenter = new Vector3()
const smallPlutoMoonRotation = new Quaternion()

export function bodyScenePose(id: string, system: SolarSystemState): BodyPose | null {
  if (id === 'earth') return { position: earthCenter, rotation: system.earthRotation, radius: 1 }
  if (id === 'moon') return { position: system.moon, rotation: system.moonRotation, radius: moonRadius }
  if (isPlanetId(id)) {
    const planet = system.planets[id]
    return { position: planet.position, rotation: planet.rotation, radius: planetRadius(id) }
  }
  if (isMarsMoonId(id)) {
    const x = system.planets.mars.position.clone().sub(system.marsMoons[id]).normalize()
    const pole = marsMoons[id].pole
    const z = x.clone().cross(skyDirection(pole[0], pole[1])).normalize()
    const y = z.clone().cross(x)
    return {
      position: system.marsMoons[id],
      rotation: new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z)),
      radius: marsMoonRadius(id),
    }
  }
  if (isJupiterMoonId(id)) {
    return { position: system.jupiterMoons[id], rotation: jupiterMoonRotation(id, system), radius: jupiterMoonRadius(id) }
  }
  if (isSaturnMoonId(id)) {
    return { position: system.saturnMoons[id], rotation: saturnMoonRotation(id, system), radius: saturnMoonRadius(id) }
  }
  if (isUranusMoonId(id)) {
    return { position: system.uranusMoons[id], rotation: uranusMoonRotation(id, system), radius: uranusMoonRadius(id) }
  }
  if (isNeptuneMoonId(id)) {
    return { position: system.neptuneMoons[id], rotation: neptuneMoonRotation(id, system), radius: neptuneMoonRadius(id) }
  }
  if (isPlutoMoonId(id)) {
    return {
      position: system.plutoMoons[id],
      rotation: id === 'charon' ? charonRotation(system) : smallPlutoMoonRotation,
      radius: plutoMoonRadius(id),
    }
  }
  return null
}

export function spinNorth(rotation: Quaternion) {
  return new Vector3(0, 1, 0).applyQuaternion(rotation).normalize()
}

/** +1 for right-hand spin around the north pole, -1 for the opposite sense, 0 if the scene pose does not spin. */
export function spinSense(id: string, system: SolarSystemState, date: Date) {
  const later = solarSystemAt(new Date(date.getTime() + 10 * 60_000))
  const nowPose = bodyScenePose(id, system)
  const laterPose = bodyScenePose(id, later)
  if (!nowPose || !laterPose) return 0
  const north = spinNorth(nowPose.rotation)
  const radial = new Vector3(1, 0, 0).applyQuaternion(nowPose.rotation).normalize()
  const laterRadial = new Vector3(1, 0, 0).applyQuaternion(laterPose.rotation).normalize()
  const amount = laterRadial.sub(radial).dot(north.clone().cross(radial))
  return Math.abs(amount) < 1e-8 ? 0 : Math.sign(amount)
}
