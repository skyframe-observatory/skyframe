import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { BufferGeometry, Quaternion, Vector3 } from 'three'
import { orbitLine } from '../../scene/orbitLine'
import { jupiterTrackPosition, trackFor } from './jupiterTracks'
import type { JupiterReplay } from './jupiterTracks'

const modelSize = 0.008

function ProbeHalo({ point }: { point: Vector3 }) {
  const height = useThree(state => state.size.height)
  const uniforms = useMemo(() => ({ viewportHeight: { value: height }, modelSize: { value: modelSize } }), [height])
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

function probeAttitude(id: JupiterReplay['flight']['id'], elapsed: number) {
  const track = trackFor(id)
  const step = Math.max(track.stepMs / 4, 1000)
  const ahead = jupiterTrackPosition(id, elapsed + step)
  const behind = jupiterTrackPosition(id, Math.max(0, elapsed - step))
  const heading = ahead.sub(behind)
  const attitude = new Quaternion()
  if (heading.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 1, 0), heading.normalize())
  return attitude
}

export default function JupiterFlightOverlay({ replay, center }: { replay: JupiterReplay; center: Vector3 }) {
  const { flight, elapsed } = replay
  const line = useMemo(() => {
    const track = trackFor(flight.id)
    const points = Array.from({ length: track.samples.length * 2 - 1 }, (_, index) =>
      jupiterTrackPosition(flight.id, index * track.stepMs / 2))
    return orbitLine(points, '#9ad7ff', { opacity: 1, fadeNear: 0.4 })
  }, [flight.id])
  useEffect(() => () => {
    line.geometry.dispose()
    line.material.dispose()
  }, [line])
  const position = jupiterTrackPosition(flight.id, elapsed)
  const attitude = probeAttitude(flight.id, elapsed)

  return (
    <group position={center}>
      <primitive object={line} />
      <group position={position} quaternion={attitude}>
        <mesh>
          <boxGeometry args={[0.0022, 0.0034, 0.0022]} />
          <meshStandardMaterial color="#d5d8df" metalness={0.35} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.0026, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0024, 0.0024, 0.00025, 24]} />
          <meshStandardMaterial color="#c6b48a" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0.0042, 0, 0]}>
          <boxGeometry args={[0.0052, 0.0016, 0.00012]} />
          <meshStandardMaterial color="#2f4f86" metalness={0.2} roughness={0.4} />
        </mesh>
        <mesh position={[-0.0042, 0, 0]}>
          <boxGeometry args={[0.0052, 0.0016, 0.00012]} />
          <meshStandardMaterial color="#2f4f86" metalness={0.2} roughness={0.4} />
        </mesh>
      </group>
      <ProbeHalo point={position} />
    </group>
  )
}
