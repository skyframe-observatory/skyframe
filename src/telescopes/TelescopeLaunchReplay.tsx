
import { Suspense, useMemo } from 'react'
import { Canvas, useLoader } from '@react-three/fiber'
import { Box3, DoubleSide, MathUtils, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import LaunchReplayDialog from '../scene/bodies/LaunchReplayDialog'
import { telescopeLaunchDuration, telescopeLaunches } from './telescopeLaunches'
import type { LaunchTelescope, TelescopeLaunchPhase } from './telescopeLaunches'

const modelFiles = { hubble: 'telescopes/hubble.glb', webb: 'telescopes/webb.glb', roman: 'roman.glb' }

function TelescopeModel({ telescope, size }: { telescope: LaunchTelescope; size: number }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + modelFiles[telescope])
  const model = useMemo(() => {
    const copy = scene.clone(true)
    const box = new Box3().setFromObject(copy)
    const extent = box.getSize(new Vector3())
    const scale = size / Math.max(extent.x, extent.y, extent.z)
    copy.position.copy(box.getCenter(new Vector3())).multiplyScalar(-scale)
    copy.scale.setScalar(scale)
    return copy
  }, [scene, size])
  return <primitive object={model} />
}

function Cylinder({ x = 0, y, z = 0, radius, height, color }: {
  x?: number; y: number; z?: number; radius: number; height: number; color: string
}) {
  return <mesh position={[x, y, z]}>
    <cylinderGeometry args={[radius, radius, height, 24]} />
    <meshStandardMaterial color={color} roughness={0.55} />
  </mesh>
}

function Nose({ y, radius, height, color }: { y: number; radius: number; height: number; color: string }) {
  return <mesh position={[0, y, 0]}>
    <coneGeometry args={[radius, height, 24]} /><meshStandardMaterial color={color} />
  </mesh>
}

function Exhaust({ y, radius }: { y: number; radius: number }) {
  return <mesh position={[0, y, 0]} rotation={[0, 0, Math.PI]}>
    <coneGeometry args={[radius, radius * 5, 24]} />
    <meshBasicMaterial color="#ff9b53" side={DoubleSide} transparent opacity={0.8} depthWrite={false} />
  </mesh>
}

function Booster({ side, departure, firing, wide }: { side: number; departure: number; firing: boolean; wide?: boolean }) {
  const radius = wide ? 2.5 : 1.8
  return <group position={[side * (5 + 20 * departure), -5 - 24 * departure, 0]} rotation={[0, 0, -side * departure * 0.48]}>
    <Cylinder y={0} radius={radius} height={44} color="#eef2f7" />
    <Nose y={24} radius={radius} height={5} color="#eef2f7" />
    <Cylinder y={-20} radius={radius + 0.08} height={3} color="#4b515c" />
    {firing && <Exhaust y={-26} radius={radius} />}
  </group>
}

function Shuttle({ bayOpen }: { bayOpen: boolean }) {
  return <group position={[0, 0, 0]}>
    <Cylinder y={0} z={-0.3} radius={2.8} height={27} color="#e1e7ef" />
    <Nose y={16} radius={2.8} height={5} color="#e1e7ef" />
    <mesh position={[0, -8.5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.5, 1, 0.13]}>
      <cylinderGeometry args={[8.8, 8.8, 1.9, 3]} /><meshStandardMaterial color="#d7dce6" />
    </mesh>
    <mesh position={[0, 11.5, 2.5]}><boxGeometry args={[3.8, 1.5, 0.35]} /><meshStandardMaterial color="#22314b" /></mesh>
    <mesh position={[0, -11, -3.1]}><boxGeometry args={[0.65, 8, 5]} /><meshStandardMaterial color="#e1e7ef" /></mesh>
    {bayOpen && <>
      <mesh position={[0, 0, 2.7]}><boxGeometry args={[4.8, 15, 0.35]} /><meshStandardMaterial color="#303746" /></mesh>
      {[-1, 1].map(side => <mesh key={side} position={[side * 2.8, 0, 4.1]} rotation={[0, side * 0.46, 0]}>
        <boxGeometry args={[0.25, 15, 3.3]} /><meshStandardMaterial color="#e8ecf3" />
      </mesh>)}
    </>}
  </group>
}

function FoldedWebb({ solarArray = false }: { solarArray?: boolean }) {
  return <group>
    <Cylinder y={-1.8} radius={2.6} height={1.45} color="#b9bdc6" />
    <mesh scale={[1.05, 0.9, 0.46]} rotation={[0, 0, Math.PI / 6]}>
      <cylinderGeometry args={[2.85, 2.85, 2.4, 6]} /><meshStandardMaterial color="#d9a94f" metalness={0.4} />
    </mesh>
    {solarArray && <mesh position={[5, -1.5, 0]}><boxGeometry args={[5, 0.18, 1.65]} /><meshStandardMaterial color="#2f4d82" /></mesh>}
  </group>
}

function RomanStowed() {
  return <group>
    <Cylinder y={0} radius={2.4} height={5.5} color="#e0e5ee" />
    <Cylinder y={-2.55} radius={2.7} height={0.7} color="#9d8757" />
    <mesh position={[0, 2.78, 0]}><cylinderGeometry args={[2.25, 2.25, 0.14, 24]} /><meshStandardMaterial color="#282f38" /></mesh>
  </group>
}

