import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { BufferGeometry, Line, LineBasicMaterial, LineSegments, PerspectiveCamera, Vector3 } from 'three'
import type { ReportSceneLoading } from '../SceneAssetPending'
import type { Mesh } from 'three'
import MarsMoonModel from './MarsMoonModel'
import SceneMarker from '../SceneMarker'
import { marsMoonOffset, marsMoonIds, marsMoonRadius, marsMoons, marsSurfacePoint } from './marsSystem'
import type { MarsMoonId, MarsSite } from './marsSystem'
import { marsSiteVector } from './marsSystem'
import type { SolarSystemState } from './solarSystem'

export type MarsMoonMarkers = Record<MarsMoonId, RefObject<HTMLDivElement | null>>
export type MarsOverlay = { site: MarsSite; name: string; route?: MarsSite[][]; showLocator?: boolean }

export default function MarsObjects({ system, overlay, markers, showOrbits, marsActive, reportSceneLoading }: {
  system: SolarSystemState
  overlay: MarsOverlay | null
  markers: MarsMoonMarkers | null
  showOrbits: boolean
  marsActive: boolean
  reportSceneLoading: ReportSceneLoading
}) {
  const mars = system.planets.mars
  return (
    <>
      {marsMoonIds.map(id => {
        const radius = marsMoonRadius(id)
        const position = system.marsMoons[id]
        return (
          <group key={id}>
            <MarsMoonModel id={id} position={position} mars={mars.position} sun={system.sun} marsActive={marsActive} reportSceneLoading={reportSceneLoading} />
            {markers && <SceneMarker anchor={markers[id]} position={position} maxObjectDistance={80}
              fadeWorldSize={radius * 2} avoid={[mars.position]} />}
          </group>
        )
      })}
      {showOrbits && <group position={mars.position}><MoonPaths /></group>}
      {overlay && (
        <>
          <group position={mars.position} quaternion={mars.rotation}>
            <MarsTraverse route={overlay.route} />
          </group>
          {overlay.showLocator && <RoverLocator site={overlay.site} system={system} />}
        </>
      )}
    </>
  )
}

function RoverLocator({ site, system }: { site: MarsSite; system: SolarSystemState }) {
  const ring = useRef<Mesh>(null)
  const position = marsSiteVector(site, system)
  const normal = position.clone().sub(system.planets.mars.position)
  const offset = useMemo(() => new Vector3(), [])
  useFrame(({ camera, size }) => {
    if (!ring.current || !(camera instanceof PerspectiveCamera)) return
    offset.copy(camera.position).sub(position)
    ring.current.visible = offset.dot(normal) > 0 && offset.lengthSq() < 1
    const depth = -offset.copy(position).applyMatrix4(camera.matrixWorldInverse).z
    const radius = 14 * depth / (camera.projectionMatrix.elements[5] * size.height)
    ring.current.scale.setScalar(Math.max(0, radius))
    ring.current.quaternion.copy(camera.quaternion)
  })
  return (
    <mesh ref={ring} position={position} visible={false} renderOrder={2}>
      <ringGeometry args={[0.74, 1, 36]} />
      <meshBasicMaterial color="#ffffff" depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

function MoonPaths() {
  const lines = useMemo(() => marsMoonIds.map(id => {
    const span = marsMoons[id].periodDays * 86_400_000
    const points = Array.from({ length: 97 }, (_, index) => marsMoonOffset(id, new Date(Date.UTC(2000, 0, 1, 12) + span * index / 96)))
    return new Line(new BufferGeometry().setFromPoints(points),
      new LineBasicMaterial({ color: marsMoons[id].color, transparent: true, opacity: 0.48, depthWrite: false }))
  }), [])
  useEffect(() => () => {
    for (const line of lines) {
      line.geometry.dispose()
      line.material.dispose()
    }
  }, [lines])
  return lines.map((line, index) => <primitive key={marsMoonIds[index]} object={line} />)
}

function MarsTraverse({ route }: { route?: MarsSite[][] }) {
  const line = useMemo(() => {
    if (!route) return null
    const vertices = route.flatMap(segment => {
      const points = segment.map(site => marsSurfacePoint(site).multiplyScalar(1.00015))
      return points.slice(1).flatMap((point, index) => [points[index], point])
    })
    return new LineSegments(new BufferGeometry().setFromPoints(vertices), new LineBasicMaterial({ color: '#72f4e0' }))
  }, [route])
  useEffect(() => () => {
    line?.geometry.dispose()
    line?.material.dispose()
  }, [line])
  return line && <primitive object={line} />
}
