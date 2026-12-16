import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Component, Suspense, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Box3, MathUtils, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import LaunchReplayDialog from '../../scene/bodies/LaunchReplayDialog'
import type { LaunchPhase } from '../../scene/bodies/LaunchReplayDialog'
import { launchStamp, shuttleEngineering, shuttleVideos } from './shuttleCatalog'
import type { ShuttleFlight } from './shuttleCatalog'

const base = import.meta.env.BASE_URL
const draco = new DRACOLoader().setDecoderPath(base + 'telescopes/draco/').setWorkerLimit(1)
const stackSource = 'https://science.nasa.gov/3d-resources/space-shuttle-b/'
const orbiterSource = 'https://science.nasa.gov/3d-resources/space-shuttle-d/'
const previewSource = 'https://science.nasa.gov/3d-resources/space-shuttle-c/'

class ShuttleCanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? <p className="shuttle-visual-status">3D is unavailable. The mission information and replay timeline are still available.</p> : this.props.children
  }
}

function ShuttleModel({ file, length }: { file: string; length: number }) {
  const { scene } = useLoader(GLTFLoader, base + 'shuttle/' + file, loader => loader.setDRACOLoader(draco))
  const model = useMemo(() => {
    const copy = scene.clone(true)
    const box = new Box3().setFromObject(copy)
    const scale = length / Math.max(...box.getSize(new Vector3()).toArray())
    copy.scale.setScalar(scale)
    copy.position.copy(box.getCenter(new Vector3())).multiplyScalar(-scale)
    return copy
  }, [scene, length])
  return <primitive object={model} />
}

function InspectControls() {
  const { camera, gl } = useThree()
  const controls = useMemo(() => new OrbitControls(camera), [camera])
  useEffect(() => {
    controls.enablePan = false
    controls.minDistance = 8
    controls.maxDistance = 46
    controls.connect(gl.domElement)
    controls.update()
    return () => controls.dispose()
  }, [controls, gl])
  useFrame(() => controls.update())
  return null
}

