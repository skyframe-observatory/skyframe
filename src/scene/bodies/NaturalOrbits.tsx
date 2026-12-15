import { useEffect, useLayoutEffect, useMemo } from 'react'
import { DynamicDrawUsage } from 'three'
import type { BufferAttribute, Vector3 } from 'three'
import { sampleMoonOrbit, samplePlanetOrbits } from './solarSystem'
import type { SolarSystemState } from './solarSystem'
import { sceneColors } from '../sceneColors'
import { orbitLine } from '../orbitLine'
import { planetIds, planets } from './planets'

type OrbitSamples = ReturnType<typeof sampleMoonOrbit>

function NaturalPath({ samples, position, epoch, color, fadeNear }: {
  samples: OrbitSamples; position: Vector3; epoch: number; color: string; fadeNear: number
}) {
  const { line, attribute } = useMemo(() => {
    // One extra vertex lets the path pass through the exact position at the scene epoch.
    const anchor = samples.points[Math.floor(samples.points.length / 2)]
    const points = samples.points.map(point => point.clone().sub(anchor))
    points.push(points[points.length - 1])
    const line = orbitLine(points, color, { opacity: 0.48, fadeNear })
    const attribute = line.geometry.getAttribute('position') as BufferAttribute
    attribute.setUsage(DynamicDrawUsage)
    line.position.copy(anchor)
    return { line, attribute }
  }, [samples, color, fadeNear])
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])
  useLayoutEffect(() => {
    const { points, start, step } = samples
    const insert = Math.min(points.length, Math.max(0, Math.floor((epoch - start) / step) + 1))
    for (let i = 0; i <= points.length; i++) {
      const point = i === insert ? position : points[i < insert ? i : i - 1]
      attribute.setXYZ(i, point.x - line.position.x, point.y - line.position.y, point.z - line.position.z)
    }
    attribute.needsUpdate = true
  }, [attribute, epoch, line, position, samples])
  return <primitive object={line} />
}

function PlanetOrbits({ day, epoch, system }: { day: number; epoch: number; system: SolarSystemState }) {
  const samples = useMemo(() => samplePlanetOrbits(day), [day])
  return (
    <group position={system.sun}>
      <NaturalPath samples={samples.earth} epoch={epoch} position={system.sun.clone().negate()} color={sceneColors.earth} fadeNear={2} />
      {planetIds.map(id => <NaturalPath key={id} samples={samples.planets[id]} epoch={epoch}
        position={system.planets[id].position.clone().sub(system.sun)} color={planets[id].color} fadeNear={8} />)}
    </group>
  )
}

function MoonOrbit({ day, epoch, system }: { day: number; epoch: number; system: SolarSystemState }) {
  const samples = useMemo(() => sampleMoonOrbit(day), [day])
  return <NaturalPath samples={samples} position={system.moon} epoch={epoch} color={sceneColors.moon} fadeNear={0.5} />
}

export default function NaturalOrbits({ date, system, showPlanets, showMoon }: {
  date: Date; system: SolarSystemState; showPlanets: boolean; showMoon: boolean
}) {
  const epoch = date.getTime()
  const day = Math.floor(epoch / 86_400_000)
  return (
    <>
      {showPlanets && <PlanetOrbits day={day} epoch={epoch} system={system} />}
      {showMoon && <MoonOrbit day={day} epoch={epoch} system={system} />}
    </>
  )
}
