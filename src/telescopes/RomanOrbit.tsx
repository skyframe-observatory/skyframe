import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { Vector3 } from 'three'
import { orbitLine } from '../scene/orbitLine'
import { interpolateTrajectory } from './trajectory'
import { romanOrbitSamples } from './observation'
import { sceneColors } from '../scene/sceneColors'
import { frameBodies, geocentricScenePosition } from '../scene/skyGeometry'
import SceneMarker from '../scene/SceneMarker'
import { romanLength } from './RomanModel'

const path = romanOrbitSamples.flatMap((row, index) => {
  const next = romanOrbitSamples[index + 1]
  return next ? Array.from({ length: 8 }, (_, part) => geocentricScenePosition(interpolateTrajectory(row, next, part / 8)))
    : [geocentricScenePosition(row.slice(1, 4))]
})
const overviewPoints = [new Vector3(), ...path]

export function romanOverview(aspect: number, fov: number, position: Vector3 | null) {
  if (!position) return frameBodies(overviewPoints, aspect, fov)
  const halfAngle = fov * Math.PI / 360
  const field = Math.min(halfAngle, Math.atan(Math.tan(halfAngle) * aspect))
  const extent = Math.max(...overviewPoints.map(point => point.distanceTo(position)))
  const side = new Vector3().crossVectors(position, new Vector3(0, 1, 0)).normalize()
  side.y = 0.22
  return { camera: side.setLength(1.16 * (extent + 1) / Math.sin(field)).add(position), target: position }
}

export default function RomanOrbit({ position, showPath, marker, modelReady, wideLocator }: {
  position: number[] | null
  showPath: boolean
  modelReady: boolean
  wideLocator: boolean
  marker: RefObject<HTMLDivElement | null>
}) {
  const line = useMemo(() => orbitLine(path, sceneColors.roman, {
    opacity: 0.56, fadeNear: 0.075, dash: { size: 3.2, gap: 1.4 },
  }), [])
  const worldPosition = useMemo(() => position ? geocentricScenePosition(position) : null, [position])

  useEffect(() => () => {
    line.geometry.dispose()
    line.material.dispose()
  }, [line])

  return <><primitive object={line} visible={showPath && worldPosition !== null} /><SceneMarker position={worldPosition} anchor={marker} maxDistance={wideLocator ? Infinity : 1400} fadeWorldSize={modelReady ? romanLength : 0} /></>
}
