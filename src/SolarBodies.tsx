import { useLoader } from '@react-three/fiber'
import { Suspense, useEffect, useMemo } from 'react'
import { AdditiveBlending, CanvasTexture, SRGBColorSpace, TextureLoader } from 'three'
import { moonRadius, sunRadius } from './solarSystem'
import type { SolarSystemState } from './solarSystem'

function Surface({ body }: { body: 'earth' | 'moon' }) {
  const map = useLoader(TextureLoader, import.meta.env.BASE_URL + body + '.jpg')
  map.colorSpace = SRGBColorSpace
  return <meshStandardMaterial map={map} roughness={0.95} />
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

export default function SolarBodies({ system }: { system: SolarSystemState }) {
  return (
    <>
      <ambientLight intensity={0.085} />
      <directionalLight color="#fff3df" position={system.sun} intensity={2.65} />
      <mesh quaternion={system.earthRotation}>
        <sphereGeometry args={[1, 80, 56]} />
        <Suspense fallback={<meshStandardMaterial color="#293954" />}><Surface body="earth" /></Suspense>
      </mesh>
      <mesh position={system.moon} quaternion={system.moonRotation}>
        <sphereGeometry args={[moonRadius, 54, 36]} />
        <Suspense fallback={<meshStandardMaterial color="#aaa6a1" />}><Surface body="moon" /></Suspense>
      </mesh>
      <group position={system.sun}>
        <mesh>
          <sphereGeometry args={[sunRadius, 64, 40]} />
          <meshBasicMaterial color="#fff2cb" toneMapped={false} />
        </mesh>
        <SunGlow />
      </group>
    </>
  )
}
