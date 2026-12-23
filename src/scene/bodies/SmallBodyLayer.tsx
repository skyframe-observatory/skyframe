import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useLoader } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Mesh, PointsMaterial, Quaternion, Vector3 } from 'three'
import type { Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { orbitLine } from '../orbitLine'
import SceneMarker from '../SceneMarker'
import { craftPath, targetPath, targetRadii } from './smallBodyTrajectory'
import { smallBodyModels } from './smallBodyModels'
import { useUserModel } from './userModels'
import type { Physical, SmallBodyData } from './smallBodyTrajectory'
import { EARTH_RADIUS_KM } from '../skyGeometry'

export type SmallBodyTargetState = {
  key: string
  name: string
  kind: 'comet' | 'asteroid' | 'dwarf' | 'moon'
  /** An approximate color for a body drawn as a plain ellipsoid, where the catalog knows how it looks. */
  tint?: [number, number, number]
  position: Vector3
  physical: Physical
  /** Scene-space velocity (any length) of the target, which sets the bend of a comet's dust tail. */
  velocity: Vector3 | null
}

/** What the scene draws for the mission whose page is open. Positions are in the scene, not relative to the Sun. */
export type SmallBodyLayerState = {
  mission: string
  color: string
  data: SmallBodyData | null
  craft: Vector3 | null
  targets: SmallBodyTargetState[]
  craftMarker: RefObject<HTMLDivElement | null>
  targetMarkers: RefObject<HTMLDivElement | null>[]
  showPath: boolean
  /** Targets whose whole route is drawn, which for a famous comet or asteroid is every target, even when it is not in range. */
  pathKeys?: string[]
  /** A dwarf planet's orbit is drawn by the Dwarf planet orbits layer, so its long sampled route (Ceres goes around 65 times) is not drawn again. */
  hideTargetPaths?: boolean
}

/** A spacecraft is a few meters across, which is far smaller than a pixel at any distance the viewer shows. */
export const smallBodyCraftSize = 6 / 1000 / EARTH_RADIUS_KM

function hash(text: string) {
  let value = 2166136261
  for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 16777619)
  return (value >>> 0) / 4294967296
}

/** A lumpy stand-in for the body, scaled to its real size. Its true shape is not drawn. */
function buildRock(key: string, radiiKm: [number, number, number], comet: boolean) {
  const base = new IcosahedronGeometry(1, 4)
  base.deleteAttribute('normal')
  base.deleteAttribute('uv')
  const geometry = mergeVertices(base)
  base.dispose()
  const positions = geometry.getAttribute('position') as BufferAttribute
  const largest = Math.max(...radiiKm)
  // Small bodies are rough and lumpy; big ones such as Ceres or Vesta are close to round.
  const lumpiness = largest < 30 ? 0.16 : largest < 150 ? 0.05 : 0.012
  const seed = [hash(key + 'a') * 6.28, hash(key + 'b') * 6.28, hash(key + 'c') * 6.28]
  const scale = 1 / EARTH_RADIUS_KM
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = positions.getY(i)
    const z = positions.getZ(i)
    const lump = Math.sin(x * 2.3 + seed[0]) * Math.sin(y * 2.9 + seed[1]) * Math.sin(z * 2.1 + seed[2])
      + 0.5 * Math.sin(x * 5.1 + y * 4.3 + seed[1]) * Math.sin(z * 4.7 + seed[0])
    const factor = 1 + lumpiness * lump
    positions.setXYZ(i, x * radiiKm[0] * factor * scale, y * radiiKm[1] * factor * scale, z * radiiKm[2] * factor * scale)
  }
  geometry.computeVertexNormals()
  geometry.setAttribute('color', new Float32BufferAttribute(new Float32Array(positions.count * 3), 3))
  return { geometry, comet }
}

function rockColor(albedo: number, comet: boolean): [number, number, number] {
  if (comet) return [0.2, 0.18, 0.16]
  if (albedo < 0.08) return [0.3, 0.28, 0.26]
  if (albedo < 0.2) return [0.52, 0.49, 0.45]
  return [0.72, 0.69, 0.64]
}

/** Light the surface from the Sun's direction as seen from this body, baked into vertex colors. */
function useBakedLight(geometry: BufferGeometry, tint: [number, number, number], target: SmallBodyTargetState, sun: Vector3) {
  const light = useMemo(() => {
    const direction = sun.clone().sub(target.position).normalize()
    return new Vector3(Math.round(direction.x * 60) / 60, Math.round(direction.y * 60) / 60, Math.round(direction.z * 60) / 60).normalize()
  }, [sun, target.position])
  const [red, green, blue] = tint
  useEffect(() => {
    const normals = geometry.getAttribute('normal') as BufferAttribute
    const colors = geometry.getAttribute('color') as BufferAttribute
    for (let i = 0; i < normals.count; i++) {
      const lit = Math.max(0, normals.getX(i) * light.x + normals.getY(i) * light.y + normals.getZ(i) * light.z)
      const shade = 0.04 + 0.96 * lit
      colors.setXYZ(i, red * shade, green * shade, blue * shade)
    }
    colors.needsUpdate = true
  }, [geometry, light, red, green, blue])
}

