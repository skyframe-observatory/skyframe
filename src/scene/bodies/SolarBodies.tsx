import { useLoader } from '@react-three/fiber'
import { Suspense, useEffect, useMemo } from 'react'
import { AdditiveBlending, CanvasTexture, RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three'
import { moonRadius, sunRadius } from './solarSystem'
import type { SolarSystemState } from './solarSystem'
import SceneAssetPending from '../SceneAssetPending'
import type { ReportSceneLoading } from '../SceneAssetPending'
import EarthGlobe from './EarthGlobe'
import { useCloseView } from '../useCloseView'

function OverviewMoonSurface() {
  const map = useLoader(TextureLoader, import.meta.env.BASE_URL + 'moon.jpg')
  map.colorSpace = SRGBColorSpace
  return <meshStandardMaterial map={map} roughness={0.95} />
}

function DetailedMoonSurface() {
  const base = import.meta.env.BASE_URL
  const [map, normalMap] = useLoader(TextureLoader, [base + 'moon-color.webp', base + 'moon-normal.webp'])
  map.colorSpace = SRGBColorSpace
  return <meshStandardMaterial map={map} normalMap={normalMap} roughness={0.95} />
}

type BodyProps = { system: SolarSystemState; reportSceneLoading: ReportSceneLoading }

function Moon({ system, reportSceneLoading }: BodyProps) {
  const detailed = useCloseView(system.moon, moonRadius)
  const pending = <SceneAssetPending asset="moon" report={reportSceneLoading} />
  return (
    <mesh position={system.moon} quaternion={system.moonRotation}>
      <sphereGeometry args={[moonRadius, 96, 64]} />
      <Suspense fallback={<><meshStandardMaterial color="#aaa6a1" />{pending}</>}>
        <Suspense fallback={<><OverviewMoonSurface />{pending}</>}>
          {detailed ? <DetailedMoonSurface /> : <OverviewMoonSurface />}
        </Suspense>
      </Suspense>
    </mesh>
  )
}

function SunGlow() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const context = canvas.getContext('2d')
    if (!context) return null
    const gradient = context.createRadialGradient(64, 64, 20, 64, 64, 64)
    gradient.addColorStop(0, 'rgba(255,195,108,0.48)')
    gradient.addColorStop(0.32, 'rgba(255,161,75,0.24)')
    gradient.addColorStop(0.7, 'rgba(250,110,45,0.07)')
    gradient.addColorStop(1, 'rgba(250,110,45,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 128, 128)
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    return map
  }, [])
  useEffect(() => () => texture?.dispose(), [texture])
  if (!texture) return null
  return (
    <sprite scale={[sunRadius * 4.1, sunRadius * 4.1, 1]}>
      <spriteMaterial map={texture} transparent opacity={0.78} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
    </sprite>
  )
}

function DetailedSunSurface() {
  const map = useLoader(TextureLoader, import.meta.env.BASE_URL + 'planets/hd-sun.webp')
  map.colorSpace = SRGBColorSpace
  map.wrapS = RepeatWrapping
  return <meshBasicMaterial map={map} toneMapped={false} />
}

function Sun({ system, reportSceneLoading }: BodyProps) {
  const detailed = useCloseView(system.sun, sunRadius)
  const glowMaterial = <meshBasicMaterial color="#fff2cb" toneMapped={false} />
  return (
    <group position={system.sun}>
      <mesh>
        <sphereGeometry args={[sunRadius, 96, 64]} />
        <Suspense fallback={<>{glowMaterial}<SceneAssetPending asset="sun" report={reportSceneLoading} /></>}>{detailed ? <DetailedSunSurface /> : glowMaterial}</Suspense>
      </mesh>
      <SunGlow />
    </group>
  )
}

export default function SolarBodies({ system, reportSceneLoading, compact }: BodyProps & { compact: boolean }) {
  return (
    <>
      <ambientLight intensity={0.085} />
      <directionalLight color="#fff3df" position={system.sun} intensity={2.65} />
      <EarthGlobe system={system} reportSceneLoading={reportSceneLoading} compact={compact} />
      <Moon system={system} reportSceneLoading={reportSceneLoading} />
      <Sun system={system} reportSceneLoading={reportSceneLoading} />
    </>
  )
}
