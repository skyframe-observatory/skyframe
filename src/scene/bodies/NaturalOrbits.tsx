import { useEffect, useMemo } from 'react'
import { BufferGeometry, Line, LineBasicMaterial } from 'three'
import type { Vector3 } from 'three'
import { sampleNaturalOrbits } from './solarSystem'
import { sceneColors } from '../sceneColors'
import { planetIds, planets } from './planets'

function path(points: Vector3[], color: string) {
  const geometry = new BufferGeometry().setFromPoints(points)
  const material = new LineBasicMaterial({ color, transparent: true, opacity: 0.48, depthWrite: false, toneMapped: false })
  return new Line(geometry, material)
}

export default function NaturalOrbits({ date, sun }: { date: Date; sun: Vector3 }) {
  const day = Math.floor(date.getTime() / 86_400_000)
  const { earth, moon, others } = useMemo(() => {
    const samples = sampleNaturalOrbits(day)
    return {
      earth: path(samples.earth, sceneColors.earth),
      moon: path(samples.moon, sceneColors.moon),
      others: planetIds.map(id => path(samples.planets[id], planets[id].color)),
    }
  }, [day])

  useEffect(() => () => {
    for (const line of [earth, moon, ...others]) {
      line.geometry.dispose()
      line.material.dispose()
    }
  }, [earth, moon, others])

  return (
    <>
      <group position={sun}>
        <primitive object={earth} />
        {others.map((line, index) => <primitive key={planetIds[index]} object={line} />)}
      </group>
      <primitive object={moon} />
    </>
  )
}
