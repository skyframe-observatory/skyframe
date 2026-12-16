import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Vector3 } from 'three'
import type { Group } from 'three'
import { modelGuides } from '../missions/modelParts'
import type { ModelPartsId } from '../missions/modelParts'

export type ModelPartLayer = {
  id: ModelPartsId
  buttons: RefObject<(HTMLButtonElement | null)[]>
}

// Coordinates in the guide use a centered model with a longest dimension of 2.
export default function ModelPartMarkers({ layer, scale, preview = false }: {
  layer: ModelPartLayer
  scale: number
  preview?: boolean
}) {
  const points = useMemo(() => modelGuides[layer.id].parts.map(part => {
    const coordinates = preview ? part.previewPosition : part.position
    return coordinates && new Vector3(...coordinates).multiplyScalar(scale)
  }), [layer.id, scale, preview])
  const origin = useMemo(() => new Vector3(), [])
  const screen = useMemo(() => new Vector3(), [])
  const anchor = useMemo(() => new Vector3(), [])
  const group = useRef<Group>(null)

  useFrame(({ camera, size }) => {
    const frame = group.current
    if (!frame) return
    camera.updateMatrixWorld()
    frame.getWorldPosition(origin)
    const depth = -screen.copy(origin).applyMatrix4(camera.matrixWorldInverse).z
    const modelPixels = depth > 0 ? scale * camera.projectionMatrix.elements[5] * size.height / depth : 0

    points.forEach((point, index) => {
      const button = layer.buttons.current[index]
      if (!button) return
      if (point && modelPixels >= 55) {
        frame.localToWorld(anchor.copy(point))
        screen.copy(anchor).project(camera)
        if (Math.abs(screen.x) < 0.94 && Math.abs(screen.y) < 0.94 && Math.abs(screen.z) < 1) {
          button.style.left = ((screen.x + 1) * 50) + '%'
          button.style.top = ((1 - screen.y) * 50) + '%'
          button.hidden = false
          return
        }
      }
      button.hidden = true
    })
  })

  return <group ref={group} />
}
