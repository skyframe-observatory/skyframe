import { useMemo } from 'react'
import { DoubleSide, MathUtils, Matrix4, Quaternion, Vector3 } from 'three'
import { OtherMoons } from './JupiterObjects'
import { EARTH_RADIUS_KM, skyDirection } from '../skyGeometry'
import { neptuneArcInnerKm, neptuneArcLongitude, neptuneArcOuterKm, neptuneArcs } from './planetRings'
import { neptuneMoonSceneOffset } from './neptuneSystem'
import { saturnMoonSceneOffset } from './saturnSystem'
import { uranusMoonSceneOffset } from './uranusSystem'
import { neptuneRingMoons, ringMoonColor, ringMoonRadiusKm, saturnShepherdMoons, uranusRingMoons } from './ringMoons'
import type { JupiterMoonRecord } from './jupiterSystem'
import type { SolarSystemState } from './solarSystem'

function RingMoonBodies({ date, moons, offset, center }: {
  date: Date
  moons: JupiterMoonRecord[]
  offset: (moon: JupiterMoonRecord, date: Date) => Vector3
  center: Vector3
}) {
  return moons.map(moon => {
    const position = offset(moon, date).add(center)
    const radius = ringMoonRadiusKm(moon) / EARTH_RADIUS_KM
    return (
      <mesh key={moon.id} position={position}>
        <sphereGeometry args={[radius, 16, 12]} />
        <meshBasicMaterial color={ringMoonColor(moon)} />
      </mesh>
    )
  })
}

function FeaturedMoons({ date, moons, offset, center, hideMoonOrbits }: {
  date: Date
  moons: JupiterMoonRecord[]
  offset: (moon: JupiterMoonRecord, date: Date) => Vector3
  center: Vector3
  hideMoonOrbits: boolean
}) {
  return (
    <>
      <RingMoonBodies date={date} moons={moons} offset={offset} center={center} />
      <group position={center}>
        <OtherMoons date={date} moons={moons} offset={offset} colorFor={ringMoonColor} showPaths={!hideMoonOrbits} />
      </group>
    </>
  )
}

function NeptuneArcs({ system, date }: { system: SolarSystemState; date: Date }) {
  const quaternion = useMemo(() => {
    const north = new Vector3(0, 1, 0).applyQuaternion(system.planets.neptune.rotation)
    const node = skyDirection(299.36 + 90, 0).projectOnPlane(north)
    if (node.lengthSq() < 1e-10) node.set(1, 0, 0).applyQuaternion(system.planets.neptune.rotation)
    node.normalize()
    const east = north.clone().cross(node).normalize()
    return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(node, east, north))
  }, [system.planets.neptune.rotation])
  const shift = MathUtils.degToRad(neptuneArcLongitude(date))
  return (
    <group position={system.planets.neptune.position} quaternion={quaternion}>
      {neptuneArcs.map(arc => (
        <mesh key={arc.name} rotation={[0, 0, shift + MathUtils.degToRad(arc.center - arc.span / 2)]}>
          <ringGeometry args={[neptuneArcInnerKm / EARTH_RADIUS_KM, neptuneArcOuterKm / EARTH_RADIUS_KM, 48, 1, 0, MathUtils.degToRad(arc.span)]} />
          <meshBasicMaterial color="#e4e9f7" opacity={arc.opacity} side={DoubleSide} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

export default function RingDetails({ system, date, hideMoonOrbits, showSaturnShepherds, showUranusRingMoons, showNeptuneArcs }: {
  system: SolarSystemState
  date: Date
  hideMoonOrbits: boolean
  showSaturnShepherds: boolean
  showUranusRingMoons: boolean
  showNeptuneArcs: boolean
}) {
  return (
    <>
      {showSaturnShepherds && <FeaturedMoons date={date} moons={saturnShepherdMoons} offset={saturnMoonSceneOffset}
        center={system.planets.saturn.position} hideMoonOrbits={hideMoonOrbits} />}
      {showUranusRingMoons && <FeaturedMoons date={date} moons={uranusRingMoons} offset={uranusMoonSceneOffset}
        center={system.planets.uranus.position} hideMoonOrbits={hideMoonOrbits} />}
      {showNeptuneArcs && <>
        <NeptuneArcs system={system} date={date} />
        <FeaturedMoons date={date} moons={neptuneRingMoons} offset={neptuneMoonSceneOffset}
          center={system.planets.neptune.position} hideMoonOrbits={hideMoonOrbits} />
      </>}
    </>
  )
}
