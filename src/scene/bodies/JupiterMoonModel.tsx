import { flashlightFragment, flashlightPosition, flashlightVertex, useFlashlight } from '../CameraFlashlight'
import { useLoader } from '@react-three/fiber'
import { Suspense, useEffect, useMemo } from 'react'
import { Box3, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3 } from 'three'
import type { Quaternion } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import SceneAssetPending from '../SceneAssetPending'
import type { ReportSceneLoading } from '../SceneAssetPending'
import { jupiterMoonRadius } from './jupiterSystem'
import type { JupiterMoonId } from './jupiterSystem'
import { galileanMoons } from './jupiterSystem'

function MoonSurface({ id, sunlight }: { id: JupiterMoonId; sunlight: Vector3 }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + 'jupiter/' + id + '.glb')
  const flashlightEnabled = useFlashlight()
  const light = useMemo(() => ({ value: new Vector3() }), [])
  light.value.copy(sunlight)
  const { model, materials } = useMemo(() => {
    const copy = scene.clone(true)
    const bounds = new Box3().setFromObject(copy)
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    const scale = (jupiterMoonRadius(id) * 2) / Math.max(size.x, size.y, size.z)
    const materials: MeshBasicMaterial[] = []
    copy.traverse(object => {
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return
      const material = new MeshBasicMaterial({ color: object.material.color, map: object.material.map, toneMapped: false })
      material.onBeforeCompile = shader => {
        shader.uniforms.moonLight = light
        shader.uniforms.flashlightEnabled = flashlightEnabled
        shader.vertexShader = flashlightVertex + 'varying vec3 moonNormal;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>', '#include <begin_vertex>\nmoonNormal = normal;\n' + flashlightPosition,
        )
        shader.fragmentShader = flashlightFragment + 'varying vec3 moonNormal;\nuniform vec3 moonLight;\n' + shader.fragmentShader.replace(
          '#include <map_fragment>',
          '#include <map_fragment>\nfloat shade = max(dot(normalize(moonNormal), moonLight), 0.0);\nfloat beam = flashlightBeam(dot(normalize(moonNormal), normalize(flashlightLocal)));\ndiffuseColor.rgb *= 0.09 + 0.91 * max(shade, beam);',
        )
      }
      object.material = material
      materials.push(material)
    })
    copy.position.copy(center).multiplyScalar(-scale)
    copy.scale.setScalar(scale)
    return { model: copy, materials }
  }, [scene, id, light, flashlightEnabled])
  useEffect(() => () => materials.forEach(material => material.dispose()), [materials])
  return <primitive object={model} />
}

export default function JupiterMoonModel({ id, position, sun, active, reportSceneLoading, rotation }: {
  id: JupiterMoonId
  position: Vector3
  sun: Vector3
  active: boolean
  reportSceneLoading: ReportSceneLoading
  rotation: Quaternion
}) {
  const sunlight = sun.clone().sub(position).normalize().applyQuaternion(rotation.clone().invert())
  const fallback = (
    <mesh>
      <sphereGeometry args={[jupiterMoonRadius(id), 24, 16]} />
      <meshBasicMaterial color={galileanMoons[id].color} />
    </mesh>
  )
  return (
    <group position={position} quaternion={rotation}>
      {active ? (
        <Suspense fallback={<>{fallback}<SceneAssetPending asset={id} report={reportSceneLoading} /></>}>
          <MoonSurface id={id} sunlight={sunlight} />
        </Suspense>
      ) : fallback}
    </group>
  )
}
