import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, LineBasicMaterial, LineLoop,
  MathUtils, PerspectiveCamera, Quaternion, SRGBColorSpace, Spherical, TextureLoader, Vector3,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { RefObject } from 'react'
import RomanOrbit, { romanOverview } from './RomanOrbit'
import type { Observation, Visit } from './observation'
import { frameBodies, geocentricScenePosition, imagePlane, skyDirection } from './skyGeometry'
import SceneMarker from './SceneMarker'
import RomanModel, { romanCloseDistance, romanMinDistance } from './RomanModel'
import SolarBodies from './SolarBodies'
import PlanetBodies from './PlanetBodies'
import type { PlanetMarkers } from './PlanetBodies'
import { isPlanetId, planetExtent } from './planets'
import type { PlanetId } from './planets'
import NaturalOrbits from './NaturalOrbits'
import { au, moonRadius, solarSystemAt, sunRadius } from './solarSystem'
import type { SolarSystemState } from './solarSystem'

export type ViewAction = 'left' | 'right' | 'up' | 'down' | 'zoom-in' | 'zoom-out' | 'reset' | 'wide' | 'moon' | 'solar' | 'inspect-roman' | 'inspect-moon' | 'inspect-sun' | 'system' | `planet-${PlanetId}`
type Props = {
  observation: Observation | null
  originVisit: Visit | null
  earthPhotoPosition: number[] | null
  selectedVisit: Visit | null
  currentRoman: number[] | null
  trackRoman: boolean
  showRomanPath: boolean
  showNaturalPaths: boolean
  romanMarker: RefObject<HTMLDivElement | null>
  bodyMarkers: { earth: RefObject<HTMLDivElement | null>; moon: RefObject<HTMLDivElement | null>; sun: RefObject<HTMLDivElement | null> }
  planetMarkers: PlanetMarkers
  date: Date
  slewing: boolean
  command: { action: ViewAction } | null
  onArrive: () => void
  onFrame: () => void
}
type CameraProps = Pick<Props, 'slewing' | 'command' | 'onArrive'> & { origin: Vector3 | null; aim: Vector3 | null; bodies: SolarSystemState; roman: Vector3 | null; initialFov: number }

const earthCenter = new Vector3()

function earthHome(sun: Vector3) {
  return sun.clone().normalize().applyAxisAngle(new Vector3(0, 1, 0), -0.48).multiplyScalar(3.75)
}
const radius = 0.02
const skyFov = 3.8
const maxEarthDistance = 85000
const maxSystemDistance = 9_500_000

function systemOverview(sun: Vector3, aspect: number, fov: number) {
  const half = MathUtils.degToRad(fov / 2)
  const limit = Math.min(half, Math.atan(Math.tan(half) * aspect))
  return sun.clone().addScaledVector(skyDirection(270, 66.56), 1.13 * 50 * au / Math.sin(limit))
}
const earthDragSpeed = 0.24
const duration = 1.95

