import { useEffect, useMemo } from 'react'
import { BufferGeometry, Line, LineBasicMaterial, Quaternion, Vector3 } from 'three'
import { departurePoint, historyEpoch, orbitPoints, siteDirection, trackRotation } from './LunarHistory'
import type { LunarHistory } from './LunarHistory'
import { EARTH_RADIUS_KM } from './skyGeometry'
import { moonRadius } from './solarSystem'
import type { SolarSystemState } from './solarSystem'

const color = '#8ef3d9'

function HistoryLines({ paths }: { paths: Vector3[][] }) {
  const lines = useMemo(() => paths.map(points => new Line(
    new BufferGeometry().setFromPoints(points),
    new LineBasicMaterial({ color, toneMapped: false }),
  )), [paths])
  useEffect(() => () => lines.forEach(line => {
    line.geometry.dispose()
    line.material.dispose()
  }), [lines])
  return <>{lines.map(line => <primitive key={line.uuid} object={line} />)}</>
}

function HistoryPoint({ point }: { point: Vector3 }) {
  const geometry = useMemo(() => new BufferGeometry().setFromPoints([point]), [point])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <points geometry={geometry}><pointsMaterial color="#fff4b1" size={7} sizeAttenuation={false} toneMapped={false} /></points>
}

function Track({ view, system }: { view: Extract<LunarHistory, { kind: 'track' }>; system: SolarSystemState }) {
  const paths = useMemo(() => view.track.segments.map(segment => segment.map(sample => sample.point)), [view.track])
  return (
    <group scale={system.moon.length()} quaternion={trackRotation(historyEpoch(view))}>
      <HistoryLines paths={paths} />
      <HistoryPoint point={view.track.samples[view.index].point} />
    </group>
  )
}

function OrbitShape({ view, system }: { view: Extract<LunarHistory, { kind: 'orbit' }>; system: SolarSystemState }) {
  const paths = useMemo(() => [orbitPoints(view.orbit)], [view.orbit])
  const lunar = view.orbit.center === 'moon'
  return (
    <group position={lunar ? system.moon : undefined} quaternion={lunar ? system.moonRotation : undefined}>
      <HistoryLines paths={paths} />
    </group>
  )
}

export default function LunarHistoryOverlay({ view, system }: { view: LunarHistory; system: SolarSystemState }) {
  switch (view.kind) {
    case 'track':
      return <Track view={view} system={system} />
    case 'orbit':
      return <OrbitShape view={view} system={system} />
    case 'departure':
      return <HistoryPoint point={departurePoint(view.departure, system)} />
    case 'site': {
      const direction = siteDirection(view.site, system)
      const point = system.moon.clone().addScaledVector(direction, moonRadius + 1 / EARTH_RADIUS_KM)
      const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), direction)
      return (
        <mesh position={point} quaternion={rotation}>
          <ringGeometry args={[4 / EARTH_RADIUS_KM, 6 / EARTH_RADIUS_KM, 36]} />
          <meshBasicMaterial color="#fff4b1" toneMapped={false} />
        </mesh>
      )
    }
    case 'phase':
    case 'polar':
      return null
  }
}
