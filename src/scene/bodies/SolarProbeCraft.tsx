import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useLoader } from '@react-three/fiber'
import type { Vector3 } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { orbitLine } from '../orbitLine'
import CraftFillLights from '../../missions/CraftFillLights'
import { prepareCraftScene } from '../../missions/prepareCraftScene'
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

function ProbeModel({ id }: { id: SolarProbeId }) {
  const craft = solarProbeCraft[id]
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + craft.modelFile, loader => loader.setDRACOLoader(dracoLoader))
  const model = useMemo(
    () => prepareCraftScene(scene, solarProbeSceneLength(id), { hidePlaceholderCubes: true }),
    [id, scene],
  )
  return <primitive object={model} />
}

function SolarProbeBody({ id, position, sun, lit }: { id: SolarProbeId; position: Vector3; sun: Vector3; lit: boolean }) {
  const attitude = useMemo(() => solarProbeAttitude(position, sun), [position, sun])
  return <>
    <group position={position} quaternion={attitude}>
      {lit && <CraftFillLights size={solarProbeSceneLength(id)} color={solarProbeCraft[id].color} />}
      <Suspense fallback={null}><ProbeModel id={id} /></Suspense>
    </group>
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
        {position && model && <SolarProbeBody id={id} position={position} sun={sun} lit={layer.inspect === id} />}
        <SceneMarker id={id} anchor={layer.markers[id]} position={position} fadeWorldSize={solarProbeSceneLength(id)} offset keepVisible={model} />
      </group>
    })}
  </>
}
