import { flashlightFragment, flashlightPosition, flashlightVertex, useFlashlight } from '../CameraFlashlight'
import { useLoader } from '@react-three/fiber'
import { Suspense, useEffect, useMemo } from 'react'
import { Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Quaternion, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import SceneAssetPending from '../SceneAssetPending'
import type { ReportSceneLoading } from '../SceneAssetPending'
import { EARTH_RADIUS_KM, skyDirection } from '../skyGeometry'
import { marsMoonRadius, marsMoons } from './marsSystem'
import type { MarsMoonId } from './marsSystem'

function MoonSurface({ id, sunlight }: { id: MarsMoonId; sunlight: Vector3 }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + 'mars/' + id + '.glb')
  const flashlightEnabled = useFlashlight()
  const light = useMemo(() => ({ value: new Vector3() }), [])
  light.value.copy(sunlight)
  const { model, materials } = useMemo(() => {
    const model = scene.clone(true)
    const materials: MeshBasicMaterial[] = []
    model.traverse(object => {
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
    return { model, materials }
  }, [scene, light, flashlightEnabled])
  useEffect(() => () => materials.forEach(material => material.dispose()), [materials])
  return <primitive object={model} scale={1 / EARTH_RADIUS_KM} />
}

export default function MarsMoonModel({ id, position, mars, sun, marsActive, reportSceneLoading }: {
  id: MarsMoonId; position: Vector3; mars: Vector3; sun: Vector3
  marsActive: boolean; reportSceneLoading: ReportSceneLoading
}) {
  const x = mars.clone().sub(position).normalize()
  const pole = marsMoons[id].pole
  const z = x.clone().cross(skyDirection(pole[0], pole[1])).normalize()
  const y = z.clone().cross(x)
  const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
  const sunlight = sun.clone().sub(position).normalize().applyQuaternion(rotation.clone().invert())
  const fallback = (
    <mesh>
      <sphereGeometry args={[marsMoonRadius(id), 12, 8]} />
      <meshBasicMaterial color={marsMoons[id].color} />
    </mesh>
  )
  return (
    <group position={position} quaternion={rotation}>
      {marsActive ? (
        <Suspense fallback={<>{fallback}<SceneAssetPending asset={id} report={reportSceneLoading} /></>}>
          <MoonSurface id={id} sunlight={sunlight} />
        </Suspense>
      ) : fallback}
    </group>
  )
}
