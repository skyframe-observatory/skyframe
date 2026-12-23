import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import type { Vector3 } from 'three'
import { orbitLine } from '../orbitLine'
import SceneMarker from '../SceneMarker'
import StarmanVehicle from './StarmanVehicle'
import { roadsterColor, roadsterMeter, roadsterPath, useRoadsterEphemerides } from './roadsterTrajectory'

function RoadsterOrbit({ sun, epoch }: { sun: Vector3; epoch: number }) {
  const rows = useRoadsterEphemerides()
  const day = Math.floor(epoch / 86400000)
  const line = useMemo(() => orbitLine(roadsterPath(day * 86400000), roadsterColor, {
    opacity: 0.8, fadeNear: 0.15,
  }), [day, rows])
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])
  return <group position={sun}><primitive object={line} /></group>
}

export default function Roadster({ position, sun, epoch, showPath, inspect, anchor }: {
  position: Vector3 | null; sun: Vector3; epoch: number; showPath: boolean; inspect: boolean
  anchor: RefObject<HTMLDivElement | null>
}) {
  return <>
    {position && showPath && <RoadsterOrbit sun={sun} epoch={epoch} />}
    {position && inspect && <group position={position} scale={roadsterMeter}>
      <pointLight position={[4, 7, 6]} color="#e1edff" intensity={1.3} distance={28 * roadsterMeter} decay={0} />
      <pointLight position={[-4, 3, 1]} color="#b8caff" intensity={0.65} distance={20 * roadsterMeter} decay={0} />
      <StarmanVehicle astronomicalScale />
    </group>}
    <SceneMarker id="roadster" anchor={anchor} position={position} fadeWorldSize={4 * roadsterMeter} offset keepVisible={inspect} />
  </>
}
