import { flashlightFragment, flashlightPosition, flashlightVertex, useFlashlight } from '../CameraFlashlight'
import { useLoader } from '@react-three/fiber'
import SceneAssetPending from '../SceneAssetPending'
import type { ReportSceneLoading } from '../SceneAssetPending'
import { Suspense, useMemo } from 'react'
import { RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import type { SolarSystemState } from './solarSystem'
import { useCloseView } from '../useCloseView'

const base = import.meta.env.BASE_URL
const atmosphereRadius = 1.018
const earthCenter = new Vector3()

const globeVertex = flashlightVertex + `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 globeUv;
  varying vec3 worldPoint;
  void main() {
    globeUv = uv;
    ${flashlightPosition}
    worldPoint = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`

function OverviewEarth() {
  const map = useLoader(TextureLoader, base + 'earth.jpg')
  map.colorSpace = SRGBColorSpace
  return (
    <mesh>
      <sphereGeometry args={[1, 80, 56]} />
      <meshStandardMaterial map={map} roughness={0.95} />
    </mesh>
  )
}

function EarthLayers({ sun }: { sun: Vector3 }) {
  const [day, night, clouds] = useLoader(TextureLoader, [
    base + 'earth-day.webp', base + 'earth-night.webp', base + 'earth-clouds.webp',
  ])
  day.colorSpace = SRGBColorSpace
  // The night and cloud textures encode scalar intensity, so they stay linear.
  for (const map of [day, night, clouds]) map.wrapS = RepeatWrapping

  const flashlightEnabled = useFlashlight()
  const uniforms = useMemo(() => ({
    flashlightEnabled,
    sunlight: { value: new Vector3() },
    dayMap: { value: day },
    nightMap: { value: night },
    cloudMap: { value: clouds },
  }), [day, night, clouds, flashlightEnabled])
  uniforms.sunlight.value.copy(sun).normalize()

  return (
    <>
      <mesh>
        <sphereGeometry args={[1, 96, 64]} />
        <shaderMaterial uniforms={uniforms} vertexShader={globeVertex} toneMapped={false} fragmentShader={flashlightFragment + `
          #include <logdepthbuf_pars_fragment>
          uniform sampler2D dayMap;
          uniform sampler2D nightMap;
          uniform vec3 sunlight;
          varying vec2 globeUv;
          varying vec3 worldPoint;
          void main() {
            #include <logdepthbuf_fragment>
            float solarAngle = dot(normalize(worldPoint), sunlight);
            float daylight = max(solarAngle, 0.0);
            float night = 1.0 - smoothstep(-0.20, -0.04, solarAngle);
            float beam = flashlightBeam(dot(normalize(cameraPosition - worldPoint), normalize(worldPoint)));
            vec3 surface = texture2D(dayMap, globeUv).rgb * (0.017 + 0.983 * max(beam, pow(daylight, 0.64)));
            float lights = pow(smoothstep(0.025, 1.0, texture2D(nightMap, globeUv).r), 1.45);
            gl_FragColor = vec4(surface + vec3(1.0, 0.69, 0.33) * (lights * night * 0.88), 1.0);
            #include <colorspace_fragment>
          }
        `} />
      </mesh>
      <mesh renderOrder={1}>
        <sphereGeometry args={[1.002, 96, 64]} />
        <shaderMaterial uniforms={uniforms} vertexShader={globeVertex} transparent depthWrite={false} toneMapped={false} fragmentShader={flashlightFragment + `
          #include <logdepthbuf_pars_fragment>
          uniform sampler2D cloudMap;
          uniform vec3 sunlight;
          varying vec2 globeUv;
          varying vec3 worldPoint;
          void main() {
            #include <logdepthbuf_fragment>
            float sun = dot(normalize(worldPoint), sunlight);
            float beam = flashlightBeam(dot(normalize(cameraPosition - worldPoint), normalize(worldPoint)));
            float light = 0.008 + 0.92 * max(beam, pow(smoothstep(-0.08, 0.87, sun), 0.60));
            float clouds = smoothstep(0.12, 0.97, texture2D(cloudMap, globeUv).r);
            gl_FragColor = vec4(vec3(0.88, 0.94, 1.0) * light, clouds * 0.9);
            #include <colorspace_fragment>
          }
        `} />
      </mesh>
      <mesh renderOrder={2}>
        <sphereGeometry args={[atmosphereRadius, 96, 64]} />
        <shaderMaterial uniforms={uniforms} vertexShader={globeVertex} transparent depthWrite={false} toneMapped={false} fragmentShader={`
          #include <logdepthbuf_pars_fragment>
          uniform vec3 sunlight;
          varying vec3 worldPoint;
          void main() {
            #include <logdepthbuf_fragment>
            vec3 ray = normalize(worldPoint - cameraPosition);
            float impactSquared = dot(cross(worldPoint, ray), cross(worldPoint, ray));
            float outerSquared = ${atmosphereRadius} * ${atmosphereRadius};
            float air = sqrt(max(outerSquared - impactSquared, 0.0))
                      - sqrt(max(1.0 - impactSquared, 0.0));
            vec3 tangent = worldPoint - ray * dot(worldPoint, ray);
            float sun = dot(tangent, sunlight) / max(length(tangent), 0.001);
            float scatter = 0.57 * smoothstep(-0.22, 0.77, sun);
            float opacity = air * scatter / sqrt(outerSquared - 1.0);
            gl_FragColor = vec4(0.12, 0.43, 0.95, opacity);
            #include <colorspace_fragment>
          }
        `} />
      </mesh>
    </>
  )
}

export default function EarthGlobe({ system, reportSceneLoading, compact }: {
  system: SolarSystemState; reportSceneLoading: ReportSceneLoading; compact: boolean
}) {
  const pending = <SceneAssetPending asset="earth" report={reportSceneLoading} />
  const close = useCloseView(earthCenter, 1)
  return (
    <group quaternion={system.earthRotation}>
      <Suspense fallback={<><mesh><sphereGeometry args={[1, 48, 32]} /><meshStandardMaterial color="#293954" /></mesh>{pending}</>}>
        <Suspense fallback={<><OverviewEarth />{pending}</>}>
          {compact && !close ? <OverviewEarth /> : <EarthLayers sun={system.sun} />}
        </Suspense>
      </Suspense>
    </group>
  )
}
