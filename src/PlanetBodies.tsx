import { useLoader } from '@react-three/fiber'
import { Suspense, useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { DoubleSide, MeshBasicMaterial, RingGeometry, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { planetIds, planetRadius, planets } from './planets'
import type { PlanetId } from './planets'
import SceneMarker from './SceneMarker'
import type { SolarSystemState } from './solarSystem'

function PlanetSurface({ id, light }: { id: PlanetId; light: Vector3 }) {
  const map = useLoader(TextureLoader, import.meta.env.BASE_URL + 'planets/' + planets[id].map + '.jpg')
  map.colorSpace = SRGBColorSpace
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

function SaturnRings() {
  const map = useLoader(TextureLoader, import.meta.env.BASE_URL + 'planets/saturn_ring_alpha.png')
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

export type PlanetMarkers = Record<PlanetId, RefObject<HTMLDivElement | null>>

export default function PlanetBodies({ system, markers, showMarkers }: {
  system: SolarSystemState; markers: PlanetMarkers; showMarkers: boolean
}) {
  return (
    <>
      {planetIds.map((id, index) => {
        const { position, rotation } = system.planets[id]
        const radius = planetRadius(id)
        const light = system.sun.clone().sub(position).normalize().applyQuaternion(rotation.clone().invert())
        return (
          <group key={id}>
            <group position={position} quaternion={rotation} scale={radius}>
              <mesh scale={[1, planets[id].polarKm / planets[id].km, 1]}>
                <sphereGeometry args={[1, 56, 36]} />
                <Suspense fallback={<meshBasicMaterial color={planets[id].color} />}>
                  <PlanetSurface id={id} light={light} />
                </Suspense>
              </mesh>
              {id === 'saturn' && <Suspense fallback={null}><SaturnRings /></Suspense>}
            </group>
            {showMarkers && <SceneMarker anchor={markers[id]} position={position} minDistance={12}
              fadeWorldSize={radius * 2} avoid={[system.sun, ...planetIds.slice(0, index).map(earlier => system.planets[earlier].position)]} />}
          </group>
        )
      })}
    </>
  )
}
