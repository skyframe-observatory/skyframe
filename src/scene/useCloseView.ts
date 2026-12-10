import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import type { Vector3 } from 'three'

export function useCloseView(position: Vector3, radius: number) {
  const [detailed, setDetailed] = useState(false)
  const close = useRef(false)

  useFrame(({ camera }) => {
    // Use distinct thresholds to avoid swapping textures repeatedly at the boundary.
    const threshold = radius * (close.current ? 11 : 9)
    const next = camera.position.distanceToSquared(position) < threshold * threshold
    if (next !== close.current) {
      close.current = next
      setDetailed(next)
    }
  })

  return detailed
}
