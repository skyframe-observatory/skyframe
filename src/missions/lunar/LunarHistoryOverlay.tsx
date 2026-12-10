import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { BufferGeometry, Line, LineBasicMaterial, Quaternion, Vector3 } from 'three'
import { departurePoint, historyEpoch, orbitPoints, siteDirection, trackRotation, spacecraftPosition, seekPlayback, playbackElapsed, illustrativeMilestone, milestoneOrbit } from './LunarHistory'
import type { LunarHistory, PlayableHistory } from './LunarHistory'
import { EARTH_RADIUS_KM } from '../../scene/skyGeometry'
import { moonRadius } from '../../scene/bodies/solarSystem'
import type { SolarSystemState } from '../../scene/bodies/solarSystem'

const color = '#8ef3d9'

function HistoryLines({ paths }: { paths: Vector3[][] }) {
  const lines = useMemo(() => paths.map(points => new Line(
    new BufferGeometry().setFromPoints(points),
    new LineBasicMaterial({ color, toneMapped: false }),
  )), [paths])
  useEffect(() => () => lines.forEach(line => {
    line.geometry.dispose()
    line.material.dispose()
  }), [lines])
  return <>{lines.map(line => <primitive key={line.uuid} object={line} />)}</>
}

function MilestoneHalo({ point, body = false, modelSize = 0 }: {
  point: Vector3; body?: boolean; modelSize?: number
}) {
  const height = useThree(state => state.size.height)
  const uniforms = useMemo(() => ({ viewportHeight: { value: height }, modelSize: { value: modelSize } }), [height, modelSize])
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
            float pixels = modelSize * projectionMatrix[1][1] * viewportHeight / (2.0 * max(0.001, -center.z));
            opacity = 1.0 - smoothstep(12.0, 30.0, pixels);
            gl_Position = projectionMatrix * center;
            gl_PointSize = ${body ? '48.0' : '38.0'};
          }
        `}
        fragmentShader={`
          varying float opacity;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            float falloff = (d - 0.27) / 0.09;
            float halo = exp(-falloff * falloff) * 0.28;
            float ring = 1.0 - smoothstep(0.014, 0.055, abs(d - 0.27));
            float dot = ${body ? '0.0' : '1.0 - smoothstep(0.035, 0.09, d)'};
            gl_FragColor = vec4(1.0, 1.0, 1.0, opacity * max(dot, min(1.0, ring + halo)));
          }
        `}
      />
    </points>
  )
}

function Track({ view, system }: { view: Extract<LunarHistory, { kind: 'track' }>; system: SolarSystemState }) {
  const paths = useMemo(() => view.track.segments.map(segment => segment.map(sample => sample.point)), [view.track])
  return (
    <group scale={system.moon.length()} quaternion={trackRotation(historyEpoch(view))}>
      <HistoryLines paths={paths} />
    </group>
  )
}

function OrbitShape({ view, system }: { view: Extract<LunarHistory, { kind: 'orbit' }>; system: SolarSystemState }) {
  const paths = useMemo(() => [orbitPoints(view.orbit)], [view.orbit])
  const lunar = view.orbit.center === 'moon'
  return (
    <group position={lunar ? system.moon : undefined} quaternion={lunar ? system.moonRotation : undefined}>
      <HistoryLines paths={paths} />
    </group>
  )
}

// Display models are enlarged so they remain visible against the full-scale scene.
function Spacecraft({ view, system, locator = true }: {
  view: PlayableHistory; system: SolarSystemState; locator?: boolean
}) {
  const position = spacecraftPosition(view, system)
  const future = spacecraftPosition(seekPlayback(view, playbackElapsed(view) + 1000), system)
  const past = spacecraftPosition(seekPlayback(view, playbackElapsed(view) - 1000), system)
  const heading = future.sub(past)
  const attitude = new Quaternion()
  if (heading.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 1, 0), heading.normalize())
  const orion = view.mission.id.startsWith('artemis')
  return (
    <>
    <group position={position} quaternion={attitude} scale={0.001}>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.35, 1, 1.05, 32]} />
        <meshStandardMaterial color={orion ? '#e4e8ee' : '#acb2bd'} metalness={0.32} roughness={0.53} />
      </mesh>
      <mesh position={[0, -0.52, 0]}>
        <cylinderGeometry args={[0.94, 0.88, 1.85, 32]} />
        <meshStandardMaterial color={orion ? '#f2f3f5' : '#d5d0bb'} metalness={0.18} roughness={0.65} />
      </mesh>
      <mesh position={[0, -1.55, 0]}>
        <cylinderGeometry args={[0.3, 0.55, 0.45, 24, 1, true]} />
        <meshStandardMaterial color="#555763" side={2} />
      </mesh>
      {orion && [0, 1, 2, 3].map(wing => (
        <group key={wing} rotation={[0, wing * Math.PI / 2, 0]}>
          <mesh position={[2.1, -0.66, 0]} rotation={[0, 0, 0.21]}>
            <boxGeometry args={[2.45, 0.42, 0.075]} />
            <meshStandardMaterial color="#416ab8" metalness={0.28} roughness={0.58} />
          </mesh>
        </group>
      ))}
      {!orion && <mesh position={[0.6, 0.72, 0.55]} rotation={[0.48, 0, -0.52]}>
        <boxGeometry args={[0.28, 0.27, 0.08]} />
        <meshBasicMaterial color="#3b5973" />
      </mesh>}
    </group>
    {locator && <MilestoneHalo point={position} modelSize={orion ? 0.0067 : 0.0029} />}
    </>
  )
}

export default function LunarHistoryOverlay({ view, system }: { view: LunarHistory; system: SolarSystemState }) {
  switch (view.kind) {
    case 'track':
      return <><Track view={view} system={system} /><Spacecraft view={view} system={system} /></>
    case 'orbit':
      return <><OrbitShape view={view} system={system} /><Spacecraft view={view} system={system} /></>
    case 'departure': {
      const orbit = milestoneOrbit(view)
      return <>
        {orbit && <OrbitShape view={{ ...view, kind: 'orbit', orbit }} system={system} />}
        <MilestoneHalo point={departurePoint(view.departure, system)} />
      </>
    }
    case 'phase': {
      const preview = illustrativeMilestone(view)
      if (!preview) return <MilestoneHalo point={system.moon} body />
      return <>
        <OrbitShape view={preview} system={system} />
        <Spacecraft view={preview} system={system} locator={false} />
        <MilestoneHalo point={spacecraftPosition(preview, system)} />
      </>
    }
    case 'site': {
      const direction = siteDirection(view.site, system)
      const point = system.moon.clone().addScaledVector(direction, moonRadius + 1 / EARTH_RADIUS_KM)
      const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), direction)
      return (
        <mesh position={point} quaternion={rotation}>
          <ringGeometry args={[4 / EARTH_RADIUS_KM, 6 / EARTH_RADIUS_KM, 36]} />
          <meshBasicMaterial color="#fff4b1" toneMapped={false} />
        </mesh>
      )
    }
    case 'polar':
      return null
  }
}
