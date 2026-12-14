import { Canvas } from '@react-three/fiber'
import { DoubleSide, MathUtils } from 'three'
import LaunchReplayDialog from './LaunchReplayDialog'
import StarmanVehicle from './StarmanVehicle'
import { roadsterMissionSource } from './roadsterTrajectory'

const pressKit = 'https://nbbd.com/events/spacex/180206-falcon-heavy-presskit.pdf#page=2'
const clips = {
  launch: { title: 'Falcon Heavy and Starman highlights', id: 'A0FZIwabctw' },
  starman: { title: 'Original Starman camera footage', id: 'aBr2kKAHN6M' },
} as const

const phases = [
  { at: 0, time: '20:45 UTC · February 6, 2018', title: 'Liftoff', text: 'Falcon Heavy lifted off from Kennedy Space Center’s Launch Complex 39A. All three first-stage cores carried nine Merlin engines each.' },
  { at: 6, time: 'About T+2 min 33 s', title: 'Side boosters separate', text: 'The side boosters peeled away from the center core. Both returned to Cape Canaveral and landed side by side.' },
  { at: 11, time: 'About T+3 min 7 s', title: 'Upper stage takes over', text: 'The center core separated and the upper stage ignited. The center core missed its offshore landing.' },
  { at: 16, time: 'About T+3 min 49 s', title: 'Fairing opens', text: 'The two halves of the payload fairing separated to expose the Roadster. Starman and the car stayed attached to the upper stage.' },
  { at: 23, time: 'First cutoff about T+8 min 31 s', title: 'Parking orbit', text: 'The upper stage entered Earth orbit. Onboard cameras showed Starman at the wheel while the stage coasted before the final burn.' },
  { at: 30, time: 'Hours after liftoff · February 7 UTC', title: 'Departure burn', text: 'The upper stage fired a third time, giving the attached Roadster enough speed to leave Earth orbit.' },
  { at: 36, time: 'February 7, 2018', title: 'Orbit around the Sun', text: 'The upper stage and Roadster entered a solar orbit that reaches beyond Mars’s average distance from the Sun.' },
] as const
const duration = 40
const ramp = (value: number, from: number, to: number) => MathUtils.smoothstep(value, from, to)

function Exhaust({ y, width }: { y: number; width: number }) {
  return <group position={[0, y, 0]}>
    <mesh position={[0, -8, 0]} rotation={[0, 0, Math.PI]}>
      <coneGeometry args={[width, 18, 24, 1, true]} />
      <meshBasicMaterial color="#ff732e" transparent opacity={0.56} depthWrite={false} side={DoubleSide} />
    </mesh>
    <mesh position={[0, -3.2, 0]} rotation={[0, 0, Math.PI]}>
      <coneGeometry args={[width * 0.67, 8, 18]} /><meshBasicMaterial color="#fff0c4" />
    </mesh>
  </group>
}

function Booster({ side, separation, firing }: { side: number; separation: number; firing: boolean }) {
  return <group position={[side * (3.8 + 18 * separation), -8 - 35 * separation, 0]} rotation={[0, 0, -side * separation * 0.69]}>
    <mesh><cylinderGeometry args={[1.84, 1.84, 51, 36]} /><meshStandardMaterial color="#e6e8eb" roughness={0.52} /></mesh>
    <mesh position={[0, 28, 0]}><coneGeometry args={[1.84, 5, 36]} /><meshStandardMaterial color="#e6e8eb" /></mesh>
    <mesh position={[0, -23.7, 0]}><cylinderGeometry args={[1.85, 1.85, 4.2, 36]} /><meshStandardMaterial color="#262c36" /></mesh>
    {firing && <Exhaust y={-25.5} width={1.6} />}
  </group>
}

function FairingHalf({ side, spread }: { side: number; spread: number }) {
  const angle = side < 0 ? Math.PI : 0
  return <group position={[side * 12 * spread, 42 - 14 * spread, 0]} rotation={[0, 0, -side * spread * 0.9]}>
    <mesh>
      <cylinderGeometry args={[2.6, 2.6, 7, 32, 1, true, angle, Math.PI]} />
      <meshStandardMaterial color="#edf1f4" side={DoubleSide} />
    </mesh>
    <mesh position={[0, 5.4, 0]}>
      <coneGeometry args={[2.6, 3.8, 32, 1, true, angle, Math.PI]} />
      <meshStandardMaterial color="#edf1f4" side={DoubleSide} />
    </mesh>
  </group>
}

