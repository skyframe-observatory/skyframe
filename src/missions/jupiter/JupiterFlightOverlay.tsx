import { Suspense, useEffect, useMemo } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import { Box3, BufferGeometry, Mesh, Quaternion, Vector3 } from 'three'
import type { Material } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { EARTH_RADIUS_KM } from '../../scene/skyGeometry'
import { orbitLine } from '../../scene/orbitLine'
import { jupiterTrackPosition, probeModelFile, probeSceneLength, trackFor } from './jupiterTracks'
import type { JupiterReplay, JupiterTrackId } from './jupiterTracks'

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

function probeAttitude(id: JupiterTrackId, elapsed: number) {
  const track = trackFor(id)
  const step = Math.max(track.stepMs / 4, 1000)
  const ahead = jupiterTrackPosition(id, elapsed + step)
  const behind = jupiterTrackPosition(id, Math.max(0, elapsed - step))
  const heading = ahead.sub(behind)
  const attitude = new Quaternion()
  if (heading.lengthSq() > 0) attitude.setFromUnitVectors(new Vector3(0, 1, 0), heading.normalize())
  return attitude
}

function isPlaceholderCube(mesh: Mesh) {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
  const size = mesh.geometry.boundingBox?.getSize(new Vector3())
  return !!size && Math.abs(size.x - 1) < 0.02 && Math.abs(size.y - 1) < 0.02 && Math.abs(size.z - 1) < 0.02
}

function ProbeModel({ id }: { id: JupiterTrackId }) {
  const { scene } = useLoader(GLTFLoader, import.meta.env.BASE_URL + 'jupiter/probes/' + probeModelFile(id) + '.glb')
  const model = useMemo(() => {
    const copy = scene.clone(true)
    const scale = 0.001 / EARTH_RADIUS_KM
    copy.traverse(object => {
      if (!(object instanceof Mesh)) return
      if (isPlaceholderCube(object)) {
        const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
        materials.forEach(material => { material.visible = false })
        return
      }
      const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of materials) {
        material.onBeforeCompile = shader => {
          shader.vertexShader = shader.vertexShader.replace('#include <logdepthbuf_vertex>',
            '#include <logdepthbuf_vertex>\n#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n vFragDepth = 1.0 + gl_Position.w * 400.0;\n#endif')
        }
      }
    })
    const bounds = new Box3().setFromObject(copy)
    const center = bounds.getCenter(new Vector3())
    copy.position.copy(center).multiplyScalar(-scale)
    copy.scale.setScalar(scale)
    return copy
  }, [scene])
  return <primitive object={model} />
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
        <Suspense fallback={null}>
          <ProbeModel id={flight.id} />
        </Suspense>
      </group>
      <ProbeHalo point={position} modelSize={probeSceneLength(flight.id)} />
    </group>
  )
}
