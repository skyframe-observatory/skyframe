import { useEffect, useMemo } from 'react'
import { BufferAttribute, BufferGeometry, Vector3 } from 'three'
import { beltGroups, beltPositions, eclipticScenePosition, julianDate } from './beltData'
import type { BeltData, BeltGroup, BeltToggle } from './beltData'
import OortCloud, { oortColor, ShellLabel } from './OortCloud'

export const beltColors: Record<BeltToggle, string> = { belt: '#d6bc8a', trojans: '#ff9f7a', kuiper: '#7fd1ff', scattered: '#b99cff', oort: oortColor }

function Swarm({ rows, color, day }: { rows: number[][]; color: string; day: number }) {
  const geometry = useMemo(() => {
    const result = new BufferGeometry()
    result.setAttribute('position', new BufferAttribute(new Float32Array(rows.length * 3), 3))
    return result
  }, [rows])
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => {
    const attribute = geometry.getAttribute('position') as BufferAttribute
    attribute.array.set(beltPositions(rows, day))
    attribute.needsUpdate = true
    geometry.computeBoundingSphere()
  }, [geometry, rows, day])
  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={-1}>
      <pointsMaterial color={color} size={1.7} sizeAttenuation={false} transparent opacity={0.8} depthWrite={false} toneMapped={false} />
    </points>
  )
}

/**
 * The brightest known asteroids at their real positions on the scene date: the main belt, Jupiter's Trojans, the Kuiper belt
 * and the scattered disc, plus a labeled model of the Oort cloud. Each toggles separately. Positions update once per half day
 * of scene time.
 */
export default function AsteroidBelt({ sun, date, data, show }: { sun: Vector3; date: number; data: BeltData | null; show: Record<BeltToggle, boolean> }) {
  const day = useMemo(() => Math.floor(julianDate(date) * 2) / 2, [date])
  return (
    <group position={sun}>
      {data && beltGroups.map((group: BeltGroup) => show[group] && <Swarm key={group} rows={data.groups[group]} color={beltColors[group]} day={day} />)}
      {data && show.scattered && <ShellLabel text="Scattered disc (beyond Neptune)" position={eclipticScenePosition(95, -95, 18)} color={beltColors.scattered} />}
      {show.oort && <OortCloud />}
    </group>
  )
}
