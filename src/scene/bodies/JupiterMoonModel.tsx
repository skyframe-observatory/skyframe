import { flashlightFragment, flashlightPosition, flashlightVertex, useFlashlight } from '../CameraFlashlight'
import { useLoader } from '@react-three/fiber'
import { Suspense, useEffect, useMemo } from 'react'
import { Box3, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3 } from 'three'
import type { Quaternion } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import SceneAssetPending from '../SceneAssetPending'
import type { ReportSceneLoading } from '../SceneAssetPending'
import { jupiterMoonRadius } from './jupiterSystem'
import type { JupiterMoonId } from './jupiterSystem'
import { galileanMoons } from './jupiterSystem'

// Longitude of the prime meridian in each model's own frame. Turning the model by this much puts it on +X.
const mapTurn: Record<string, number> = {
  io: 90, europa: 90, ganymede: 90, callisto: 90,
  enceladus: 90, tethys: 90, dione: 90, rhea: 90, titan: 90, iapetus: 90,
  triton: 90, charon: -104.6,
}
const up = new Vector3(0, 1, 0)

function MoonSurface({ file, radius, sunlight, partialMap }: { file: string; radius: number; sunlight: Vector3; partialMap: boolean }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + file)
  const flashlightEnabled = useFlashlight()
  const light = useMemo(() => ({ value: new Vector3() }), [])
  light.value.copy(sunlight)
  const { model, materials } = useMemo(() => {
    const copy = scene.clone(true)
    const bounds = new Box3().setFromObject(copy)
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    const scale = (radius * 2) / Math.max(size.x, size.y, size.z)
    const materials: MeshBasicMaterial[] = []
    copy.traverse(object => {
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return
      const material = new MeshBasicMaterial({ color: object.material.color, map: object.material.map, toneMapped: false })
      material.onBeforeCompile = shader => {
        shader.uniforms.moonLight = light
        shader.uniforms.flashlightEnabled = flashlightEnabled
        shader.uniforms.partialMoonMap = { value: Number(partialMap) }
        shader.vertexShader = flashlightVertex + 'varying vec3 moonNormal;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>', '#include <begin_vertex>\nmoonNormal = normal;\n' + flashlightPosition,
        )
        shader.fragmentShader = flashlightFragment + 'varying vec3 moonNormal;\nuniform vec3 moonLight;\nuniform float partialMoonMap;\n' + shader.fragmentShader.replace(
          '#include <map_fragment>',
          '#include <map_fragment>\nfloat shade = max(dot(normalize(moonNormal), moonLight), 0.0);\nfloat beam = flashlightBeam(dot(normalize(moonNormal), normalize(flashlightLocal)));\nfloat missing = partialMoonMap * step(-0.25, moonNormal.y) * (1.0 - step(0.005, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))));\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.09, 0.11), missing);\nfloat ambient = mix(0.09, 0.30, partialMoonMap);\ndiffuseColor.rgb *= mix(ambient, 1.0, max(shade, beam));',
        )
      }
      object.material = material
      materials.push(material)
    })
    copy.position.copy(center).multiplyScalar(-scale)
    copy.scale.setScalar(scale)
    return { model: copy, materials }
  }, [scene, radius, light, flashlightEnabled, partialMap])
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
  return <MoonModel id={id} file={'jupiter/' + id + '.glb'} radius={jupiterMoonRadius(id)} color={galileanMoons[id].color}
    position={position} sun={sun} active={active} reportSceneLoading={reportSceneLoading} rotation={rotation} />
}

export function MoonModel({ id, file, radius, modelRadius = radius, color, position, sun, active, reportSceneLoading, rotation, partialMap = false }: {
  id: Parameters<ReportSceneLoading>[0]; file?: string; radius: number; modelRadius?: number; color: string; position: Vector3; sun: Vector3;
  active: boolean; reportSceneLoading: ReportSceneLoading; rotation: Quaternion
  partialMap?: boolean
}) {
  const turn = MathUtils.degToRad(mapTurn[id] ?? 0)
  const sunlight = sun.clone().sub(position).normalize().applyQuaternion(rotation.clone().invert()).applyAxisAngle(up, turn)
  const fallback = (
    <mesh>
      <sphereGeometry args={[radius, 24, 16]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
  return (
    <group position={position} quaternion={rotation}>
      {active && file ? (
        <Suspense fallback={<>{fallback}<SceneAssetPending asset={id} report={reportSceneLoading} /></>}>
          <group rotation-y={-turn}>
            <MoonSurface file={file} radius={modelRadius} sunlight={sunlight} partialMap={partialMap} />
          </group>
        </Suspense>
      ) : fallback}
    </group>
  )
}
