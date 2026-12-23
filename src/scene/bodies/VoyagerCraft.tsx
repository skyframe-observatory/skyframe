import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { orbitLine } from '../orbitLine'
import { au } from './solarSystem'
import SceneMarker from '../SceneMarker'
import ModelPartMarkers from '../ModelPartMarkers'
import type { ModelPartLayer } from '../ModelPartMarkers'
import CraftFillLights from '../../missions/CraftFillLights'
import { prepareCraftScene } from '../../missions/prepareCraftScene'
import {
  voyagerAttitude, voyagerCraft, voyagerIds, voyagerOffset, voyagerPath, voyagerPhotos, voyagerSceneLength,
} from './voyagerTrajectory'
import type { VoyagerId } from './voyagerTrajectory'

function VoyagerModel({ modelParts }: { modelParts?: ModelPartLayer }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + 'jupiter/probes/voyager.glb')
  const model = useMemo(
    () => prepareCraftScene(scene, voyagerSceneLength, { hidePlaceholderCubes: true }),
    [scene],
  )
  return <>
    <primitive object={model} />
    {modelParts && <ModelPartMarkers layer={modelParts} scale={voyagerSceneLength / 2} />}
  </>
}

function VoyagerBody({ position, modelParts, lit }: { position: Vector3; modelParts?: ModelPartLayer; lit: boolean }) {
  const attitude = useMemo(() => voyagerAttitude(position), [position])
  return <>
    <group position={position} quaternion={attitude}>
      {lit && <CraftFillLights size={voyagerSceneLength} color={voyagerCraft['voyager-1'].color} />}
      <Suspense fallback={null}><VoyagerModel modelParts={modelParts} /></Suspense>
    </group>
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
        {position && model && <VoyagerBody position={position} lit={showModel === id} modelParts={modelParts?.id === id ? modelParts : undefined} />}
        <SceneMarker id={id} anchor={markers[id]} position={position} fadeWorldSize={voyagerSceneLength} offset keepVisible={model} />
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
