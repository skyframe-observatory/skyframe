import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useLoader } from '@react-three/fiber'
import { Vector3 } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import CraftFillLights from '../../missions/CraftFillLights'
import { prepareCraftScene } from '../../missions/prepareCraftScene'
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

function CruiseModel({ id }: { id: JupiterCruiseId }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + jupiterCruiseCraft[id].modelFile, loader => loader.setDRACOLoader(dracoLoader))
  const model = useMemo(
    () => prepareCraftScene(scene, jupiterCruiseSceneLength(id), { hidePlaceholderCubes: true }),
    [id, scene],
  )
  return <primitive object={model} />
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
        <CruiseModel id={id} />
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