export function ShuttleModelViewer({ orbiter }: { orbiter: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDialogElement>(null)
  const title = useId()
  const preview = window.matchMedia('(pointer: coarse)').matches
  return <>
    <button type="button" className="quiet" aria-haspopup="dialog" onClick={() => {
      setOpen(true)
      ref.current?.showModal()
    }}>Inspect orbiter model</button>
    <dialog ref={ref} className="roadster-launch-dialog shuttle-model-dialog" aria-labelledby={title}
      onClose={() => setOpen(false)} onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      {open && <>
        <header>
          <h2 id={title}>{orbiter === 'All' ? 'Space Shuttle' : orbiter} · Orbiter model</h2>
          <button type="button" className="quiet" onClick={() => ref.current?.close()}>Close</button>
        </header>
        <div className="roadster-launch-screen">
          <ShuttleCanvasBoundary>
            <Canvas camera={{ position: [16, 14, 20], fov: 36 }} dpr={[1, 1.3]}>
              <color attach="background" args={['#080d1a']} />
              <ambientLight intensity={0.95} />
              <directionalLight position={[12, 22, 14]} intensity={2.4} />
              <Suspense fallback={null}>
                <ShuttleModel file={preview ? 'orbiter-preview.glb' : 'orbiter.glb'} length={12} />
              </Suspense>
              <InspectControls />
            </Canvas>
          </ShuttleCanvasBoundary>
        </div>
        <p>NASA’s representative orbiter model. Drag to rotate and use scroll or pinch to zoom.</p>
        <a href={preview ? previewSource : orbiterSource}>Orbiter model source · NASA</a>
      </>}
    </dialog>
  </>
}

function EarthBackdrop({ progress }: { progress: number }) {
  const texture = useLoader(TextureLoader, base + 'earth.jpg')
  texture.colorSpace = SRGBColorSpace
  return <mesh position={[-7, -79 - 24 * progress, -29]} rotation={[0.1, 0.9, 0.1]}>
    <sphereGeometry args={[70, 40, 24]} />
    <meshStandardMaterial map={texture} />
  </mesh>
}

function ShuttleAscent({ seconds }: { seconds: number }) {
  const progress = MathUtils.smoothstep(seconds, 0, 535)
  const boosters = seconds < 125
  const tank = seconds < 525
  const engines = seconds < 510
  return <Canvas camera={{ position: [16, 10, 28], fov: 41 }} dpr={[1, 1.3]}>
    <color attach="background" args={[seconds < 45 ? '#213b59' : '#060c19']} />
    <ambientLight intensity={0.9} />
    <directionalLight position={[15, 16, 25]} intensity={2.3} />
    <Suspense fallback={null}><EarthBackdrop progress={progress} /></Suspense>
    {seconds < 15 && <mesh position={[0, -10.2 - seconds * 0.5, 0]}>
      <boxGeometry args={[19, 1, 15]} /><meshStandardMaterial color="#626d78" />
    </mesh>}
    <group position={[0, 0.6 + 1.8 * progress, 0]} rotation={[0.08, -0.17 - progress * 0.6, -1.22 * progress]}>
      <Suspense fallback={null}>
        {boosters ? <ShuttleModel file="launch-stack.glb" length={15} /> : <>
          <group position={[0, 0, tank ? 1.65 : 0]} rotation={[0, 0, Math.PI / 2]}>
            <ShuttleModel file="orbiter-preview.glb" length={10} />
          </group>
          {tank && <group position={[0, 0, -1.65]}>
            <mesh><cylinderGeometry args={[1.42, 1.42, 10.8, 24]} /><meshStandardMaterial color="#bd6d3e" /></mesh>
            <mesh position={[0, 6.25, 0]}><coneGeometry args={[1.42, 1.7, 24]} /><meshStandardMaterial color="#bd6d3e" /></mesh>
          </group>}
        </>}
      </Suspense>
      {engines && (boosters ? [-2.1, 0, 2.1] : [0]).map(x => (
        <mesh key={x} position={[x, boosters ? -8.9 : -6.4, boosters ? 0 : 1]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[boosters ? 0.7 : 0.45, 3.8, 14]} />
          <meshBasicMaterial color="#ffbb70" transparent opacity={0.72} depthWrite={false} />
        </mesh>
      ))}
    </group>
  </Canvas>
}

export function ShuttleLaunchReplay({ flight }: { flight: ShuttleFlight }) {
  const challenger = flight.id === 'STS-51-L'
  const duration = challenger ? 12 : 30
  const end = challenger ? 73 : 550
  const phases: LaunchPhase[] = [{
    at: 0, time: launchStamp(flight.launch), title: 'Liftoff',
    text: `${flight.orbiter} lifted off from ${flight.pad} at NASA’s Kennedy Space Center. The replay is a time-compressed illustration of ascent.`,
  }, {
    at: duration * (challenger ? 30 : 55) / end, time: challenger ? 'About T+30 s' : 'About T+55 s',
    title: 'Powered ascent', text: 'The Shuttle climbs and pitches downrange under power from its two solid rocket boosters and three main engines.',
  }]
  if (challenger) phases.push({
    at: duration, time: 'T+73 s', title: 'Flight ended',
    text: 'The replay ends here. Challenger and all seven crew members were lost during ascent.',
  })
  else phases.push(
    { at: duration * 125 / end, time: 'About T+2 min', title: 'Booster separation', text: 'The spent solid rocket boosters separate. The orbiter’s main engines continue to burn fuel from the external tank.' },
    { at: duration * 510 / end, time: 'About T+8 min 30 s', title: 'Main engine cutoff', text: 'The main engines shut down. The precise sequence and timing varied by mission.' },
    { at: duration * 525 / end, time: 'Shortly after cutoff', title: 'External tank separation', text: 'The orbiter separates from the external tank. This replay ends before mission-specific orbital maneuvers.' },
  )
  const links = [{ label: 'NASA mission record', href: flight.source },
    { label: 'NASA ascent reference', href: shuttleEngineering }, { label: 'NASA launch stack model', href: stackSource }]
  const video = shuttleVideos[flight.id]
  if (video) links.push({ label: 'Archival video · NASA', href: video })
  return <LaunchReplayDialog title={flight.id + ' · ' + flight.orbiter} buttonLabel="Replay launch"
    phases={phases} duration={duration}
    clips={flight.id === 'STS-1' ? { launch: { title: 'Watch archived STS-1 footage', id: '9zu6gReRV98' } } : undefined}
    links={links}
    renderScene={position => <ShuttleCanvasBoundary><ShuttleAscent seconds={position * end / duration} /></ShuttleCanvasBoundary>} />
}
