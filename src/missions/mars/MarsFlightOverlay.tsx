import { useEffect, useMemo } from 'react'
import { BufferGeometry, Line, LineBasicMaterial, Vector3 } from 'three'
import { marsTrackPosition, trackFor } from './marsTracks'
import type { MarsReplay } from './marsTracks'

export default function MarsFlightOverlay({ replay, center }: { replay: MarsReplay; center: Vector3 }) {
  const { flight, elapsed } = replay
  const line = useMemo(() => {
    const track = trackFor(flight.id)
    const points = Array.from({ length: track.samples.length * 2 - 1 }, (_, index) =>
      marsTrackPosition(flight.id, index * track.stepMs / 2))
    return new Line(new BufferGeometry().setFromPoints(points), new LineBasicMaterial({ color: '#83d9ff', toneMapped: false }))
  }, [flight.id])
  const marker = useMemo(() => new BufferGeometry().setFromPoints([new Vector3()]), [])
  useEffect(() => () => {
    line.geometry.dispose()
    line.material.dispose()
  }, [line])
  useEffect(() => () => marker.dispose(), [marker])

  return (
    <group position={center}>
      <primitive object={line} />
      <points geometry={marker} position={marsTrackPosition(flight.id, elapsed)} renderOrder={3}>
        <pointsMaterial color="#ffffff" size={8} sizeAttenuation={false} depthWrite={false} toneMapped={false} />
      </points>
    </group>
  )
}
