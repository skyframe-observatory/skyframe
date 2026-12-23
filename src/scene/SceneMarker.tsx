import { useFrame } from '@react-three/fiber'
import { createContext, useContext, useLayoutEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { MathUtils, Vector3 } from 'three'

/** Id of the object the camera is currently viewing, so its marker stays available until a close zoom fades it. */
export const MarkerFocusContext = createContext<string | null>(null)

// Fade as the projected object approaches the 22 CSS pixel locator ring.
const fadeStartPx = 8
const fadeEndPx = 20

export default function SceneMarker({ anchor, position, id, minDistance = 0, maxDistance = Infinity, maxObjectDistance = Infinity, fadeWorldSize = 0, offset = false, avoid, occludeEarth = true, keepVisible = false }: {
  anchor: RefObject<HTMLElement | null>
  position: Vector3 | null
  id?: string
  minDistance?: number
  maxDistance?: number
  maxObjectDistance?: number
  fadeWorldSize?: number
  offset?: boolean
  avoid?: Vector3[]
  /** When false, skip the Earth-radius occlusion test (museum / size-compare layouts). */
  occludeEarth?: boolean
  /** Keep the marker from being culled by distance, while still fading it on a close zoom. */
  keepVisible?: boolean
}) {
  const focus = useContext(MarkerFocusContext)
  const pinned = keepVisible || (id !== undefined && id === focus)
  const projected = useMemo(() => new Vector3(), [])
  const segment = useMemo(() => new Vector3(), [])
  const neighbor = useMemo(() => new Vector3(), [])
  const closest = useMemo(() => new Vector3(), [])

  useLayoutEffect(() => {
    const label = anchor.current
    return () => { if (label) label.hidden = true }
  }, [anchor])

  useFrame(({ camera, size }) => {
    const label = anchor.current
    if (!label) return
    const scale = camera.position.length()
    if (!position || (!pinned && (scale < minDistance || scale > maxDistance))) {
      label.hidden = true
      return
    }
    camera.updateMatrixWorld()
    segment.copy(position).sub(camera.position)
    if (!pinned && segment.lengthSq() > maxObjectDistance ** 2) {
      label.hidden = true
      return
    }
    const t = -camera.position.dot(segment) / segment.lengthSq()
    const occluded = occludeEarth && position.lengthSq() > 1 && t > 0 && t < 1 && closest.copy(camera.position).addScaledVector(segment, t).lengthSq() < 1
    const depth = -projected.copy(position).applyMatrix4(camera.matrixWorldInverse).z
    const projectedSizePx = depth > 0
      ? fadeWorldSize * camera.projectionMatrix.elements[5] * size.height / (2 * ('isOrthographicCamera' in camera ? 1 : depth))
      : 0
    const opacity = 1 - MathUtils.smoothstep(projectedSizePx, fadeStartPx, fadeEndPx)
    projected.copy(position).project(camera)
    const visible = opacity > 0.01 && !occluded && projected.z > -1 && projected.z < 1 &&
      Math.abs(projected.x) < 0.84 && Math.abs(projected.y) < 0.82
    const overlap = !pinned && visible && avoid?.some(point => {
      neighbor.copy(point).project(camera)
      return neighbor.z > -1 && neighbor.z < 1 &&
        Math.abs(neighbor.x - projected.x) * size.width / 2 < 38 &&
        Math.abs(neighbor.y - projected.y) * size.height / 2 < 22
    })
    label.hidden = !visible || !!overlap
    if (visible && !overlap) {
      label.style.opacity = String(opacity)
      label.dataset.popupSide = projected.x > 0 ? 'left' : 'right'
      label.dataset.popupVertical = projected.y < -0.38 ? 'above' : 'below'
      label.style.left = ((projected.x + 1) * size.width / 2 + (offset ? 8 : 0)) + 'px'
      label.style.top = ((1 - projected.y) * size.height / 2) + 'px'
    }
  })

  return null
}