function FlightReconstruction({ position }: { position: number }) {
  const boosters = ramp(position, 6, 11)
  const core = ramp(position, 11, 16)
  const shell = ramp(position, 16, 21)
  const close = ramp(position, 11, 20)
  const orbit = ramp(position, 10, 23)
  const departing = ramp(position, 32, 40)
  return <>
    <color attach="background" args={[position < 10 ? '#122c52' : '#050b18']} />
    <ambientLight intensity={0.65} />
    <directionalLight position={[40, 75, 60]} intensity={2.8} />
    <directionalLight position={[-35, 25, -20]} color="#729edb" intensity={1.25} />
    {position < 35 && <mesh position={[-74 - 64 * orbit, -124 - 45 * departing, -133 - 40 * orbit]}>
      <sphereGeometry args={[102, 48, 32]} /><meshStandardMaterial color="#183a6b" emissive="#102a59" emissiveIntensity={0.45} roughness={1} />
    </mesh>}
    {position < 6 && <mesh position={[0, -40 - position * 7, 0]}>
      <cylinderGeometry args={[16, 19, 3, 32]} /><meshStandardMaterial color="#667079" />
    </mesh>}
    <group position={[-6 * departing, 1 + 16 * departing, 0]}
      rotation={[0.09, 0.22 + position * 0.035, -0.55 * orbit - 0.27 * departing]} scale={1 + 1.6 * close}>
      <group position={[0, -34 * close, 0]}>
      {position < 13 && [-1, 1].map(side => <Booster key={side} side={side} separation={boosters} firing={position < 6} />)}
      {position < 16 && <group position={[0, -46 * core, 0]}>
        <mesh position={[0, -7, 0]}><cylinderGeometry args={[1.84, 1.84, 54, 40]} /><meshStandardMaterial color="#e6e8eb" /></mesh>
        <mesh position={[0, 17, 0]}><cylinderGeometry args={[1.85, 1.85, 6, 36]} /><meshStandardMaterial color="#292d37" /></mesh>
        {position < 11 && <Exhaust y={-34} width={1.85} />}
      </group>}
      <mesh position={[0, 28, 0]}><cylinderGeometry args={[1.84, 1.84, 15, 40]} /><meshStandardMaterial color="#e8edf3" metalness={0.25} /></mesh>
      <mesh position={[0, 19.7, 0]}><cylinderGeometry args={[0.6, 1.15, 2.2, 32]} /><meshStandardMaterial color="#333c46" metalness={0.5} /></mesh>
      <mesh position={[0, 37, 0]}><cylinderGeometry args={[1.1, 1.84, 3, 32]} /><meshStandardMaterial color="#b3bdca" metalness={0.45} /></mesh>
      <group position={[0, 38.5, 0]}><StarmanVehicle /></group>
      {position < 22 && [-1, 1].map(side => <FairingHalf key={side} side={side} spread={shell} />)}
      {((position >= 11 && position < 23) || (position >= 30 && position < 36)) && <Exhaust y={18.6} width={1.6} />}
      </group>
    </group>
  </>
}

export default function RoadsterLaunchReplay({ onOrbit, orbitAvailable }: { onOrbit: () => void; orbitAvailable: boolean }) {
  return <LaunchReplayDialog title="Falcon Heavy demonstration flight" buttonLabel="Replay Falcon Heavy launch"
    phases={phases} duration={duration} clips={clips}
    orbit={{ label: 'View solar orbit', onView: onOrbit, available: orbitAvailable }}
    links={[{ label: 'NASA flight history', href: roadsterMissionSource }, { label: 'SpaceX flight timeline', href: pressKit }]}
    renderScene={position => <Canvas camera={{ position: [85, 45, 137], fov: 36 }} dpr={[1, 1.35]}
      fallback={<p>3D is unavailable. The flight timeline and original footage are below.</p>}>
      <FlightReconstruction position={position} />
    </Canvas>} />
}
