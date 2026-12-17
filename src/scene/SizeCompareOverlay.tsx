import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { DoubleSide, Frustum, Matrix4, MeshBasicMaterial, RingGeometry, Sphere, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Box3, Mesh, MeshStandardMaterial } from 'three'
import SceneMarker from './SceneMarker'
import { sizeCompareBounds, sizeCompareLayout } from './sizeCompareCatalog'
import type { SizeComparePlacement } from './sizeCompareCatalog'
import type { ReportSceneLoading } from './SceneAssetPending'
import SceneAssetPending from './SceneAssetPending'

const lightDir = new Vector3(0.55, 0.7, 0.85).normalize()
const xAxis = new Vector3(1, 0, 0)

function TexturedSphere({ mapUrl, radius, emissive = false }: { mapUrl: string; radius: number; emissive?: boolean }) {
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

function MoonGlb({ file, radius, tilt, partialMap }: { file: string; radius: number; tilt: number; partialMap: boolean }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + file)
  const { model, materials } = useMemo(() => {
    const copy = scene.clone(true)
    const bounds = new Box3().setFromObject(copy)
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    const scale = (radius * 2) / Math.max(size.x, size.y, size.z, 1e-9)
    const materials: MeshBasicMaterial[] = []
    const moonLight = lightDir.clone().applyAxisAngle(xAxis, -tilt)
    copy.traverse(object => {
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return
      const material = new MeshBasicMaterial({ color: object.material.color, map: object.material.map, toneMapped: false })
      material.onBeforeCompile = shader => {
        shader.uniforms.sizeLight = { value: moonLight }
        shader.uniforms.partialMap = { value: Number(partialMap) }
        shader.vertexShader = 'varying vec3 sizeNormal;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>', '#include <begin_vertex>\nsizeNormal = normal;',
        )
        shader.fragmentShader = 'varying vec3 sizeNormal;\nuniform vec3 sizeLight;\nuniform float partialMap;\n' + shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          float shade = max(dot(normalize(sizeNormal), sizeLight), 0.0);
          float missing = partialMap * (1.0 - step(0.005, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.085, 0.10), missing);
          diffuseColor.rgb *= 0.55 + 0.45 * shade;`,
        )
      }
      object.material = material
      materials.push(material)
    })
    copy.position.copy(center).multiplyScalar(-scale)
    copy.scale.setScalar(scale)
    return { model: copy, materials }
  }, [scene, radius, tilt, partialMap])
  useEffect(() => () => materials.forEach(material => material.dispose()), [materials])
  return <group rotation-x={tilt}><primitive object={model} /></group>
}

class CompareAssetBoundary extends Component<{ fallback: ReactNode; onReady: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onReady() }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function BodyDetail({ body, onReady }: { body: SizeComparePlacement; onReady: () => void }) {
  useEffect(() => { onReady() }, [onReady])
  const base = import.meta.env.BASE_URL
  if (body.model) {
    // Voyager's Uranian moon maps cover mostly the southern hemispheres. Triton's
    // southern terrain also has the strongest coverage in the comparison view.
    const partialMap = body.group === 'Uranus' || body.id === 'triton'
    return <MoonGlb file={body.model} radius={body.radius} tilt={partialMap ? -Math.PI / 2 : 0} partialMap={partialMap} />
  }
  const map = body.sphere === 'earth' ? 'earth-day.webp'
    : body.sphere === 'moon' ? 'moon-color.webp'
      : 'planets/hd-' + (body.planetMap ?? body.sphere) + '.webp'
  return <>
    <TexturedSphere mapUrl={base + map} radius={body.radius} emissive={body.sphere === 'sun'} />
    {body.ringOuter && <SaturnRings radius={body.radius} />}
  </>
}

function CompareBody({ body, report, onReady }: {
  body: SizeComparePlacement; report: ReportSceneLoading; onReady: (id: string) => void
}) {
  const ready = useCallback(() => onReady(body.id), [body.id, onReady])
  const fallback = <ColorSphere radius={body.radius} color={body.color} />
  return <CompareAssetBoundary fallback={fallback} onReady={ready}>
    <Suspense fallback={<>{fallback}<SceneAssetPending asset={body.id as Parameters<ReportSceneLoading>[0]} report={report} /></>}>
      <BodyDetail body={body} onReady={ready} />
    </Suspense>
  </CompareAssetBoundary>
}

export default function SizeCompareOverlay({ labelAnchors, reportSceneLoading }: {
  labelAnchors: Record<string, RefObject<HTMLDivElement | null>>
  reportSceneLoading: ReportSceneLoading
}) {
  const layout = useMemo(() => sizeCompareLayout(), [])
  const floor = useMemo(() => sizeCompareBounds(layout).width, [layout])
  const [requested, setRequested] = useState<ReadonlySet<string>>(() => new Set())
  const loading = useRef<string | null>(null)
  const nextLoad = useRef(0)
  const view = useMemo(() => ({ frustum: new Frustum(), matrix: new Matrix4(), bounds: new Sphere() }), [])

  useFrame(({ camera, size }) => {
    const now = performance.now()
    if (loading.current !== null || now < nextLoad.current) return
    nextLoad.current = now + 75
    camera.updateMatrixWorld()
    view.frustum.setFromProjectionMatrix(view.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const pixelScale = size.height * camera.projectionMatrix.elements[5]
    const visibleBody = layout.find(body => {
      if ((!body.model && !body.sphere) || requested.has(body.id)) return false
      view.bounds.center.copy(body.position)
      view.bounds.radius = body.radius * (body.ringOuter ?? 1)
      const distance = camera.position.distanceTo(body.position)
      return body.radius * pixelScale >= 12 * distance && view.frustum.intersectsSphere(view.bounds)
    })
    if (!visibleBody) return
    loading.current = visibleBody.id
    setRequested(previous => new Set(previous).add(visibleBody.id))
  })

  const finishDetail = useCallback((id: string) => {
    if (loading.current !== id) return
    loading.current = null
    nextLoad.current = performance.now() + 75
  }, [])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[floor / 2, -0.02, 0]} receiveShadow={false}>
        <planeGeometry args={[floor + 8, Math.max(8, floor * 0.12)]} />
        <meshBasicMaterial color="#0a101c" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      {layout.map(body => (
        <group key={body.id}>
          <group position={body.position}>
            {requested.has(body.id) ? <CompareBody body={body} report={reportSceneLoading} onReady={finishDetail} />
              : <ColorSphere radius={body.radius} color={body.color} />}
          </group>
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
