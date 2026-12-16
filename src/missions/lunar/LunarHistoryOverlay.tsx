import { Suspense, useEffect, useMemo } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import { BufferGeometry, Quaternion, Vector3 } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { orbitLine } from '../../scene/orbitLine'
import { departurePoint, historyEpoch, orbitPoints, siteDirection, trackRotation, spacecraftPosition, seekPlayback, playbackElapsed, illustrativeMilestone, milestoneOrbit } from './LunarHistory'
import type { LunarHistory, PlayableHistory } from './LunarHistory'
import { EARTH_RADIUS_KM } from '../../scene/skyGeometry'
import { moonRadius } from '../../scene/bodies/solarSystem'
import type { SolarSystemState } from '../../scene/bodies/solarSystem'
import CraftFillLights from '../CraftFillLights'
import { prepareCraftScene } from '../prepareCraftScene'
import { craftModel } from '../craftModels'
import type { CraftId } from '../craftModels'

const color = '#8ef3d9'
const dracoLoader = new DRACOLoader().setDecoderPath(import.meta.env.BASE_URL + 'saturn/probes/draco/')

function HistoryLines({ paths }: { paths: Vector3[][] }) {
  const lines = useMemo(() => paths.map(points =>
    orbitLine(points, color, { opacity: 1, fadeNear: 0.018 }),
  ), [paths])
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

function LunarCraftModel({ craftId }: { craftId: CraftId }) {
  const craft = craftModel(craftId)
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + craft.file, loader => loader.setDRACOLoader(dracoLoader))
  // Enlarged so the craft stays visible against Earth–Moon distances.
  const model = useMemo(() => prepareCraftScene(scene, 0.001 * craft.meters), [scene, craft.meters])
  return <primitive object={model} />
}

function Spacecraft({ view, system, locator = true }: {
  view: PlayableHistory; system: SolarSystemState; locator?: boolean
}) {
  const position = spacecraftPosition(view, system)
  const future = spacecraftPosition(seekPlayback(view, playbackElapsed(view) + 1000), system)
  const past = spacecraftPosition(seekPlayback(view, playbackElapsed(view) - 1000), system)
  const heading = future.sub(past)
  const attitude = new Quaternion()
  if (heading.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 1, 0), heading.normalize())
  const craftId: CraftId | null = view.mission.id.startsWith('artemis') ? 'orion'
    : view.mission.id.startsWith('apollo') ? 'apollo-lm'
      : null
  return (
    <>
      <group position={position} quaternion={attitude}>
        {craftId ? (
          <>
            <CraftFillLights size={craftId === 'orion' ? 0.0067 : 0.0045} color="#d7e6ff" />
            <Suspense fallback={null}>
              <LunarCraftModel craftId={craftId} />
            </Suspense>
          </>
        ) : (
          <mesh frustumCulled={false}>
            <sphereGeometry args={[0.00035, 12, 12]} />
            <meshBasicMaterial color="#acb2bd" toneMapped={false} />
          </mesh>
        )}
      </group>
      {locator && <MilestoneHalo point={position} modelSize={craftId === 'orion' ? 0.0067 : 0.0045} />}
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
        <mesh position={point} quaternion={rotation} frustumCulled={false}>
          <ringGeometry args={[4 / EARTH_RADIUS_KM, 6 / EARTH_RADIUS_KM, 36]} />
          <meshBasicMaterial color="#fff4b1" toneMapped={false} />
        </mesh>
      )
    }
    case 'polar':
      return null
  }
}
