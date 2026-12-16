import { Suspense, useEffect, useMemo, type ReactNode, type RefObject } from 'react'
import { useLoader } from '@react-three/fiber'
import { DoubleSide, MeshBasicMaterial, Quaternion, RingGeometry, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Box3, Mesh, MeshStandardMaterial } from 'three'
import SceneMarker from './SceneMarker'
import { sizeCompareBounds, sizeCompareLayout } from './sizeCompareCatalog'
import type { SizeComparePlacement } from './sizeCompareCatalog'
import type { ReportSceneLoading } from './SceneAssetPending'
import SceneAssetPending from './SceneAssetPending'

const lightDir = new Vector3(0.55, 0.7, 0.85).normalize()
const identity = new Quaternion()

function TexturedSphere({ mapUrl, radius, color, emissive = false }: { mapUrl: string; radius: number; color: string; emissive?: boolean }) {
  const map = useLoader(TextureLoader, mapUrl)
  map.colorSpace = SRGBColorSpace
  const material = useMemo(() => {
    const result = new MeshBasicMaterial({ map, toneMapped: false })
    if (!emissive) {
      result.onBeforeCompile = shader => {
        shader.uniforms.sizeLight = { value: lightDir }
        shader.vertexShader = 'varying vec3 sizeNormal;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>', '#include <begin_vertex>\nsizeNormal = normal;',
        )
        shader.fragmentShader = 'varying vec3 sizeNormal;\nuniform vec3 sizeLight;\n' + shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          float shade = max(dot(normalize(sizeNormal), sizeLight), 0.0);
          diffuseColor.rgb *= 0.28 + 0.72 * pow(shade, 0.7);`,
        )
      }
    }
    return result
  }, [map, emissive])
  useEffect(() => () => material.dispose(), [material])
  return (
    <mesh>
      <sphereGeometry args={[radius, 64, 48]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

function ColorSphere({ radius, color }: { radius: number; color: string }) {
  return (
    <mesh>
      <sphereGeometry args={[radius, 32, 24]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  )
}

function SaturnRings({ radius }: { radius: number }) {
  const map = useLoader(TextureLoader, import.meta.env.BASE_URL + 'planets/hd-saturn_ring_alpha.webp')
  map.colorSpace = SRGBColorSpace
  const geometry = useMemo(() => {
    const inner = radius * 1.24
    const outer = radius * 2.33
    const ring = new RingGeometry(inner, outer, 128)
    const points = ring.getAttribute('position')
    const uv = ring.getAttribute('uv')
    for (let i = 0; i < points.count; i++) {
      const r = Math.hypot(points.getX(i), points.getY(i))
      uv.setXY(i, (r - inner) / (outer - inner), 0.5)
    }
    return ring
  }, [radius])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} rotation={[Math.PI / 2, 0, 0]}>
      <meshBasicMaterial map={map} side={DoubleSide} transparent alphaTest={0.025} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

function MoonGlb({ file, radius }: { file: string; radius: number }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + file)
  const model = useMemo(() => {
    const copy = scene.clone(true)
    const bounds = new Box3().setFromObject(copy)
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    const scale = (radius * 2) / Math.max(size.x, size.y, size.z, 1e-9)
    copy.traverse(object => {
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return
      const material = new MeshBasicMaterial({ color: object.material.color, map: object.material.map, toneMapped: false })
      material.onBeforeCompile = shader => {
        shader.uniforms.sizeLight = { value: lightDir }
        shader.vertexShader = 'varying vec3 sizeNormal;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>', '#include <begin_vertex>\nsizeNormal = normal;',
        )
        shader.fragmentShader = 'varying vec3 sizeNormal;\nuniform vec3 sizeLight;\n' + shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          float shade = max(dot(normalize(sizeNormal), sizeLight), 0.0);
          diffuseColor.rgb *= 0.28 + 0.72 * pow(shade, 0.7);`,
        )
      }
      object.material = material
    })
    copy.position.copy(center).multiplyScalar(-scale)
    copy.scale.setScalar(scale)
    return copy
  }, [scene, radius])
  return <primitive object={model} />
}

function BodyMesh({ body, report }: { body: SizeComparePlacement; report: ReportSceneLoading }) {
  const pending = <SceneAssetPending asset={body.id as Parameters<ReportSceneLoading>[0]} report={report} />
  const fallback = <ColorSphere radius={body.radius} color={body.color} />
  let surface: ReactNode = fallback
  if (body.sphere === 'earth') {
    surface = (
      <Suspense fallback={<>{fallback}{pending}</>}>
        <TexturedSphere mapUrl={import.meta.env.BASE_URL + 'earth-day.webp'} radius={body.radius} color={body.color} />
      </Suspense>
    )
  } else if (body.sphere === 'moon') {
    surface = (
      <Suspense fallback={<>{fallback}{pending}</>}>
        <TexturedSphere mapUrl={import.meta.env.BASE_URL + 'moon-color.webp'} radius={body.radius} color={body.color} />
      </Suspense>
    )
  } else if (body.sphere === 'sun') {
    surface = (
      <Suspense fallback={<>{fallback}{pending}</>}>
        <TexturedSphere mapUrl={import.meta.env.BASE_URL + 'planets/hd-sun.webp'} radius={body.radius} color={body.color} emissive />
      </Suspense>
    )
  } else if (body.sphere) {
    const map = body.planetMap ?? body.sphere
    const hd = import.meta.env.BASE_URL + 'planets/hd-' + map + '.webp'
    const sd = import.meta.env.BASE_URL + 'planets/' + map + '.jpg'
    surface = (
      <Suspense fallback={<>{fallback}{pending}</>}>
        <Suspense fallback={<TexturedSphere mapUrl={sd} radius={body.radius} color={body.color} />}>
          <TexturedSphere mapUrl={hd} radius={body.radius} color={body.color} />
        </Suspense>
      </Suspense>
    )
  } else if (body.model) {
    surface = (
      <Suspense fallback={<>{fallback}{pending}</>}>
        <MoonGlb file={body.model} radius={body.radius} />
      </Suspense>
    )
  }
  return (
    <group position={body.position} quaternion={identity}>
      {surface}
      {body.ringOuter && (
        <Suspense fallback={null}>
          <SaturnRings radius={body.radius} />
        </Suspense>
      )}
    </group>
  )
}

export default function SizeCompareOverlay({ labelAnchors, reportSceneLoading }: {
  labelAnchors: Record<string, RefObject<HTMLDivElement | null>>
  reportSceneLoading: ReportSceneLoading
}) {
  const layout = useMemo(() => sizeCompareLayout(), [])
  const floor = useMemo(() => sizeCompareBounds(layout).width, [layout])
  return (
    <group>
      <ambientLight intensity={0.55} />
      <directionalLight position={[8, 14, 18]} intensity={1.6} color="#fff6e8" />
      <directionalLight position={[-10, 4, -6]} intensity={0.35} color="#9bb8ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[floor / 2, -0.02, 0]} receiveShadow={false}>
        <planeGeometry args={[floor + 8, Math.max(8, floor * 0.12)]} />
        <meshBasicMaterial color="#0a101c" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      {layout.map(body => (
        <group key={body.id}>
          <BodyMesh body={body} report={reportSceneLoading} />
          <SceneMarker
            anchor={labelAnchors[body.id]!}
            position={body.labelPosition}
            maxDistance={1e9}
            minDistance={0}
            occludeEarth={false}
          />
        </group>
      ))}
    </group>
  )
}

export { sizeCompareCamera } from './sizeCompareCatalog'
