import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { BufferGeometry, Line, LineDashedMaterial, Vector3 } from 'three'
import { romanOrbitSamples } from './observation'
import { sceneColors } from '../scene/sceneColors'
import { frameBodies, geocentricScenePosition } from '../scene/skyGeometry'
import SceneMarker from '../scene/SceneMarker'
import { romanLength } from './RomanModel'

const path = romanOrbitSamples.map(([, x, y, z]) => geocentricScenePosition([x, y, z]))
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
  const line = useMemo(() => {
    const geometry = new BufferGeometry().setFromPoints(path)
    const material = new LineDashedMaterial({ color: sceneColors.roman, dashSize: 3.2, gapSize: 1.4, transparent: true, opacity: 0.56, depthWrite: false, toneMapped: false })
    const result = new Line(geometry, material)
    result.computeLineDistances()
    return result
  }, [])
  const worldPosition = useMemo(() => position ? geocentricScenePosition(position) : null, [position])

  useEffect(() => () => {
    line.geometry.dispose()
    line.material.dispose()
  }, [line])

  useFrame(({ camera }) => {
    line.visible = showPath && (!worldPosition || camera.position.distanceTo(worldPosition) > 0.08)
  })

  return <><primitive object={line} /><SceneMarker position={worldPosition} anchor={marker} maxDistance={wideLocator ? Infinity : 1400} fadeWorldSize={modelReady ? romanLength : 0} /></>
}
