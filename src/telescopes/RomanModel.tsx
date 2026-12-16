import { useFrame, useLoader } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Box3, Group, Mesh, Vector3 } from 'three'
import type { Material } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { telescopes } from './observation'
import type { TelescopeId } from './observation'
import { EARTH_RADIUS_KM } from '../scene/skyGeometry'
import ModelPartMarkers from '../scene/ModelPartMarkers'
import type { ModelPartLayer } from '../scene/ModelPartMarkers'

export const romanLength = 0.0127 / EARTH_RADIUS_KM
export const romanCloseDistance = romanLength * 2.8
export const romanMinDistance = romanLength * 0.95
const modelVisibilityDistance = 0.045

export default function RomanModel({ position, onReady, id = 'roman', issPreview = false, modelParts }: {
  position: Vector3; onReady: (ready: boolean) => void; id?: TelescopeId; issPreview?: boolean; modelParts?: ModelPartLayer
}) {
  const modelId = id === 'iss' && issPreview ? 'iss-preview' : id
  const file = id === 'roman' ? 'roman.glb' : 'telescopes/' + modelId + '.glb'
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + file, loader => {
    loader.setMeshoptDecoder(MeshoptDecoder)
    if (id !== 'roman' && !loader.dracoLoader) loader.setDRACOLoader(
      new DRACOLoader().setDecoderPath(import.meta.env.BASE_URL + 'telescopes/draco/'),
    )
  })
  const group = useRef<Group>(null)
  useEffect(() => {
    onReady(true)
    return () => onReady(false)
  }, [onReady])
  const model = useMemo(() => {
    const copy = scene.clone(true)
    if (modelId === 'iss-preview') {
      // The preview asset includes detached geometry outside the station.
      const extras = copy.children.flatMap(node => [node, ...node.children])
      extras.filter(node => /^(bendedtru|pCylinder)/.test(node.name)).forEach(node => node.removeFromParent())
    }
    const bounds = new Box3().setFromObject(copy)
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    const scale = (telescopes[id].lengthKm / EARTH_RADIUS_KM) / Math.max(size.x, size.y, size.z)
    copy.traverse(object => {
      if (!(object instanceof Mesh)) return
      const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of materials) {
        material.onBeforeCompile = shader => {
          // Roman is meters across in an Earth-radius scene. Give its local surfaces
          // more depth precision while the spacecraft is the closest object.
          shader.vertexShader = shader.vertexShader.replace('#include <logdepthbuf_vertex>',
            '#include <logdepthbuf_vertex>\n#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n vFragDepth = 1.0 + gl_Position.w * 400.0;\n#endif')
        }
      }
    })
    return { object: copy, position: center.multiplyScalar(-scale), scale }
  }, [scene, id, modelId])

  useFrame(({ camera }) => {
    if (group.current) group.current.visible = camera.position.distanceTo(position) < modelVisibilityDistance
  })

  return (
    <group ref={group} position={position} visible={false}>
      <group rotation={[0, 0, id === 'roman' ? Math.PI / 2 : 0]}>
        <primitive object={model.object} position={model.position} scale={model.scale} />
        {modelParts?.id === id && <ModelPartMarkers layer={modelParts} scale={telescopes[id].lengthKm / EARTH_RADIUS_KM / 2}
          preview={modelId === 'iss-preview'} />}
      </group>
    </group>
  )
}