function CameraRig({ origin, aim, bodies, roman, initialFov, slewing, command, onArrive }: CameraProps) {
  const { camera, gl } = useThree()
  const view = camera as PerspectiveCamera
  const controls = useMemo(() => new OrbitControls(view), [view])
  const elapsed = useRef(0)
  const fromPosition = useRef(new Vector3())
  const fromRotation = useRef(new Quaternion())
  const toRotation = useRef(new Quaternion())
  const arrived = useRef(false)
  const offset = useMemo(() => new Spherical(), [])
  const position = useMemo(() => new Vector3(), [])
  const zoomGoal = useRef(skyFov)
  const system = useRef(bodies)
  const romanPosition = useRef(roman)
  const trackedBody = useRef<'roman' | 'moon' | 'sun' | PlanetId | null>(null)
  const trackingOffset = useMemo(() => new Vector3(), [])
  useLayoutEffect(() => { system.current = bodies; romanPosition.current = roman }, [bodies, roman])
  const destination = useMemo(() => origin && aim ? origin.clone().addScaledVector(aim, -radius) : null, [origin, aim])
  const replay = origin !== null

  useEffect(() => {
    const canvas = gl.domElement
    controls.enablePan = false
    controls.enableDamping = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    controls.dampingFactor = 0.17
    controls.zoomSpeed = 1.6
    controls.connect(canvas)
    const zoomSky = (event: WheelEvent) => {
      if (controls.enableZoom || !controls.enabled) return
      event.preventDefault()
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1)
      const factor = Math.exp(MathUtils.clamp(pixels, -135, 135) * 0.00075)
      zoomGoal.current = MathUtils.clamp(zoomGoal.current * factor, 0.45, 38)
    }
    canvas.addEventListener('wheel', zoomSky, { passive: false })
    return () => {
      canvas.removeEventListener('wheel', zoomSky)
      controls.dispose()
    }
  }, [controls, gl, view])

  const clearInertia = useMemo(() => () => {
    const damped = controls.enableDamping
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = damped
  }, [controls])

  useLayoutEffect(() => {
    clearInertia()
    trackedBody.current = null
    controls.enableZoom = !replay
    controls.minDistance = replay ? radius : 1.2
    controls.maxDistance = replay ? radius : maxEarthDistance
    view.near = 0.002
    controls.enabled = !slewing
    controls.target.copy(origin ?? new Vector3())
    if (slewing && destination) {
      fromPosition.current.copy(view.position)
      fromRotation.current.copy(view.quaternion)
      view.position.copy(destination)
      view.lookAt(controls.target)
      toRotation.current.copy(view.quaternion)
      view.position.copy(fromPosition.current)
      view.quaternion.copy(fromRotation.current)
      elapsed.current = 0
      arrived.current = false
    } else {
      view.position.copy(destination ?? earthHome(system.current.sun))
      controls.update()
    }
    view.fov = replay && !slewing ? initialFov : 39
    zoomGoal.current = view.fov
    controls.rotateSpeed = replay ? view.fov / 420 : earthDragSpeed
    view.updateProjectionMatrix()
  }, [view, controls, origin, destination, replay, slewing, clearInertia, initialFov])

  useEffect(() => {
    if (!command || slewing) return
    const { action } = command
    const candidate = action.startsWith('planet-') ? action.slice(7) : ''
    const planet = isPlanetId(candidate) ? candidate : null
    position.copy(view.position).sub(controls.target)
    if (!replay && (action === 'wide' || action === 'moon' || action === 'solar' || action === 'system' || planet || action.startsWith('inspect-'))) {
      const current = romanPosition.current
      if (action === 'inspect-roman' && !current) return
      clearInertia()
      trackedBody.current = planet ?? (action === 'inspect-moon' ? 'moon' : action === 'inspect-sun' ? 'sun' :
        current && (action === 'wide' || action === 'inspect-roman') ? 'roman' : null)
      controls.maxDistance = action === 'system' ? maxSystemDistance : maxEarthDistance
      controls.minDistance = planet ? planetExtent(planet) * 1.08 : trackedBody.current === 'roman' ? romanMinDistance :
        trackedBody.current === 'moon' ? moonRadius * 1.08 : trackedBody.current === 'sun' ? sunRadius * 1.08 : 1.2
      if (action === 'system') {
        controls.target.copy(system.current.sun)
        view.position.copy(systemOverview(system.current.sun, view.aspect, 39))
      } else if (planet) {
        const target = system.current.planets[planet].position
        const direction = system.current.sun.clone().sub(target).normalize().applyAxisAngle(new Vector3(0, 1, 0), 0.5)
        direction.y += 0.15
        controls.target.copy(target)
        view.position.copy(target).add(direction.setLength(planetExtent(planet) * 4.15))
      } else if (action === 'inspect-moon' || action === 'inspect-sun') {
        const isMoon = action === 'inspect-moon'
        const target = isMoon ? system.current.moon : system.current.sun
        const direction = isMoon ? system.current.sun.clone().sub(target) : target.clone().negate()
        direction.normalize().applyAxisAngle(new Vector3(0, 1, 0), 0.45)
        controls.target.copy(target)
        view.position.copy(target).add(direction.setLength((isMoon ? moonRadius : sunRadius) * 4.5))
      } else if (action === 'inspect-roman' && current) {
        const sunward = system.current.sun.clone().sub(current).normalize()
        sunward.applyAxisAngle(new Vector3(0, 1, 0), 0.65)
        sunward.y += 0.24
        controls.target.copy(current)
        view.position.copy(current).add(sunward.setLength(romanCloseDistance))
      } else {
        const overview = action === 'wide' ? romanOverview(view.aspect, 39, current) : frameBodies(
          [earthCenter, action === 'moon' ? system.current.moon : system.current.sun], view.aspect, 39, action === 'moon' ? 1 : sunRadius,
        )
        controls.target.copy(overview.target)
        view.position.copy(overview.camera)
      }
    } else if (action === 'reset') {
      clearInertia()
      if (!replay) {
        trackedBody.current = null
        controls.minDistance = 1.2
        controls.maxDistance = maxEarthDistance
        controls.target.set(0, 0, 0)
      }
      view.position.copy(destination ?? earthHome(system.current.sun))
      view.fov = replay ? initialFov : 39
      zoomGoal.current = view.fov
    } else if (action === 'zoom-in' || action === 'zoom-out') {
      if (replay) {
        const factor = action === 'zoom-in' ? 1 / 1.12 : 1.12
        zoomGoal.current = MathUtils.clamp(zoomGoal.current * factor, 0.45, 38)
      } else {
        const factor = action === 'zoom-in' ? 0.77 : 1.3
        view.position.copy(position.setLength(MathUtils.clamp(position.length() * factor, controls.minDistance, controls.maxDistance))).add(controls.target)
      }
    } else {
      offset.setFromVector3(position)
      const step = MathUtils.degToRad(view.fov / (replay ? 14 : 9))
      if (action === 'left' || action === 'right') offset.theta += action === 'left' ? step : -step
      if (action === 'up' || action === 'down') offset.phi += action === 'up' ? step : -step
      offset.makeSafe()
      view.position.setFromSpherical(offset).add(controls.target)
    }
    view.updateProjectionMatrix()
    controls.update()
  }, [command, controls, destination, offset, position, replay, slewing, view, clearInertia, initialFov])

  useFrame((_, dt) => {
    if (!slewing) {
      if (replay) {
        view.fov = controls.enableDamping ? MathUtils.damp(view.fov, zoomGoal.current, 18, dt) : zoomGoal.current
        controls.rotateSpeed = view.fov / 420
        view.updateProjectionMatrix()
      }
      const tracked = trackedBody.current
      const target = tracked === 'roman' ? romanPosition.current : tracked === 'moon' || tracked === 'sun'
        ? system.current[tracked] : tracked ? system.current.planets[tracked].position : null
      if (target) {
        trackingOffset.copy(target).sub(controls.target)
        view.position.add(trackingOffset)
        controls.target.copy(target)
      } else if (trackedBody.current) {
        trackedBody.current = null
        controls.minDistance = 1.2
        controls.target.copy(earthCenter)
        view.position.copy(earthHome(system.current.sun))
      }
      const distance = view.position.distanceTo(controls.target)
      controls.zoomSpeed = trackedBody.current === 'roman' ? (distance > 0.02 ? 5 : 1.75) : 1.6
      const near = trackedBody.current === 'roman' ? Math.min(0.002, distance * 0.1) : 0.002
      if (view.near !== near) {
        view.near = near
        view.updateProjectionMatrix()
      }
      controls.update(dt)
      return
    }
    if (arrived.current || !destination) return
    elapsed.current += Math.min(dt, 0.05)
    const progress = Math.min(elapsed.current / duration, 1)
    const ease = progress * progress * (3 - 2 * progress)
    view.position.copy(fromPosition.current).lerp(destination, ease)
    view.quaternion.copy(fromRotation.current).slerp(toRotation.current, ease)
    view.fov = MathUtils.lerp(39, initialFov, ease)
    view.updateProjectionMatrix()
    if (progress === 1) {
      arrived.current = true
      onArrive()
    }
  }, -1)

  return null
}

