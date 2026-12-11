import { useEffect, useLayoutEffect, useMemo } from 'react'
import { MathUtils, Quaternion, Vector3 } from 'three'
import { orbitLine } from '../orbitLine'
import type { SolarSystemState } from './solarSystem'
import { earthLaunchHeading, earthLaunchPad, earthLaunchPosition, earthLaunchTime, earthLaunchEpoch } from './earthLaunchPath'

const segments = 300
const path = Array.from({ length: segments + 1 }, (_, index) => earthLaunchPosition(index / segments))
const up = new Vector3(0, 1, 0)

function RocketCore({ x, height }: { x: number; height: number }) {
  return <group position={[x, height / 2, 0]}>
    <mesh><cylinderGeometry args={[0.038, 0.038, height, 20]} /><meshBasicMaterial color="#e8edf7" /></mesh>
    <mesh position={[0, -height / 2 + 0.045, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.09, 20]} /><meshBasicMaterial color="#303a49" />
    </mesh>
  </group>
}

export default function EarthLaunchOverlay({ progress, system }: { progress: number; system: SolarSystemState }) {
  const route = useMemo(() => orbitLine(path, '#ffa370', { opacity: 0.58, fadeNear: 0.001 }), [])
  const flown = useMemo(() => orbitLine(path, '#fff1cb', { opacity: 0.95, fadeNear: 0.001 }), [])
  useLayoutEffect(() => {
    flown.geometry.setDrawRange(0, Math.floor(progress * segments) + 1)
  }, [flown, progress])
  useEffect(() => () => {
    route.geometry.dispose()
    route.material.dispose()
    flown.geometry.dispose()
    flown.material.dispose()
  }, [flown, route])

  const point = earthLaunchPosition(progress)
  const rocketRotation = new Quaternion().setFromUnitVectors(up, earthLaunchHeading(progress, point))
  const pad = earthLaunchPad.clone().applyQuaternion(system.earthRotation)
  const padRotation = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), pad)
  const scale = MathUtils.lerp(0.005, 0.1, MathUtils.smoothstep(progress, 0.09, 0.63))
  const seconds = (earthLaunchTime(progress) - earthLaunchEpoch) / 1000
  const firstStage = seconds < 187
  const engine = seconds < 8 * 60 + 31

  return <>
    <primitive object={route} />
    <primitive object={flown} />
    <mesh position={pad.clone().multiplyScalar(1.0004)} quaternion={padRotation}>
      <ringGeometry args={[0.0008, 0.0011, 28]} />
      <meshBasicMaterial color="#ffcf82" />
    </mesh>
    <group position={point} quaternion={rocketRotation} scale={scale}>
      {seconds < 153 && <><RocketCore x={-0.077} height={0.58} /><RocketCore x={0.077} height={0.58} /></>}
      <RocketCore x={0} height={firstStage ? 0.84 : 0.32} />
      {seconds < 229 && <mesh position={[0, firstStage ? 0.9 : 0.38, 0]}>
        <coneGeometry args={[0.055, 0.14, 20]} /><meshBasicMaterial color="#f8fbff" />
      </mesh>}
      {seconds >= 229 && <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[0.075, 0.045, 0.13]} /><meshBasicMaterial color="#ed334d" />
      </mesh>}
      {engine && <mesh position={[0, -0.13, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.051, 0.27, 16]} /><meshBasicMaterial color="#ff9446" transparent opacity={0.88} depthWrite={false} />
      </mesh>}
    </group>
    {!engine && <mesh position={point}>
      <sphereGeometry args={[0.006, 12, 12]} /><meshBasicMaterial color="#fff1ca" />
    </mesh>}
  </>
}