function Stand({ target, sun }: { target: SmallBodyTargetState; sun: Vector3 }) {
  const radii = useMemo(() => targetRadii(target.physical), [target.physical])
  const comet = target.kind === 'comet'
  const rock = useMemo(() => buildRock(target.key, radii, comet), [target.key, radii, comet])
  useEffect(() => () => rock.geometry.dispose(), [rock])
  const albedo = Number.parseFloat(target.physical.albedo ?? '')
  useBakedLight(rock.geometry, target.tint ?? rockColor(Number.isFinite(albedo) ? albedo : 0.1, comet), target, sun)
  return (
    <mesh position={target.position} geometry={rock.geometry} frustumCulled={false}>
      <meshBasicMaterial vertexColors toneMapped={false} />
    </mesh>
  )
}

/** A real shape model, centered and scaled so its longest side is the body's real length. */
function ShapeModel({ target, sun, url, lengthKm }: { target: SmallBodyTargetState; sun: Vector3; url: string; lengthKm: number }) {
  const gltf = useLoader(GLTFLoader, url)
  const built = useMemo(() => {
    gltf.scene.updateMatrixWorld(true)
    let source: Mesh | null = null
    gltf.scene.traverse(object => { if (!source && object instanceof Mesh) source = object })
    const mesh = source as Mesh | null
    if (!mesh) return null
    const geometry = mesh.geometry.clone()
    geometry.applyMatrix4(mesh.matrixWorld)
    geometry.computeBoundingBox()
    const box = geometry.boundingBox!
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    const scale = lengthKm / Math.max(size.x, size.y, size.z) / EARTH_RADIUS_KM
    geometry.translate(-center.x, -center.y, -center.z)
    geometry.scale(scale, scale, scale)
    if (!geometry.getAttribute('normal')) geometry.computeVertexNormals()
    geometry.setAttribute('color', new Float32BufferAttribute(new Float32Array(geometry.getAttribute('position').count * 3), 3))
    const material = mesh.material as { map?: Texture | null }
    return { geometry, map: material.map ?? null }
  }, [gltf, lengthKm])
  useEffect(() => () => built?.geometry.dispose(), [built])
  const comet = target.kind === 'comet'
  const albedo = Number.parseFloat(target.physical.albedo ?? '')
  const tint: [number, number, number] = built?.map ? [1, 1, 1] : target.tint ?? rockColor(Number.isFinite(albedo) ? albedo : 0.1, comet)
  useBakedLight(built?.geometry ?? emptyGeometry, tint, target, sun)
  if (!built) return null
  return (
    <mesh position={target.position} geometry={built.geometry} frustumCulled={false}>
      <meshBasicMaterial vertexColors map={built.map} toneMapped={false} />
    </mesh>
  )
}

const emptyGeometry = new BufferGeometry()
emptyGeometry.setAttribute('normal', new Float32BufferAttribute([], 3))
emptyGeometry.setAttribute('color', new Float32BufferAttribute([], 3))

/**
 * A model the user loaded on the page if there is one, or else the real model where a space agency published one, which
 * loads on demand. A plain stand-in shows until then, and for bodies with no model.
 */
function Rock({ target, sun }: { target: SmallBodyTargetState; sun: Vector3 }) {
  const uploaded = useUserModel(target.key)
  const model = smallBodyModels[target.key]
  const stand = <Stand target={target} sun={sun} />
  if (uploaded) {
    const length = Math.max(...targetRadii(target.physical)) * 2
    return <Suspense fallback={stand}><ShapeModel key={uploaded.url} target={target} sun={sun} url={uploaded.url} lengthKm={length} /></Suspense>
  }
  if (!model) return stand
  return <Suspense fallback={stand}><ShapeModel target={target} sun={sun} url={import.meta.env.BASE_URL + model.file} lengthKm={model.lengthKm} /></Suspense>
}

const AU = 149_597_870.7 / EARTH_RADIUS_KM

/** A tail in a unit box: x runs away from the Sun, y toward where the comet has been, z is across. Brightness falls off along it. */
function buildTail(count: number, dust: boolean) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = dust ? [1, 0.86, 0.62] : [0.45, 0.7, 1]
  let seed = dust ? 12345 : 6789
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
  const gauss = () => (random() + random() + random() - 1.5) / 0.75
  for (let i = 0; i < count; i++) {
    const s = Math.pow(random(), 1.35)
    const spread = dust ? 0.015 + 0.11 * s : 0.004 + 0.012 * s
    positions[i * 3] = s
    positions[i * 3 + 1] = (dust ? 0.4 * s * s : 0) + gauss() * spread
    positions[i * 3 + 2] = gauss() * spread
    const fade = Math.pow(1 - s, 1.3) * (dust ? 0.7 : 0.85)
    colors[i * 3] = color[0] * fade
    colors[i * 3 + 1] = color[1] * fade
    colors[i * 3 + 2] = color[2] * fade
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  return geometry
}

