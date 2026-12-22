import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useLoader } from '@react-three/fiber'
import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three'
import type { BufferGeometry, Material, Vector3 } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { EARTH_RADIUS_KM } from '../skyGeometry'
import { orbitLine } from '../orbitLine'
import { prepareCraftScene } from '../../missions/prepareCraftScene'
import CraftHalo from './CraftHalo'
import SceneMarker from '../SceneMarker'
import {
  solarProbeAttitude, solarProbeCraft, solarProbeIds, solarProbePath, solarProbeSceneLength,
} from './solarProbeTrajectory'
import type { SolarProbeId } from './solarProbeTrajectory'

const dracoLoader = new DRACOLoader().setDecoderPath(import.meta.env.BASE_URL + 'telescopes/draco/')

export type SolarProbeLayer = {
  positions: Record<SolarProbeId, Vector3 | null>
  markers: Record<SolarProbeId, RefObject<HTMLDivElement | null>>
  showPath: Record<SolarProbeId, boolean>
  inspect: SolarProbeId | null
}

function ParkerModel() {
  const craft = solarProbeCraft.parker
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + craft.modelFile, loader => loader.setDRACOLoader(dracoLoader))
  const model = useMemo(
    () => prepareCraftScene(scene, solarProbeSceneLength('parker'), { hidePlaceholderCubes: true }),
    [scene],
  )
  return <primitive object={model} />
}

/** Keep metre-scale parts from z-fighting under the logarithmic depth buffer, as the other craft models do. */
function patchDepth(material: Material) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <logdepthbuf_vertex>', `
      #include <logdepthbuf_vertex>
      #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
        vFragDepth = 1.0 + gl_Position.w + clamp(gl_Position.w * 2047.0, 0.0, 0.004);
      #endif
    `)
  }
  return material
}

/**
 * A simplified Solar Orbiter built for this viewer: sizes are approximate and details are left out.
 * The heat shield is at -Z, so the spacecraft's attitude points it at the Sun.
 */
function buildSolarOrbiter() {
  const group = new Group()
  const geometries: BufferGeometry[] = []
  const add = (geometry: BufferGeometry, material: Material, position: [number, number, number], rotation?: [number, number, number]) => {
    geometries.push(geometry)
    const mesh = new Mesh(geometry, patchDepth(material))
    mesh.position.set(...position)
    if (rotation) mesh.rotation.set(...rotation)
    mesh.frustumCulled = false
    group.add(mesh)
  }
  const foil = () => new MeshStandardMaterial({ color: '#c9a24c', metalness: 0.7, roughness: 0.42 })
  const shield = () => new MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.15, roughness: 0.9 })
  const panel = () => new MeshStandardMaterial({ color: '#1a2a5e', metalness: 0.75, roughness: 0.32 })
  const white = () => new MeshStandardMaterial({ color: '#ececec', metalness: 0.1, roughness: 0.55 })
  add(new BoxGeometry(3.1, 2.4, 0.08), shield(), [0, 0, -1.55])
  add(new BoxGeometry(2.5, 2.1, 2.0), foil(), [0, 0, -0.45])
  add(new ConeGeometry(0.85, 0.3, 28), white(), [0, 0, 0.9], [Math.PI / 2, 0, 0])
  add(new CylinderGeometry(0.04, 0.04, 1.6, 8), white(), [0, 0, 0.7], [Math.PI / 2, 0, 0])
  for (const side of [-1, 1]) {
    add(new BoxGeometry(0.9, 0.06, 0.12), foil(), [side * 1.7, 0, -0.45])
    add(new BoxGeometry(4.4, 0.04, 2.2), panel(), [side * 4.35, 0, -0.45])
  }
  add(new CylinderGeometry(0.03, 0.03, 4.4, 6), white(), [1.9, 1.5, -0.45], [0, 0, Math.PI / 2])
  return { group, geometries }
}

function SolarOrbiterModel() {
  const built = useMemo(() => {
    const { group, geometries } = buildSolarOrbiter()
    const scale = 0.001 / EARTH_RADIUS_KM
    group.scale.setScalar(scale)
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

function SolarProbeBody({ id, position, sun }: { id: SolarProbeId; position: Vector3; sun: Vector3 }) {
  const attitude = useMemo(() => solarProbeAttitude(position, sun), [position, sun])
  return <>
    <group position={position} quaternion={attitude}>
      <Suspense fallback={null}>{id === 'parker' ? <ParkerModel /> : <SolarOrbiterModel />}</Suspense>
    </group>
    <CraftHalo point={position} modelSize={solarProbeSceneLength(id)} />
  </>
}

function SolarProbePath({ id, sun }: { id: SolarProbeId; sun: Vector3 }) {
  const line = useMemo(() => orbitLine(solarProbePath(id), solarProbeCraft[id].color, { opacity: 0.85, fadeNear: 0.2 }), [id])
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])
  return <group position={sun}><primitive object={line} /></group>
}

export default function SolarProbeCraft({ sun, layer }: { sun: Vector3; layer: SolarProbeLayer }) {
  return <>
    {solarProbeIds.map(id => {
      const position = layer.positions[id]
      const path = layer.showPath[id]
      const model = path || layer.inspect === id
      return <group key={id}>
        {position && path && <SolarProbePath id={id} sun={sun} />}
        {position && model && <SolarProbeBody id={id} position={position} sun={sun} />}
        <SceneMarker anchor={layer.markers[id]} position={position} fadeWorldSize={model ? solarProbeSceneLength(id) * 4 : 0} offset />
      </group>
    })}
  </>
}
