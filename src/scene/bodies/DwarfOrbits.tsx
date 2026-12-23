import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { Vector3 } from 'three'
import SceneMarker from '../SceneMarker'
import { orbitLine } from '../orbitLine'
import { beltPositions, julianDate, orbitEllipse } from './beltData'
import orbits from './dwarf-orbits.json'
import { smallBodyDwarfs } from './smallBodyDwarfs'
import { EARTH_RADIUS_KM } from '../skyGeometry'

type Elements = { a: number; e: number; i: number; om: number; w: number; ma: number; epoch: number }
const elements = orbits as Record<string, Elements>
const row = ({ a, e, i, om, w, ma, epoch }: Elements) => [a, e, i, om, w, ma, epoch]

function Ellipse({ id, color }: { id: string; color: string }) {
  const line = useMemo(() => {
    const raw = orbitEllipse(row(elements[id]), 721)
    const points: Vector3[] = []
    for (let index = 0; index < raw.length; index += 3) points.push(new Vector3(raw[index], raw[index + 1], raw[index + 2]))
    return orbitLine(points, color, { opacity: 0.6, fadeNear: 8 })
  }, [id, color])
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])
  return <primitive object={line} />
}

function Place({ id, sun, marker, day }: { id: string; sun: Vector3; marker: RefObject<HTMLDivElement | null>; day: number }) {
  const position = useMemo(() => {
    const [x, y, z] = beltPositions([row(elements[id])], day)
    return new Vector3(x, y, z).add(sun)
  }, [id, sun, day])
  return <SceneMarker id={id} anchor={marker} position={position} fadeWorldSize={1000 / EARTH_RADIUS_KM} />
}

/**
 * The orbits of the dwarf planets, drawn from Kepler elements fitted to the JPL Horizons orbit (scripts/cache-small-body-ephemeris.py),
 * each with a hoverable marker at its current position. With the toggle off, only the dwarf planet whose page is open shows its orbit.
 */
export default function DwarfOrbits({ sun, date, showAll, focus, markers }: {
  sun: Vector3
  date: number
  showAll: boolean
  focus: string | null
  markers: Record<string, RefObject<HTMLDivElement | null>>
}) {
  const day = useMemo(() => Math.floor(julianDate(date) * 2) / 2, [date])
  return (
    <group position={sun}>
      {smallBodyDwarfs.filter(dwarf => showAll || dwarf.id === focus).map(dwarf => (
        <group key={dwarf.id}>
          <Ellipse id={dwarf.id} color={dwarf.color} />
          {dwarf.id !== focus && markers[dwarf.id] && <Place id={dwarf.id} sun={sun} marker={markers[dwarf.id]} day={day} />}
        </group>
      ))}
    </group>
  )
}