const tailGeometry = { ion: null as BufferGeometry | null, dust: null as BufferGeometry | null }
const tailMatrix = new Matrix4()

/**
 * A sketch of a comet's two tails, not a model of them. The blue gas tail points straight away from the Sun and the
 * pale dust tail bends back along the orbit. Their length grows as the comet nears the Sun and fades beyond 3 AU.
 */
function Tail({ target, sun }: { target: SmallBodyTargetState; sun: Vector3 }) {
  const away = useMemo(() => target.position.clone().sub(sun), [target.position, sun])
  const sunAu = away.length() / AU
  const activity = Math.min(1, Math.max(0, (3 - sunAu) / 2.4))
  const pose = useMemo(() => {
    const along = away.clone().normalize()
    const back = target.velocity ? target.velocity.clone().negate() : new Vector3(0, 1, 0)
    back.addScaledVector(along, -back.dot(along))
    if (back.lengthSq() < 1e-12) back.set(along.y, -along.x, 0)
    back.normalize()
    const across = new Vector3().crossVectors(along, back)
    const quaternion = new Quaternion().setFromRotationMatrix(tailMatrix.makeBasis(along, back, across))
    return { quaternion }
  }, [away, target.velocity])
  const ion = useMemo(() => tailGeometry.ion ??= buildTail(520, false), [])
  const dust = useMemo(() => tailGeometry.dust ??= buildTail(900, true), [])
  const material = useMemo(() => new PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }), [])
  useEffect(() => () => material.dispose(), [material])
  if (activity <= 0) return null
  const ionLength = Math.min(0.6, 0.3 / Math.pow(sunAu, 0.8)) * activity * AU
  const dustLength = ionLength * 0.6
  return <group position={target.position} quaternion={pose.quaternion}>
    <points geometry={ion} material={material} scale={ionLength} frustumCulled={false} />
    <points geometry={dust} material={material} scale={dustLength} frustumCulled={false} />
  </group>
}
/** Real ring is about 70 km wide at 2,290 km. Drawn wider so it stays visible, in the equator (short axis is Z). */
const haumeaRingInnerKm = 2100
const haumeaRingOuterKm = 2480

function HaumeaRing({ position }: { position: Vector3 }) {
  const scale = 1 / EARTH_RADIUS_KM
  return (
    <mesh position={position} frustumCulled={false}>
      <ringGeometry args={[haumeaRingInnerKm * scale, haumeaRingOuterKm * scale, 96]} />
      <meshBasicMaterial color="#d5e4f7" transparent opacity={0.62} side={DoubleSide} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

function Path({ points, color, opacity, sun }: { points: Vector3[]; color: string; opacity: number; sun: Vector3 }) {
  const line = useMemo(() => orbitLine(points, color, { opacity, fadeNear: 0.05 }), [points, color, opacity])
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])
  return <group position={sun}><primitive object={line} /></group>
}

export default function SmallBodyLayer({ sun, layer }: { sun: Vector3; layer: SmallBodyLayerState }) {
  const path = useMemo(() => layer.showPath ? craftPath(layer.data) : [], [layer.showPath, layer.data])
  const pathKeys = layer.pathKeys ?? layer.targets.map(target => target.key)
  const targetPaths = useMemo(() => layer.showPath && !layer.hideTargetPaths ? pathKeys.map(key => targetPath(layer.data, key)) : [], [layer.showPath, layer.hideTargetPaths, layer.data, pathKeys.join()])
  return <>
    {path.length > 1 && <Path points={path} color={layer.color} opacity={0.85} sun={sun} />}
    {targetPaths.map((points, index) => points.length > 1 && <Path key={pathKeys[index]} points={points} color="#cfd8ff" opacity={0.35} sun={sun} />)}
    <SceneMarker id={layer.mission} anchor={layer.craftMarker} position={layer.craft} fadeWorldSize={smallBodyCraftSize * 70} offset keepVisible />
    {layer.targets.map((target, index) => <group key={target.key}>
      <Rock target={target} sun={sun} />
      {target.key === 'haumea' && <HaumeaRing position={target.position} />}
      {target.kind === 'comet' && <Tail target={target} sun={sun} />}
      {layer.targetMarkers[index] && <SceneMarker id={target.key} anchor={layer.targetMarkers[index]} position={target.position} fadeWorldSize={Math.max(...targetRadii(target.physical)) * 2 / EARTH_RADIUS_KM} offset />}
    </group>)}
  </>
}
