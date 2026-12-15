import { Suspense, useEffect, useMemo } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import { Box3, BufferGeometry, Mesh, Quaternion, Vector3 } from 'three'
import type { Material } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { orbitLine } from '../../scene/orbitLine'
import {
  mercuryProbeModel,
  mercuryProbeSceneLength,
  mercuryTrackPosition,
  trackFor,
} from './mercuryTracks'
import type { MercuryReplay, MercuryTrackId } from './mercuryTracks'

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

function probeAttitude(id: MercuryTrackId, elapsed: number) {
  const track = trackFor(id)
  const step = Math.max(track.stepMs / 4, 1000)
  const ahead = mercuryTrackPosition(id, elapsed + step)
  const behind = mercuryTrackPosition(id, Math.max(0, elapsed - step))
  const heading = ahead.sub(behind)
  const attitude = new Quaternion()
  if (heading.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 1, 0), heading.normalize())
  return attitude
}

const dracoLoader = new DRACOLoader().setDecoderPath(import.meta.env.BASE_URL + 'saturn/probes/draco/')

function ProbeModel({ id }: { id: MercuryTrackId }) {
  const modelInfo = mercuryProbeModel(id)!
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + modelInfo.file, loader => loader.setDRACOLoader(dracoLoader))
  const model = useMemo(() => {
    const copy = scene.clone(true)
    const bounds = new Box3().setFromObject(copy)
    const size = bounds.getSize(new Vector3())
    const scale = mercuryProbeSceneLength(id) / Math.max(size.x, size.y, size.z, 1e-9)
    copy.traverse(object => {
      if (!(object instanceof Mesh)) return
      const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of materials) {
        material.onBeforeCompile = shader => {
          shader.vertexShader = shader.vertexShader.replace('#include <logdepthbuf_vertex>',
            '#include <logdepthbuf_vertex>\n#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n vFragDepth = 1.0 + gl_Position.w * 400.0;\n#endif')
        }
      }
    })
    const center = bounds.getCenter(new Vector3())
    copy.position.copy(center).multiplyScalar(-scale)
    copy.scale.setScalar(scale)
    return copy
  }, [scene, id])
  return <primitive object={model} />
}

export default function MercuryFlightOverlay({ replay, center }: { replay: MercuryReplay; center: Vector3 }) {
  const { flight, elapsed } = replay
  const hasModel = !!mercuryProbeModel(flight.id)
  const line = useMemo(() => {
    const track = trackFor(flight.id)
    const points = Array.from({ length: track.samples.length * 2 - 1 }, (_, index) =>
      mercuryTrackPosition(flight.id, index * track.stepMs / 2))
    return orbitLine(points, '#c9b8a8', { opacity: 1, fadeNear: 0.015 })
  }, [flight.id])
  const marker = useMemo(() => new BufferGeometry().setFromPoints([new Vector3()]), [])
  useEffect(() => () => {
    line.geometry.dispose()
    line.material.dispose()
  }, [line])
  useEffect(() => () => marker.dispose(), [marker])

  const position = mercuryTrackPosition(flight.id, elapsed)
  const attitude = probeAttitude(flight.id, elapsed)

  return (
    <group position={center}>
      <primitive object={line} />
      {hasModel ? (
        <>
          <group position={position} quaternion={attitude}>
            <Suspense fallback={null}>
              <ProbeModel id={flight.id} />
            </Suspense>
          </group>
          <ProbeHalo point={position} modelSize={mercuryProbeSceneLength(flight.id)} />
        </>
      ) : (
        <points geometry={marker} position={position} renderOrder={3}>
          <pointsMaterial color="#ffffff" size={8} sizeAttenuation={false} depthWrite={false} toneMapped={false} />
        </points>
      )}
    </group>
  )
}
