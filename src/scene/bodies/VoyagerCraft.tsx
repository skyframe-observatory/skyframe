import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { Box3, BufferGeometry, Mesh, Quaternion, Vector3 } from 'three'
import type { Material } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { EARTH_RADIUS_KM } from '../skyGeometry'
import { orbitLine } from '../orbitLine'
import { au } from './solarSystem'
import SceneMarker from '../SceneMarker'
import ModelPartMarkers from '../ModelPartMarkers'
import type { ModelPartLayer } from '../ModelPartMarkers'
import {
  voyagerCraft, voyagerIds, voyagerOffset, voyagerPath, voyagerPhotos, voyagerSceneLength,
} from './voyagerTrajectory'
import type { VoyagerId } from './voyagerTrajectory'

function VoyagerHalo({ point }: { point: Vector3 }) {
  const height = useThree(state => state.size.height)
  const uniforms = useMemo(() => ({
    viewportHeight: { value: height },
    modelSize: { value: voyagerSceneLength },
  }), [height])
  const geometry = useMemo(() => new BufferGeometry().setFromPoints([new Vector3()]), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <points position={point} geometry={geometry} renderOrder={5} frustumCulled={false}>
      <shaderMaterial uniforms={uniforms} transparent depthTest={false} depthWrite={false} toneMapped={false}
        vertexShader={`
          uniform float viewportHeight;
          uniform float modelSize;
          varying float opacity;
          void main() {
            vec4 center = modelViewMatrix * vec4(position, 1.0);
            float pixels = modelSize * projectionMatrix[1][1] * viewportHeight / (2.0 * max(1e-9, -center.z));
            opacity = 1.0 - smoothstep(12.0, 30.0, pixels);
            gl_Position = projectionMatrix * center;
            gl_PointSize = 38.0;
          }
        `}
        fragmentShader={`
          varying float opacity;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            float falloff = (d - 0.27) / 0.09;
            float halo = exp(-falloff * falloff) * 0.28;
            float ring = 1.0 - smoothstep(0.014, 0.055, abs(d - 0.27));
            float dot = 1.0 - smoothstep(0.035, 0.09, d);
            gl_FragColor = vec4(1.0, 1.0, 1.0, opacity * max(dot, min(1.0, ring + halo)));
          }
        `}
      />
    </points>
  )
}

function isPlaceholderCube(mesh: Mesh) {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
  const size = mesh.geometry.boundingBox?.getSize(new Vector3())
  return !!size && Math.abs(size.x - 1) < 0.02 && Math.abs(size.y - 1) < 0.02 && Math.abs(size.z - 1) < 0.02
}

function VoyagerModel({ modelParts }: { modelParts?: ModelPartLayer }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + 'jupiter/probes/voyager.glb')
  const model = useMemo(() => {
    const copy = scene.clone(true)
    const scale = 0.001 / EARTH_RADIUS_KM
    copy.traverse(object => {
      if (!(object instanceof Mesh)) return
      if (isPlaceholderCube(object)) {
        const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
        materials.forEach(material => { material.visible = false })
        return
      }
      const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of materials) {
        material.onBeforeCompile = shader => {
          shader.vertexShader = shader.vertexShader.replace('#include <logdepthbuf_vertex>',
            '#include <logdepthbuf_vertex>\n#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n vFragDepth = 1.0 + gl_Position.w * 400.0;\n#endif')
        }
      }
    })
    const bounds = new Box3().setFromObject(copy)
    copy.position.copy(bounds.getCenter(new Vector3())).multiplyScalar(-scale)
    copy.scale.setScalar(scale)
    return { object: copy, anchorScale: Math.max(...bounds.getSize(new Vector3()).toArray()) * scale / 2 }
  }, [scene])
  return <>
    <primitive object={model.object} />
    {modelParts && <ModelPartMarkers layer={modelParts} scale={model.anchorScale} />}
  </>
}

function earthPointing(position: Vector3) {
  const towardEarth = position.clone().negate()
  const attitude = new Quaternion()
  if (towardEarth.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 1, 0), towardEarth.normalize())
  return attitude
}

function VoyagerBody({ position, modelParts }: { position: Vector3; modelParts?: ModelPartLayer }) {
  const attitude = useMemo(() => earthPointing(position), [position])
  return <>
    <group position={position} quaternion={attitude}>
      <Suspense fallback={null}><VoyagerModel modelParts={modelParts} /></Suspense>
    </group>
    <VoyagerHalo point={position} />
  </>
}

function VoyagerPath({ id, sun }: { id: VoyagerId; sun: Vector3 }) {
  const line = useMemo(() => orbitLine(voyagerPath(id), voyagerCraft[id].color, { opacity: 0.9, fadeNear: 0.2 }), [id])
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])
  return <group position={sun}><primitive object={line} /></group>
}

function PhotoMarker({ position, anchor, selected }: {
  position: Vector3
  anchor: RefObject<HTMLDivElement | null>
  selected: boolean
}) {
  const projected = useMemo(() => new Vector3(), [])
  const segment = useMemo(() => new Vector3(), [])
  const closest = useMemo(() => new Vector3(), [])
  useFrame(({ camera, size }) => {
    const label = anchor.current
    if (!label) return
    camera.updateMatrixWorld()
    segment.copy(position).sub(camera.position)
    const t = -camera.position.dot(segment) / segment.lengthSq()
    const occluded = position.lengthSq() > 1 && t > 0 && t < 1 && closest.copy(camera.position).addScaledVector(segment, t).lengthSq() < 1
    projected.copy(position).project(camera)
    const visible = !occluded && projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < 0.92 && Math.abs(projected.y) < 0.9
    label.hidden = !visible
    if (!visible) return
    const near = selected || camera.position.distanceTo(position) < 8 * au
    label.dataset.detail = near ? 'near' : 'far'
    label.dataset.selected = String(selected)
    label.style.left = (projected.x + 1) * size.width / 2 + 'px'
    label.style.top = (1 - projected.y) * size.height / 2 + 'px'
  })
  return null
}

export default function VoyagerCraft({ sun, positions, showPath, showModel, markers, photoAnchors, selectedPhoto, modelParts }: {
  sun: Vector3
  positions: Record<VoyagerId, Vector3 | null>
  showPath: Record<VoyagerId, boolean>
  showModel: VoyagerId | null
  markers: Record<VoyagerId, RefObject<HTMLDivElement | null>>
  photoAnchors: Record<string, RefObject<HTMLDivElement | null>>
  selectedPhoto: string | null
  modelParts?: ModelPartLayer
}) {
  return <>
    {voyagerIds.map(id => {
      const position = positions[id]
      const path = showPath[id]
      const model = path || showModel === id
      return <group key={id}>
        {position && path && <VoyagerPath id={id} sun={sun} />}
        {position && model && <VoyagerBody position={position} modelParts={modelParts?.id === id ? modelParts : undefined} />}
        <SceneMarker anchor={markers[id]} position={position} fadeWorldSize={model ? voyagerSceneLength * 4 : 0} offset />
        {path && voyagerPhotos.filter(photo => photo.craft === id).map(photo => {
          const offset = voyagerOffset(id, photo.epoch)
          const point = offset?.add(sun) ?? null
          const anchor = photoAnchors[photo.id]
          return point && anchor
            ? <PhotoMarker key={photo.id} position={point} anchor={anchor} selected={selectedPhoto === photo.id} />
            : null
        })}
      </group>
    })}
  </>
}
