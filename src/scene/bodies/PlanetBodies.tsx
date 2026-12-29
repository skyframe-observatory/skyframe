import { flashlightFragment, flashlightPosition, flashlightVertex, useFlashlight } from '../CameraFlashlight'
import { useLoader } from '@react-three/fiber'
import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import type { Texture } from 'three'
import { DoubleSide, MeshBasicMaterial, RingGeometry, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { planetExtent, planetIds, planetRadius, planets } from './planets'
import type { PlanetId } from './planets'
import { ringBands } from './planetRings'
import type { RingPlanet } from './planetRings'
import SceneAssetPending from '../SceneAssetPending'
import type { ReportSceneLoading } from '../SceneAssetPending'
import SceneMarker from '../SceneMarker'
import { useCloseView } from '../useCloseView'
import type { SolarSystemState } from './solarSystem'

function PlanetSurface({ id, light, detailed = false }: { id: PlanetId; light: Vector3; detailed?: boolean }) {
  const directory = import.meta.env.BASE_URL + 'planets/'
  const file = planets[id].map
  const map = useLoader(TextureLoader, directory + (detailed ? 'hd-' + file + '.webp' : file + '.jpg'))
  return <SurfaceMaterial map={map} light={light} />
}

function SurfaceMaterial({ map, light, relief }: { map: Texture; light: Vector3; relief?: Texture }) {
  map.colorSpace = SRGBColorSpace
  map.wrapS = RepeatWrapping
  const flashlightEnabled = useFlashlight()
  const sunlight = useMemo(() => ({ value: new Vector3() }), [])
  sunlight.value.copy(light)
  const material = useMemo(() => {
    const result = new MeshBasicMaterial({ map, toneMapped: false })
    result.customProgramCacheKey = () => relief ? 'planet-mola-relief' : 'planet-smooth'
    result.onBeforeCompile = shader => {
      shader.uniforms.planetSunlight = sunlight
      shader.uniforms.flashlightEnabled = flashlightEnabled
      if (relief) shader.uniforms.planetRelief = { value: relief }
      shader.vertexShader = flashlightVertex + 'varying vec3 planetNormal;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nplanetNormal = normal;\n' + flashlightPosition,
      )
      const reliefNormal = relief ? `
        vec3 east = normalize(vec3(surfaceNormal.z, 0.0, -surfaceNormal.x) + vec3(0.00001, 0.0, 0.0));
        vec3 north = cross(surfaceNormal, east);
        vec3 localRelief = texture2D(planetRelief, vMapUv).rgb * 2.0 - 1.0;
        surfaceNormal = normalize(surfaceNormal * localRelief.z + east * localRelief.x + north * localRelief.y);
      ` : ''
      shader.fragmentShader = flashlightFragment + 'varying vec3 planetNormal;\nuniform vec3 planetSunlight;\n' +
        (relief ? 'uniform sampler2D planetRelief;\n' : '') + shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          vec3 surfaceNormal = normalize(planetNormal);
          ${reliefNormal}
          float daylight = max(dot(surfaceNormal, planetSunlight), 0.0);
          float beam = flashlightBeam(dot(surfaceNormal, normalize(flashlightLocal)));
          diffuseColor.rgb *= 0.035 + 0.965 * max(beam, pow(daylight, 0.65));`,
        )
    }
    return result
  }, [map, relief, sunlight, flashlightEnabled])
  useEffect(() => () => material.dispose(), [material])
  return <primitive object={material} attach="material" />
}

function MarsSurface({ light }: { light: Vector3 }) {
  const directory = import.meta.env.BASE_URL + 'planets/'
  const [map, relief] = useLoader(TextureLoader, [directory + 'hd-mars.webp', directory + 'mars-mola-normal.webp'])
  relief.wrapS = RepeatWrapping
  return <SurfaceMaterial map={map} light={light} relief={relief} />
}

function SaturnRings({ detailed = false }: { detailed?: boolean }) {
  const file = detailed ? 'hd-saturn_ring_alpha.webp' : 'saturn_ring_alpha.png'
  const map = useLoader(TextureLoader, import.meta.env.BASE_URL + 'planets/' + file)
  map.colorSpace = SRGBColorSpace
  const geometry = useMemo(() => {
    const inner = 1.24
    const outer = 2.33
    const ring = new RingGeometry(inner, outer, 160)
    const points = ring.getAttribute('position')
    const uv = ring.getAttribute('uv')
    for (let i = 0; i < points.count; i++) {
      const r = Math.hypot(points.getX(i), points.getY(i))
      uv.setXY(i, (r - inner) / (outer - inner), 0.5)
    }
    return ring
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} rotation={[Math.PI / 2, 0, 0]}>
      <meshBasicMaterial map={map} side={DoubleSide} transparent alphaTest={0.025} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

export function EquatorialRings({ planet }: { planet: RingPlanet }) {
  const radiusKm = planets[planet].km
  return <group rotation={[Math.PI / 2, 0, 0]}>
    {ringBands[planet].map(([inner, outer, color, opacity]) => (
      <mesh key={inner}>
        <ringGeometry args={[inner / radiusKm, outer / radiusKm, 192]} />
        <meshBasicMaterial color={color} opacity={opacity} side={DoubleSide} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    ))}
  </group>
}

function PlanetGlobe({ id, system, marsActive, forceDetailed, ringPlanet, saturnRings, reportSceneLoading, compact }: {
  id: PlanetId; system: SolarSystemState; marsActive: boolean; forceDetailed: boolean; ringPlanet: RingPlanet | null; saturnRings: boolean; reportSceneLoading: ReportSceneLoading; compact: boolean
}) {
  const { position, rotation } = system.planets[id]
  const radius = planetRadius(id)
  const close = useCloseView(position, radius)
  const detailed = forceDetailed || close
  const nearby = useCloseView(position, radius * 5)
  const textured = !compact || nearby || detailed || (id === 'mars' && marsActive)
  const pending = <SceneAssetPending asset={id} report={reportSceneLoading} />
  const light = system.sun.clone().sub(position).normalize().applyQuaternion(rotation.clone().invert())
  return (
    <group position={position} quaternion={rotation} scale={radius}>
      <mesh scale={[1, planets[id].polarKm / planets[id].km, 1]}>
        <sphereGeometry args={textured ? [1, 96, 64] : [1, 24, 16]} />
        {!textured ? <meshBasicMaterial color={planets[id].color} /> : id === 'mars' ? (
          <Suspense fallback={<>
            <meshBasicMaterial color={planets.mars.color} />
            {pending}
          </>}>
            {marsActive || detailed
              ? <MarsSurface light={light} />
              : <meshBasicMaterial color={planets.mars.color} />}
          </Suspense>
        ) : (
          <Suspense fallback={<><meshBasicMaterial color={planets[id].color} />{pending}</>}>
            <Suspense fallback={<><PlanetSurface id={id} light={light} />{pending}</>}>
              <PlanetSurface id={id} light={light} detailed={detailed} />
            </Suspense>
          </Suspense>
        )}
      </mesh>
      {id === 'saturn' && saturnRings && <Suspense fallback={pending}>
        <Suspense fallback={<><SaturnRings />{pending}</>}><SaturnRings detailed={detailed} /></Suspense>
      </Suspense>}
      {id === ringPlanet && <EquatorialRings planet={id} />}
    </group>
  )
}

export type PlanetMarkers = Record<PlanetId, RefObject<HTMLDivElement | null>>

export default function PlanetBodies({ system, markers, showMarkers, marsActive, forceDetailedPlanet, ringPlanet, saturnRings, reportSceneLoading, compact }: {
  system: SolarSystemState; markers: PlanetMarkers; showMarkers: boolean
  marsActive: boolean; forceDetailedPlanet?: PlanetId | null; ringPlanet: RingPlanet | null; saturnRings: boolean; reportSceneLoading: ReportSceneLoading; compact: boolean
}) {
  return (
    <>
      {planetIds.map((id, index) => {
        const { position } = system.planets[id]
        const radius = planetRadius(id)
        return (
          <group key={id}>
            <PlanetGlobe id={id} system={system} marsActive={marsActive} forceDetailed={forceDetailedPlanet === id}
              ringPlanet={ringPlanet} saturnRings={saturnRings} reportSceneLoading={reportSceneLoading} compact={compact} />
            {showMarkers && <SceneMarker id={id} anchor={markers[id]} position={position} minDistance={12}
              fadeWorldSize={planetExtent(id) * 2} avoid={[system.sun, ...planetIds.slice(0, index).map(earlier => system.planets[earlier].position)]} />}
          </group>
        )
      })}
    </>
  )
}
