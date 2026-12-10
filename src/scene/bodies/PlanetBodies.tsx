import { useLoader } from '@react-three/fiber'
import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { DoubleSide, MeshBasicMaterial, RingGeometry, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { planetIds, planetRadius, planets } from './planets'
import type { PlanetId } from './planets'
import SceneMarker from '../SceneMarker'
import { useCloseView } from '../useCloseView'
import type { SolarSystemState } from './solarSystem'

function PlanetSurface({ id, light, detailed = false }: { id: PlanetId; light: Vector3; detailed?: boolean }) {
  const directory = import.meta.env.BASE_URL + 'planets/'
  const file = planets[id].map
  const map = useLoader(TextureLoader, directory + (detailed ? 'hd-' + file + '.webp' : file + '.jpg'))
  map.colorSpace = SRGBColorSpace
  map.wrapS = RepeatWrapping
  const sunlight = useMemo(() => ({ value: new Vector3() }), [])
  sunlight.value.copy(light)
  const material = useMemo(() => {
    const result = new MeshBasicMaterial({ map, toneMapped: false })
    result.onBeforeCompile = shader => {
      shader.uniforms.planetSunlight = sunlight
      shader.vertexShader = 'varying vec3 planetNormal;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nplanetNormal = normal;',
      )
      shader.fragmentShader = 'varying vec3 planetNormal;\nuniform vec3 planetSunlight;\n' + shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\nfloat daylight = max(dot(normalize(planetNormal), planetSunlight), 0.0);\n' +
        'diffuseColor.rgb *= 0.035 + 0.965 * pow(daylight, 0.65);',
      )
    }
    return result
  }, [map, sunlight])
  useEffect(() => () => material.dispose(), [material])
  return <primitive object={material} attach="material" />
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

function PlanetGlobe({ id, system }: { id: PlanetId; system: SolarSystemState }) {
  const { position, rotation } = system.planets[id]
  const radius = planetRadius(id)
  const detailed = useCloseView(position, radius)
  const light = system.sun.clone().sub(position).normalize().applyQuaternion(rotation.clone().invert())
  return (
    <group position={position} quaternion={rotation} scale={radius}>
      <mesh scale={[1, planets[id].polarKm / planets[id].km, 1]}>
        <sphereGeometry args={[1, 96, 64]} />
        <Suspense fallback={<meshBasicMaterial color={planets[id].color} />}>
          <Suspense fallback={<PlanetSurface id={id} light={light} />}>
            <PlanetSurface id={id} light={light} detailed={detailed} />
          </Suspense>
        </Suspense>
      </mesh>
      {id === 'saturn' && <Suspense fallback={null}>
        <Suspense fallback={<SaturnRings />}><SaturnRings detailed={detailed} /></Suspense>
      </Suspense>}
    </group>
  )
}

export type PlanetMarkers = Record<PlanetId, RefObject<HTMLDivElement | null>>

export default function PlanetBodies({ system, markers, showMarkers }: {
  system: SolarSystemState; markers: PlanetMarkers; showMarkers: boolean
}) {
  return (
    <>
      {planetIds.map((id, index) => {
        const { position } = system.planets[id]
        const radius = planetRadius(id)
        return (
          <group key={id}>
            <PlanetGlobe id={id} system={system} />
            {showMarkers && <SceneMarker anchor={markers[id]} position={position} minDistance={12}
              fadeWorldSize={radius * 2} avoid={[system.sun, ...planetIds.slice(0, index).map(earlier => system.planets[earlier].position)]} />}
          </group>
        )
      })}
    </>
  )
}
