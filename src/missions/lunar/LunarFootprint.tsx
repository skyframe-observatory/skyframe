import { useEffect, useMemo } from 'react'
import { BufferGeometry, LineBasicMaterial, LineLoop, Vector3 } from 'three'
import type { MoonPhoto } from '../BodyMission'
import { moonRadius } from '../../scene/bodies/solarSystem'
import type { SolarSystemState } from '../../scene/bodies/solarSystem'
import { surfaceReplayGeometry } from '../surfaceReplay'

export function lunarReplayGeometry(photo: MoonPhoto, moon: Pick<SolarSystemState, 'moon' | 'moonRotation'>) {
  return surfaceReplayGeometry(photo, moon.moon, moon.moonRotation, moonRadius)
}

export default function LunarFootprint({ corners, center }: { corners: Vector3[][]; center: Vector3 }) {
  const lines = useMemo(() => corners.map(vertices => {
    const points = vertices.flatMap((start, index) => {
      const end = vertices[(index + 1) % vertices.length]
      const length = start.distanceTo(center)
      return Array.from({ length: 10 }, (_, step) => start.clone().lerp(end, step / 10)
        .sub(center).setLength(length).add(center))
    })
    return new LineLoop(
      new BufferGeometry().setFromPoints(points),
      new LineBasicMaterial({ color: '#ffffff', toneMapped: false }),
    )
  }), [corners, center])
  useEffect(() => () => {
    for (const line of lines) {
      line.geometry.dispose()
      line.material.dispose()
    }
  }, [lines])
  return <>{lines.map((line, index) => <primitive key={index} object={line} />)}</>
}
