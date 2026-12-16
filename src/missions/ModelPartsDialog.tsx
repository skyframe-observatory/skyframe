import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Component, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { Box3, Raycaster, Vector3 } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { craftModels } from './craftModels'
import { modelGuides } from './modelParts'
import type { ModelPart, ModelPartsId, ModelPoint } from './modelParts'

const base = import.meta.env.BASE_URL
const draco = new DRACOLoader().setDecoderPath(base + 'telescopes/draco/').setWorkerLimit(1)
const issPreviewCamera: ModelPoint = [3.65, 1.4, 1.3]
const alternateAngles = [
  new Vector3(1, 0, 0), new Vector3(-1, 0, 0),
  new Vector3(0, 1, 0.01).normalize(), new Vector3(0, -1, 0.01).normalize(),
  new Vector3(0, 0, 1), new Vector3(0, 0, -1),
]

class ModelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <p className="model-parts-status" role="status">3D model unavailable. Use the parts list below.</p>
      : this.props.children
  }
}

function ModelLoading({ status }: { status: RefObject<HTMLParagraphElement | null> }) {
  useEffect(() => {
    const message = status.current
    if (message) message.hidden = false
    return () => { if (message) message.hidden = true }
  }, [status])
  return null
}

function ModelDisplay({ file, preview, points, markers, requestedPart }: {
  file: string
  preview: boolean
  points: (ModelPoint | undefined)[]
  markers: RefObject<(HTMLButtonElement | null)[]>
  requestedPart: { index: number } | null
}) {
  const { scene } = useLoader(GLTFLoader, base + file, loader => {
    loader.setDRACOLoader(draco)
    loader.setMeshoptDecoder(MeshoptDecoder)
  })
  const model = useMemo(() => {
    const copy = scene.clone(true)
    if (preview) {
      const detachedGeometry = copy.children.flatMap(node => [node, ...node.children])
        .filter(node => /^(bendedtru|pCylinder)/.test(node.name))
      detachedGeometry.forEach(node => node.removeFromParent())
    }
    const bounds = new Box3().setFromObject(copy)
    const scale = 2 / Math.max(...bounds.getSize(new Vector3()).toArray())
    copy.scale.multiplyScalar(scale)
    copy.position.addScaledVector(bounds.getCenter(new Vector3()), -scale)
    return copy
  }, [scene, preview])
  const { camera, gl, invalidate } = useThree()
  const orbit = useRef<OrbitControls | null>(null)
  const detailedStation = file === 'telescopes/iss.glb'
  const occluded = useRef<boolean[]>([])
  const lastVisibilityCheck = useRef(-Infinity)
  const visibilityUpdate = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (visibilityUpdate.current !== null) clearTimeout(visibilityUpdate.current)
  }, [])

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement)
    orbit.current = controls
    controls.enablePan = false
    controls.minDistance = 1.7
    controls.maxDistance = 7
    controls.addEventListener('change', () => invalidate())
    controls.update()
    invalidate()
    return () => {
      orbit.current = null
      controls.dispose()
    }
  }, [camera, gl, invalidate])

  const anchors = useMemo(() => points.map(point => point && new Vector3(...point)), [points])
  const ray = useMemo(() => new Raycaster(), [])
  const screen = useMemo(() => new Vector3(), [])
  const direction = useMemo(() => new Vector3(), [])
  const isOccluded = useCallback((anchor: Vector3, eye: Vector3) => {
    const distance = direction.subVectors(anchor, eye).length()
    ray.set(eye, direction.normalize())
    // Allow some depth for markers on a casing above internal hardware.
    ray.far = Math.max(0, distance - 0.16)
    return ray.intersectObject(model, true).length > 0
  }, [direction, ray, model])

  useEffect(() => {
    if (!requestedPart) return
    const anchor = anchors[requestedPart.index]
    const marker = markers.current[requestedPart.index]
    if (!anchor || !marker?.hidden) return
    model.updateMatrixWorld(true)
    const distance = Math.max(3.6, camera.position.length())
    const outward = anchor.clone().normalize()
    const candidate = new Vector3()
    for (const angle of [outward, ...alternateAngles]) {
      if (angle.lengthSq() === 0) continue
      candidate.copy(angle).multiplyScalar(distance)
      if (isOccluded(anchor, candidate)) continue
      camera.position.copy(candidate)
      orbit.current?.update()
      lastVisibilityCheck.current = -Infinity
      invalidate()
      break
    }
  }, [requestedPart, anchors, markers, model, camera, invalidate, isOccluded])

  useFrame(() => {
    model.updateMatrixWorld()
    camera.updateMatrixWorld()
    const now = performance.now()
    const checkVisibility = !detailedStation || now - lastVisibilityCheck.current >= 125
    if (checkVisibility) {
      lastVisibilityCheck.current = now
      if (visibilityUpdate.current !== null) {
        clearTimeout(visibilityUpdate.current)
        visibilityUpdate.current = null
      }
    } else if (visibilityUpdate.current === null) {
      // Recheck once after a quick drag ends, even if there are no more input frames.
      visibilityUpdate.current = setTimeout(() => {
        visibilityUpdate.current = null
        lastVisibilityCheck.current = -Infinity
        invalidate()
      }, 125)
    }
    anchors.forEach((anchor, index) => {
      const marker = markers.current[index]
      if (!marker || !anchor) return
      screen.copy(anchor).project(camera)
      const inside = Math.abs(screen.x) < 0.9 && Math.abs(screen.y) < 0.9 && Math.abs(screen.z) < 1
      if (checkVisibility && inside) occluded.current[index] = isOccluded(anchor, camera.position)
      const visible = inside && !occluded.current[index]
      marker.hidden = !visible
      if (visible) {
        marker.style.left = ((screen.x + 1) * 50) + '%'
        marker.style.top = ((1 - screen.y) * 50) + '%'
      }
    })
  })

  return <primitive object={model} />
}

