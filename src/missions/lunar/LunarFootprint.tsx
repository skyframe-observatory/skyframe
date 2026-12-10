import { useEffect, useMemo } from 'react'
import { BufferGeometry, LineBasicMaterial, LineLoop, MathUtils, Vector3 } from 'three'
import type { MoonPhoto } from '../BodyMission'
import { EARTH_RADIUS_KM, skyDirection } from '../../scene/skyGeometry'
import { moonRadius } from '../../scene/bodies/solarSystem'
import type { SolarSystemState } from '../../scene/bodies/solarSystem'

export function lunarReplayGeometry(photo: MoonPhoto, moon: Pick<SolarSystemState, 'moon' | 'moonRotation'>) {
  const at = ([lat, lon]: number[], radius: number) =>
    skyDirection(lon, lat).multiplyScalar(radius).applyQuaternion(moon.moonRotation).add(moon.moon)
  const observer = at(photo.observer, photo.observer[2] / EARTH_RADIUS_KM)
  const aim = at(photo.target, moonRadius).sub(observer).normalize()
  const corners = photo.footprints.map(points => points.map(point => at(point, moonRadius + 0.2 / EARTH_RADIUS_KM)))
  const angle = Math.max(...corners.flat().map(point => point.clone().sub(observer).angleTo(aim)))
  return { observer, aim, corners, fov: MathUtils.clamp(MathUtils.radToDeg(angle) * 2.6, 15, 75) }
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
