import { Suspense, useEffect, useMemo } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import { BufferGeometry, Quaternion, Vector3 } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { EARTH_RADIUS_KM } from '../scene/skyGeometry'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { orbitLine } from '../scene/orbitLine'
import CraftFillLights from './CraftFillLights'
import { prepareCraftScene } from './prepareCraftScene'
import { encounterTrackPosition, probeModel, probeSceneLength, trackFor, useGiantPlanetTracks } from './giantPlanetTracks'
import type { GiantPlanetReplay, GiantPlanetTrackId } from './giantPlanetTracks'

function ProbeHalo({ point, modelSize }: { point: Vector3; modelSize: number }) {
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
            float pixels = modelSize * projectionMatrix[1][1] * viewportHeight / (2.0 * max(0.0000001, -center.z));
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

function probeAttitude(id: GiantPlanetTrackId, elapsed: number) {
  const track = trackFor(id)
  const step = Math.max(track.stepMs / 4, 1000)
  const ahead = encounterTrackPosition(id, elapsed + step)
  const behind = encounterTrackPosition(id, Math.max(0, elapsed - step))
  const heading = ahead.sub(behind)
  const attitude = new Quaternion()
  if (heading.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 1, 0), heading.normalize())
  return attitude
}

const dracoLoader = new DRACOLoader().setDecoderPath(import.meta.env.BASE_URL + 'saturn/probes/draco/')

function ProbeModel({ id }: { id: GiantPlanetTrackId }) {
  const info = probeModel(id)
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + info.file, loader => loader.setDRACOLoader(dracoLoader))
  const model = useMemo(() => {
    const sceneScale = id.includes('pioneer') || id.includes('huygens')
      ? probeSceneLength(id)
      : info.meters * 0.001 / EARTH_RADIUS_KM
    return prepareCraftScene(scene, sceneScale, { hidePlaceholderCubes: true })
  }, [scene, id, info.meters])
  return <primitive object={model} />
}

export default function GiantPlanetFlightOverlay({ replay, center }: { replay: GiantPlanetReplay; center: Vector3 }) {
  const tracks = useGiantPlanetTracks()
  const { flight, elapsed } = replay
  const line = useMemo(() => {
    const track = trackFor(flight.id)
    const points = Array.from({ length: track.samples.length * 2 - 1 }, (_, index) =>
      encounterTrackPosition(flight.id, index * track.stepMs / 2))
    return orbitLine(points, '#9ad7ff', { opacity: 1, fadeNear: 0.4 })
  }, [flight.id, tracks])
  useEffect(() => () => {
    line.geometry.dispose()
    line.material.dispose()
  }, [line])
  const position = encounterTrackPosition(flight.id, elapsed)
  const attitude = probeAttitude(flight.id, elapsed)

  return (
    <group position={center}>
      <primitive object={line} />
      <group position={position} quaternion={attitude}>
        <CraftFillLights size={probeSceneLength(flight.id)} color="#9ad7ff" />
        <Suspense fallback={null}>
          <ProbeModel id={flight.id} />
        </Suspense>
      </group>
      <ProbeHalo point={position} modelSize={probeSceneLength(flight.id)} />
    </group>
  )
}