export default function ModelPartsDialog({ id, name, compact, onClose }: {
  id: ModelPartsId
  name: string
  compact: boolean
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const loading = useRef<HTMLParagraphElement>(null)
  const markers = useRef<(HTMLButtonElement | null)[]>([])
  const title = useId()
  const detailsId = useId()
  const [selected, select] = useState(0)
  const [highlighted, highlight] = useState<number | null>(null)
  const [requestedPart, setRequestedPart] = useState<{ index: number } | null>(null)
  const [detailed, setDetailed] = useState(false)
  const preview = id === 'iss' && (compact || !detailed)
  const guide = modelGuides[id]
  const active = highlighted ?? selected
  const part = guide.parts[active]
  const points = useMemo(() => guide.parts.map(item => preview ? item.previewPosition : item.position), [guide, preview])
  const file = id === 'voyager-1' || id === 'voyager-2' ? craftModels.voyager.file
    : id === 'roman' ? 'roman.glb' : 'telescopes/' + (preview ? 'iss-preview' : id) + '.glb'
  const camera = preview ? issPreviewCamera : guide.camera

  useEffect(() => { dialog.current?.showModal() }, [])

  function activate(index: number) {
    highlight(null)
    select(index)
  }

  function selectionButton(item: ModelPart, index: number, marker = false) {
    return <button key={marker ? file + item.name : item.name} type="button"
      className={marker ? 'model-part-marker' : 'quiet model-part-option'}
      hidden={marker || undefined}
      ref={marker ? element => { markers.current[index] = element } : undefined}
      aria-label={marker ? item.name : undefined}
      aria-pressed={selected === index}
      aria-controls={detailsId}
      onPointerEnter={event => { if (event.pointerType === 'mouse') highlight(index) }}
      onPointerLeave={() => highlight(null)}
      onFocus={() => highlight(index)}
      onBlur={() => highlight(null)}
      onClick={() => {
        activate(index)
        if (!marker) setRequestedPart({ index })
      }}>
      {index + 1}{!marker && ' · ' + item.name}
    </button>
  }

  return <dialog className="model-parts-dialog roadster-launch-dialog" ref={dialog} aria-labelledby={title}
    onClose={onClose} onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
    <header>
      <h2 id={title}>{name} · Model parts</h2>
      <button type="button" className="quiet" autoFocus onClick={() => dialog.current?.close()}>Close</button>
    </header>
    <p className="muted">Drag to rotate. Hover over or tap a yellow marker to see what the part does.</p>
    {id === 'iss' && !compact && <button type="button" className="quiet model-parts-quality"
      onClick={() => { setRequestedPart(null); setDetailed(value => !value) }}>
      {preview ? 'Load detailed ISS model' : 'Use lightweight ISS model'}
    </button>}
    <div className="model-parts-viewport">
      <ModelBoundary key={file}>
        <Canvas camera={{ position: camera, fov: 37 }} frameloop="demand" dpr={[1, preview ? 1.25 : 1.15]}>
          <color attach="background" args={['#151e30']} />
          <hemisphereLight args={['#ffffff', '#a7a7a7', 2.5]} />
          <directionalLight position={[2, 4, 6]} intensity={3} />
          <Suspense fallback={<ModelLoading status={loading} />}>
            <ModelDisplay file={file} preview={preview} points={points} markers={markers} requestedPart={requestedPart} />
          </Suspense>
        </Canvas>
      </ModelBoundary>
      <p ref={loading} hidden className="model-parts-status" role="status">Loading 3D model…</p>
      {guide.parts.map((item, index) => points[index] && selectionButton(item, index, true))}
    </div>
    {preview && <p className="muted">The lightweight model marks major station structures. The parts list also covers the Cupola and docking area.</p>}
    <section id={detailsId} aria-label="Part details" aria-live="polite" className="model-part-details">
      <h3>{active + 1} · {part.name}</h3>
      <p>{part.detail}</p>
    </section>
    <div className="model-part-options" role="group" aria-label="Model parts">
      {guide.parts.map((item, index) => selectionButton(item, index))}
    </div>
    <p className="sources"><a href={guide.source}>Component reference</a></p>
  </dialog>
}
