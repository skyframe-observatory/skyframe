import { Suspense, useEffect, useMemo } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import { BufferGeometry, Quaternion, Vector3 } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { orbitLine } from '../../scene/orbitLine'
import { EARTH_RADIUS_KM } from '../../scene/skyGeometry'
import CraftFillLights from '../CraftFillLights'
import { prepareCraftScene } from '../prepareCraftScene'
import { marsProbeModel, marsProbeSceneLength, marsTrackPosition, trackFor, useMarsTracks } from './marsTracks'
import type { MarsReplay, MarsTrackId } from './marsTracks'

const dracoLoader = new DRACOLoader().setDecoderPath(import.meta.env.BASE_URL + 'saturn/probes/draco/')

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

function probeAttitude(id: MarsTrackId, elapsed: number) {
  const track = trackFor(id)
  const step = Math.max(track.stepMs / 4, 1000)
  const ahead = marsTrackPosition(id, elapsed + step)
  const behind = marsTrackPosition(id, Math.max(0, elapsed - step))
  const heading = ahead.sub(behind)
  const attitude = new Quaternion()
  if (heading.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 1, 0), heading.normalize())
  return attitude
}

function ProbeModel({ id }: { id: MarsTrackId }) {
  const modelInfo = marsProbeModel(id)!
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + modelInfo.file, loader => loader.setDRACOLoader(dracoLoader))
  const model = useMemo(
    () => prepareCraftScene(scene, modelInfo.meters * 0.001 / EARTH_RADIUS_KM),
    [scene, modelInfo.meters],
  )
  return <primitive object={model} />
}

export default function MarsFlightOverlay({ replay, center }: { replay: MarsReplay; center: Vector3 }) {
  const tracks = useMarsTracks()
  const { flight, elapsed } = replay
  const hasModel = !!marsProbeModel(flight.id)
  const line = useMemo(() => {
    const track = trackFor(flight.id)
    const points = track.samples.length < 2 ? [] : Array.from({ length: track.samples.length * 2 - 1 }, (_, index) =>
      marsTrackPosition(flight.id, index * track.stepMs / 2))
    return orbitLine(points, '#83d9ff', { opacity: 1, fadeNear: 0.015 })
  }, [flight.id, tracks])
  const marker = useMemo(() => new BufferGeometry().setFromPoints([new Vector3()]), [])
  useEffect(() => () => {
    line.geometry.dispose()
    line.material.dispose()
  }, [line])
  useEffect(() => () => marker.dispose(), [marker])

  const position = marsTrackPosition(flight.id, elapsed)
  const attitude = probeAttitude(flight.id, elapsed)

  return (
    <group position={center}>
      <primitive object={line} />
      {hasModel ? (
        <>
          <group position={position} quaternion={attitude}>
            <CraftFillLights size={marsProbeSceneLength(flight.id)} color="#83d9ff" />
            <Suspense fallback={null}>
              <ProbeModel id={flight.id} />
            </Suspense>
          </group>
          <ProbeHalo point={position} modelSize={marsProbeSceneLength(flight.id)} />
        </>
      ) : (
        <points geometry={marker} position={position} renderOrder={3} frustumCulled={false}>
          <pointsMaterial color="#ffffff" size={8} sizeAttenuation={false} depthWrite={false} toneMapped={false} />
        </points>
      )}
    </group>
  )
}