function Observatory({ telescope, stage, position }: { telescope: LaunchTelescope; stage: TelescopeLaunchPhase['stage']; position: number }) {
  if (telescope === 'webb' && stage !== 'deployed') return <FoldedWebb solarArray={position >= 30} />
  if (telescope === 'roman' && stage !== 'deployed') return <RomanStowed />
  return <Suspense fallback={<Cylinder y={0} radius={2.5} height={5.8} color="#e4e9f0" />}>
    <TelescopeModel telescope={telescope} size={telescope === 'hubble' ? 15 : 14} />
  </Suspense>
}

function FlightScene({ telescope, position }: { telescope: LaunchTelescope; position: number }) {
  const launch = telescopeLaunches[telescope]
  const phase = launch.phases.reduce((active, next) => next.at <= position ? next : active)
  const { stage } = phase
  const shuttle = telescope === 'hubble'
  const attached = stage !== 'release' && stage !== 'deployed'
  const firstStage = stage === 'stack' || stage === 'core' || (telescope === 'webb' && stage === 'open')
  const bayOpen = shuttle && (stage === 'open' || stage === 'release')
  const separation = MathUtils.smoothstep(position, launch.phases[1].at, launch.phases[1].at + 4)
  const climb = MathUtils.smoothstep(position, 2, 20)
  const spacecraftScale = attached ? 1 : 2.3
  return <>
    <color attach="background" args={[position < 5 ? '#152d50' : '#060b17']} />
    <ambientLight intensity={0.85} />
    <directionalLight position={[30, 55, 45]} intensity={2.25} />
    <directionalLight position={[-40, 20, -30]} intensity={1.2} color="#82aaff" />
    {stage !== 'deployed' && <mesh position={[-57, -117 - climb * 47, -132]}>
      <sphereGeometry args={[100, 48, 32]} /><meshStandardMaterial color="#244d79" roughness={1} />
    </mesh>}
    {position < 3 && <mesh position={[0, -37 - 4 * position, 0]}>
      <boxGeometry args={[26, 3, 26]} /><meshStandardMaterial color="#5d6674" />
    </mesh>}
    <group rotation={[0.08, 0.18 + position * 0.028, -0.6 * climb]} scale={spacecraftScale}>
      {attached && <>
        {separation < 1 && [-1, 1].map(side =>
          <Booster key={side} side={side} departure={separation} firing={stage === 'stack'} wide={telescope === 'webb'} />)}
        {shuttle ? <>
          {firstStage && <>
            <Cylinder y={0} z={-4.2} radius={3.6} height={44} color="#bf652a" />
            <group position={[0, 0, -4.2]}><Nose y={24.5} radius={3.6} height={6} color="#bf652a" /></group>
            <Exhaust y={-20} radius={2.5} />
          </>}
          <group position={[0, firstStage ? -4 : 0, firstStage ? 2.5 : 0]}><Shuttle bayOpen={bayOpen} /></group>
          {bayOpen && <group position={[2.4, 3, 7.4]} rotation={[0, 0, 0.3]}>
            <Cylinder y={-4} radius={0.32} height={8} color="#dedee8" />
            <Observatory telescope={telescope} stage={stage} position={position} />
          </group>}
        </> : <>
          {firstStage && <>
            <Cylinder y={-7} radius={telescope === 'webb' ? 2.7 : 1.95} height={43} color="#e4eaf4" />
            <Exhaust y={-33} radius={2.5} />
          </>}
          <Cylinder y={firstStage ? 18 : -6} radius={2.05} height={firstStage ? 9 : 12} color="#edf0f6" />
          {stage === 'stack' || stage === 'core' || (telescope === 'roman' && position < 13) ?
            <group position={[0, firstStage ? 25 : 4, 0]}>
              <Cylinder y={1} radius={3.25} height={6.5} color="#e9edf5" />
              <Nose y={6} radius={3.25} height={4} color="#e9edf5" />
            </group> : <group position={[0, firstStage ? 26 : 3.4, 0]}>
              <Observatory telescope={telescope} stage={stage} position={position} />
            </group>}
          {stage === 'upper' && <Exhaust y={-15} radius={1.45} />}
        </>}
      </>}
      {!attached && <Observatory telescope={telescope} stage={stage} position={position} />}
    </group>
  </>
}

export default function TelescopeLaunchReplay({ telescope }: { telescope: LaunchTelescope }) {
  const launch = telescopeLaunches[telescope]
  return <LaunchReplayDialog title={launch.title} buttonLabel={'Replay ' + launch.rocket.split(' · ')[0] + ' launch'}
    phases={launch.phases} duration={telescopeLaunchDuration} links={launch.links} clips={launch.clips}
    renderScene={position => <Canvas camera={{ position: [62, 25, 108], fov: 38 }} dpr={[1, 1.35]}
      fallback={<p>The flight timeline is available below.</p>}>
      <FlightScene telescope={telescope} position={position} />
    </Canvas>} />
}

