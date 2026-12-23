import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useLoader } from '@react-three/fiber'
import { BoxGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import type { BufferGeometry, Material } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import CraftFillLights from '../../missions/CraftFillLights'
import { prepareCraftScene } from '../../missions/prepareCraftScene'
import { EARTH_RADIUS_KM } from '../skyGeometry'
import { orbitLine } from '../orbitLine'
import SceneMarker from '../SceneMarker'
import { jupiterCruiseCraft, jupiterCruiseIds, jupiterCruisePath, jupiterCruiseSceneLength } from './jupiterCruiseTrajectory'
import type { JupiterCruiseId } from './jupiterCruiseTrajectory'

const dracoLoader = new DRACOLoader().setDecoderPath(import.meta.env.BASE_URL + 'telescopes/draco/')

export type JupiterCruiseLayer = {
  positions: Record<JupiterCruiseId, Vector3 | null>
  markers: Record<JupiterCruiseId, RefObject<HTMLDivElement | null>>
  showPath: Record<JupiterCruiseId, boolean>
  inspect: JupiterCruiseId | null
}

function CruisePath({ id, sun }: { id: JupiterCruiseId; sun: Vector3 }) {
  const line = useMemo(() => orbitLine(jupiterCruisePath(id), jupiterCruiseCraft[id].color, { opacity: 0.85, fadeNear: 0.2 }), [id])
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])
  return <group position={sun}><primitive object={line} /></group>
}

function ClipperModel() {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + 'jupiter/probes/europa-clipper.glb', loader => loader.setDRACOLoader(dracoLoader))
  const model = useMemo(
    () => prepareCraftScene(scene, jupiterCruiseSceneLength('europa-clipper'), { hidePlaceholderCubes: true }),
    [scene],
  )
  return <primitive object={model} />
}

/** Simplified JUICE built for this viewer. ESA does not publish a flight GLB alongside the NASA cruise models. */
function buildJuice() {
  const group = new Group()
  const geometries: BufferGeometry[] = []
  const add = (geometry: BufferGeometry, material: Material, position: [number, number, number], rotation?: [number, number, number]) => {
    geometries.push(geometry)
    const mesh = new Mesh(geometry, material)
    mesh.position.set(...position)
    if (rotation) mesh.rotation.set(...rotation)
    mesh.frustumCulled = false
    group.add(mesh)
  }
  const foil = () => new MeshStandardMaterial({ color: '#d8c27a', metalness: 0.55, roughness: 0.45, side: DoubleSide })
  const panel = () => new MeshStandardMaterial({ color: '#4d6fb5', metalness: 0.45, roughness: 0.4, side: DoubleSide })
  const white = () => new MeshStandardMaterial({ color: '#ececec', metalness: 0.12, roughness: 0.5, side: DoubleSide })
  add(new BoxGeometry(2.6, 2.2, 2.4), foil(), [0, 0, 0])
  add(new CylinderGeometry(1.25, 1.25, 0.12, 28), white(), [0, 0, 1.7], [Math.PI / 2, 0, 0])
  add(new CylinderGeometry(0.05, 0.05, 1.4, 8), white(), [0, 0, 1.05], [Math.PI / 2, 0, 0])
  for (const side of [-1, 1]) {
    add(new BoxGeometry(10.4, 0.12, 2.4), panel(), [side * 7.1, 0, 0])
    add(new BoxGeometry(2.4, 0.12, 4.6), panel(), [side * 4.4, 0, 0])
  }
  add(new CylinderGeometry(0.04, 0.04, 10.6, 8), white(), [0, 6.2, -0.4])
  add(new CylinderGeometry(0.03, 0.03, 16, 8), white(), [0, -8.4, 0.2])
  return { group, geometries }
}

function JuiceModel() {
  const built = useMemo(() => {
    const { group, geometries } = buildJuice()
    group.scale.setScalar(0.001 / EARTH_RADIUS_KM)
    return { group, geometries }
  }, [])
  useEffect(() => () => {
    built.geometries.forEach(geometry => geometry.dispose())
    built.group.traverse(object => {
      if (object instanceof Mesh) (object.material as Material).dispose()
    })
  }, [built])
  return <primitive object={built.group} />
}

function CruiseMarker({ id }: { id: JupiterCruiseId }) {
  return (
    <mesh frustumCulled={false}>
      <sphereGeometry args={[jupiterCruiseSceneLength(id) * 0.5, 12, 12]} />
      <meshBasicMaterial color={jupiterCruiseCraft[id].color} toneMapped={false} />
    </mesh>
  )
}

function CruiseBody({ id, position, lit }: { id: JupiterCruiseId; position: Vector3; lit: boolean }) {
  return (
    <group position={position}>
      {lit && <CraftFillLights size={jupiterCruiseSceneLength(id)} color={jupiterCruiseCraft[id].color} />}
      <Suspense fallback={<CruiseMarker id={id} />}>
        {id === 'europa-clipper' ? <ClipperModel /> : <JuiceModel />}
      </Suspense>
    </group>
  )
}

export default function JupiterCruiseCraft({ sun, layer }: { sun: Vector3; layer: JupiterCruiseLayer }) {
  return <>
    {jupiterCruiseIds.map(id => {
      const position = layer.positions[id]
      const path = layer.showPath[id]
      const shown = path || layer.inspect === id
      return <group key={id}>
        {position && path && <CruisePath id={id} sun={sun} />}
        {position && shown && <CruiseBody id={id} position={position} lit={layer.inspect === id} />}
        <SceneMarker id={id} anchor={layer.markers[id]} position={position} fadeWorldSize={jupiterCruiseSceneLength(id)} offset keepVisible={shown} />
      </group>
    })}
  </>
}
