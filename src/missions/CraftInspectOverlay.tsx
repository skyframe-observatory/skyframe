import { Suspense, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { Vector3 } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { craftModel } from './craftModels'
import type { CraftId } from './craftModels'
import { prepareCraftScene } from './prepareCraftScene'

const dracoLoader = new DRACOLoader().setDecoderPath(import.meta.env.BASE_URL + 'telescopes/draco/')

/**
 * Museum-scale display size in Earth radii. Real craft are metres across; Inspect
 * enlarges them so viewers can study detail floating clear of Earth.
 */
export const CRAFT_INSPECT_SIZE = 0.22

/**
 * Staging point in front of Earth along +Z so a default Earth-facing camera still
 * has a clear look at the craft, and dedicated Inspect framing sits on top of it.
 */
export const craftInspectOffset = new Vector3(0, 0.2, 2.55)

function CraftMesh({ id }: { id: CraftId }) {
  const craft = craftModel(id)
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + craft.file, loader => loader.setDRACOLoader(dracoLoader))
  const model = useMemo(
    () => prepareCraftScene(scene, CRAFT_INSPECT_SIZE, {
      hidePlaceholderCubes: true,
      unlit: true,
      inspectDepth: true,
    }),
    [scene],
  )
  return <primitive object={model} />
}

export default function CraftInspectOverlay({ craftId }: { craftId: CraftId }) {
  return (
    <group position={craftInspectOffset}>
      <Suspense fallback={null}>
        <CraftMesh id={craftId} />
      </Suspense>
      <ambientLight intensity={1.1} />
      <directionalLight position={[0.6, 0.9, 0.4]} intensity={1.8} color="#fff6e8" />
      <directionalLight position={[-0.8, 0.3, -0.5]} intensity={0.9} color="#9bb8ff" />
    </group>
  )
}

export function craftInspectFrameDistance(_id: CraftId) {
  return CRAFT_INSPECT_SIZE * 2.15
}
