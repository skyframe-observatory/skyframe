import { useEffect, useMemo } from 'react'
import { BufferGeometry, Vector3 } from 'three'
import { orbitLine } from '../../scene/orbitLine'
import { venusTrackPosition, trackFor } from './venusTracks'
import type { VenusReplay } from './venusTracks'

export default function VenusFlightOverlay({ replay, center }: { replay: VenusReplay; center: Vector3 }) {
  const { flight, elapsed } = replay
  const line = useMemo(() => {
    const track = trackFor(flight.id)
    const points = Array.from({ length: track.samples.length * 2 - 1 }, (_, index) =>
      venusTrackPosition(flight.id, index * track.stepMs / 2))
    return orbitLine(points, '#efcb87', { opacity: 1, fadeNear: 0.02 })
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
      <points geometry={marker} position={venusTrackPosition(flight.id, elapsed)} renderOrder={3}>
        <pointsMaterial color="#ffffff" size={8} sizeAttenuation={false} depthWrite={false} toneMapped={false} />
      </points>
    </group>
  )
}