function Stars() {
  const geometry = useMemo(() => {
    let seed = 734623
    const random = () => {
      seed = (1664525 * seed + 1013904223) >>> 0
      return seed / 4294967296
    }
    const positions = [], colors = []
    for (let i = 0; i < 15_000; i++) {
      const y = random() * 2 - 1
      const angle = random() * Math.PI * 2
      const distance = 800 * Math.sqrt(1 - y * y)
      positions.push(distance * Math.cos(angle), y * 800, distance * Math.sin(angle))
      const light = 0.12 + 0.72 * random() ** 3
      colors.push(light * 0.85, light * 0.92, light)
    }
    return new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(positions, 3))
      .setAttribute('color', new Float32BufferAttribute(colors, 3))
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  const points = useRef<import('three').Points>(null)
  useFrame(({ camera }) => points.current?.position.copy(camera.position))
  return (
    <points ref={points} geometry={geometry} frustumCulled={false} renderOrder={-10}>
      <pointsMaterial size={1.4} sizeAttenuation={false} vertexColors toneMapped={false} depthTest={false} depthWrite={false} />
    </points>
  )
}

function ObservationImage({ observation, origin, geometry, selectedVisit, onFrame }: {
  observation: Observation; origin: Vector3; geometry: ReturnType<typeof imagePlane>; selectedVisit: Visit | null; onFrame: () => void
}) {
  const map = useLoader(TextureLoader, observation.image)
  map.colorSpace = SRGBColorSpace
  const outline = useMemo(() => new LineLoop(
    new BufferGeometry().setFromPoints(geometry.corners),
    new LineBasicMaterial({ color: '#ffffff', toneMapped: false }),
  ), [geometry])
  useEffect(() => () => {
    outline.geometry.dispose()
    outline.material.dispose()
  }, [outline])
  const center = selectedVisit ? skyDirection(selectedVisit.ra, selectedVisit.dec).multiplyScalar(28) : null
  return (
    <group position={origin}>
      <primitive object={outline} scale={0.9998} />
      <mesh geometry={geometry.plane} onClick={onFrame}>
        <meshBasicMaterial map={map} side={DoubleSide} toneMapped={false} />
      </mesh>
      {center && (
        <mesh position={center} quaternion={new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), center.clone().normalize().negate())} renderOrder={1}>
          <ringGeometry args={[0.018, 0.026, 32]} />
          <meshBasicMaterial color="#ecbcff" side={DoubleSide} depthTest={false} />
        </mesh>
      )}
    </group>
  )
}

