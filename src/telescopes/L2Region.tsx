import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import {
  BufferGeometry,
  DoubleSide,
  EdgesGeometry,
  Group,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  TorusGeometry,
  Vector3,
} from 'three'
import { EARTH_RADIUS_KM } from '../scene/skyGeometry'
import SceneMarker from '../scene/SceneMarker'

/** Approximate Sun–Earth L2 distance from Earth's center. */
const L2_KM = 1_501_000
/** Shared Earth-range band covering Webb, Roman, and Euclid halo samples. */
const INNER_KM = 1_150_000
const OUTER_KM = 1_750_000
/** Halo envelope around L2 (lateral amplitude + thickness). */
const HALO_MAJOR_KM = 900_000
const HALO_TUBE_KM = 260_000
const COLOR = '#e8d7a4'

const toScene = (km: number) => km / EARTH_RADIUS_KM

function dashedLine(points: Vector3[], opacity: number, dashSize: number, gapSize: number) {
  const geometry = new BufferGeometry().setFromPoints(points)
  const material = new LineDashedMaterial({
    color: COLOR,
    transparent: true,
    opacity,
    depthWrite: false,
    toneMapped: false,
    dashSize,
    gapSize,
  })
  const line = new Line(geometry, material)
  line.computeLineDistances()
  return line
}

function solidLoop(points: Vector3[], opacity: number) {
  const geometry = new BufferGeometry().setFromPoints(points)
  const material = new LineBasicMaterial({
    color: COLOR,
    transparent: true,
    opacity,
    depthWrite: false,
    toneMapped: false,
  })
  return new Line(geometry, material)
}

function ringPoints(radius: number, z: number, count = 96) {
  return Array.from({ length: count + 1 }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    return new Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, z)
  })
}

export default function L2Region({ sun, marker }: {
  sun: Vector3
  marker: RefObject<HTMLDivElement | null>
}) {
  const root = useRef<Group>(null)
  const l2World = useRef(new Vector3())
  const away = useMemo(() => new Vector3(), [])
  const localZ = useMemo(() => new Vector3(0, 0, 1), [])

  const axis = useMemo(
    () => dashedLine(
      [new Vector3(0, 0, toScene(INNER_KM * 0.82)), new Vector3(0, 0, toScene(OUTER_KM * 1.12))],
      0.55,
      6,
      3.5,
    ),
    [],
  )
  const innerRing = useMemo(
    () => dashedLine(ringPoints(toScene(HALO_MAJOR_KM * 0.92), toScene(INNER_KM)), 0.48, 5, 3),
    [],
  )
  const outerRing = useMemo(
    () => dashedLine(ringPoints(toScene(HALO_MAJOR_KM * 0.92), toScene(OUTER_KM)), 0.48, 5, 3),
    [],
  )
  const l2Ring = useMemo(
    () => solidLoop(ringPoints(toScene(HALO_MAJOR_KM * 0.55), toScene(L2_KM)), 0.72),
    [],
  )

  const halo = useMemo(() => {
    const geometry = new TorusGeometry(toScene(HALO_MAJOR_KM), toScene(HALO_TUBE_KM), 18, 72)
    const edges = new EdgesGeometry(geometry, 28)
    geometry.dispose()
    const material = new LineBasicMaterial({
      color: COLOR,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      toneMapped: false,
    })
    const mesh = new LineSegments(edges, material)
    mesh.position.set(0, 0, toScene(L2_KM))
    return mesh
  }, [])

  const core = useMemo(() => {
    const mesh = new Mesh(
      new TorusGeometry(toScene(18_000), toScene(4_500), 10, 36),
      new MeshBasicMaterial({
        color: COLOR,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        toneMapped: false,
        side: DoubleSide,
      }),
    )
    mesh.position.set(0, 0, toScene(L2_KM))
    return mesh
  }, [])

  useLayoutEffect(() => {
    if (!root.current || sun.lengthSq() < 1e-12) return
    away.copy(sun).negate().normalize()
    root.current.quaternion.setFromUnitVectors(localZ, away)
    l2World.current.copy(away).multiplyScalar(toScene(L2_KM))
  }, [away, localZ, sun])

  useEffect(() => () => {
    for (const object of [axis, innerRing, outerRing, l2Ring, halo, core]) {
      object.geometry.dispose()
      const material = object.material
      if (Array.isArray(material)) material.forEach(item => item.dispose())
      else material.dispose()
    }
  }, [axis, innerRing, outerRing, l2Ring, halo, core])

  return (
    <>
      <group ref={root}>
        <primitive object={axis} />
        <primitive object={innerRing} />
        <primitive object={outerRing} />
        <primitive object={l2Ring} />
        <primitive object={halo} />
        <primitive object={core} />
      </group>
      <SceneMarker position={l2World.current} anchor={marker} minDistance={40} maxDistance={Infinity} />
    </>
  )
}