export default function SpaceView({ observation, originVisit, earthPhotoPosition, selectedVisit, currentRoman, trackRoman, showRomanPath, showNaturalPaths, romanMarker, bodyMarkers, planetMarkers, date, slewing, command, onArrive, onFrame }: Props) {
  const [romanModelReady, setRomanModelReady] = useState(false)
  const bodies = useMemo(() => solarSystemAt(date), [date])
  const roman = useMemo(() => currentRoman ? geocentricScenePosition(currentRoman) : null, [currentRoman])
  const geometry = useMemo(() => observation ? imagePlane(observation.wcs, 30) : null, [observation])
  useEffect(() => () => geometry?.plane.dispose(), [geometry])
  const origin = useMemo(() => originVisit ? geocentricScenePosition(originVisit.position) : null, [originVisit])
  const epic = useMemo(() => earthPhotoPosition ? geocentricScenePosition(earthPhotoPosition) : null, [earthPhotoPosition])
  const aim = useMemo(() => epic ? epic.clone().normalize().negate() : selectedVisit ? skyDirection(selectedVisit.ra, selectedVisit.dec) : geometry?.aim ?? null, [epic, geometry, selectedVisit])
  // CameraRig is offset from its target by radius. Place the EPIC target just ahead of the published observer.
  const cameraOrigin = useMemo(() => epic && aim ? epic.clone().addScaledVector(aim, radius) : origin, [epic, aim, origin])
  return (
    <Canvas
      camera={{ position: [0, 0, 3.75], far: 12_000_000, fov: 39 }}
      gl={{ logarithmicDepthBuffer: true }}
      dpr={[1, 1.65]}
      onCreated={({ gl }) => gl.domElement.setAttribute('aria-hidden', 'true')}
      fallback={<p className="canvas-fallback">3D is unavailable. You can still explore the observation.</p>}
    >
      <color attach="background" args={['#070b15']} />
      <Stars />
      <SolarBodies system={bodies} />
      <PlanetBodies system={bodies} markers={planetMarkers} showMarkers={!cameraOrigin} />
      {showNaturalPaths && <NaturalOrbits date={date} sun={bodies.sun} />}
      <SceneMarker position={earthCenter} anchor={bodyMarkers.earth} minDistance={12} />
      <SceneMarker position={bodies.moon} anchor={bodyMarkers.moon} maxDistance={950} fadeWorldSize={moonRadius * 2} />
      <SceneMarker position={bodies.sun} anchor={bodyMarkers.sun} fadeWorldSize={sunRadius * 2} />
      {!observation && !epic && <RomanOrbit position={currentRoman} showPath={showRomanPath} marker={romanMarker} modelReady={romanModelReady} />}
      {trackRoman && roman && <Suspense fallback={null}><RomanModel position={roman} onReady={setRomanModelReady} /></Suspense>}
      {observation && origin && geometry && !slewing && (
        <Suspense fallback={null}>
          <ObservationImage observation={observation} origin={origin} geometry={geometry} selectedVisit={selectedVisit} onFrame={onFrame} />
        </Suspense>
      )}
      <CameraRig origin={cameraOrigin} aim={aim} bodies={bodies} roman={roman} initialFov={epic ? 0.92 : skyFov} slewing={slewing} command={command} onArrive={onArrive} />
    </Canvas>
  )
}
