import { useEffect, useMemo } from 'react'
import { BufferAttribute, BufferGeometry, CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'
import { eclipticScenePosition } from './beltData'

/**
 * The Oort cloud is a model, not data: no object in it has ever been seen. Astronomers infer a huge shell of icy bodies from
 * the orbits of long-period comets. The inner cloud (about 2,000 to 20,000 AU) is thought to be a thick disc near the plane of
 * the planets, and the outer cloud (about 20,000 to 100,000 AU) a sphere. Its outer edge is about a quarter of the way to the
 * nearest star. The points here are random, only to show the size and shape of the two shells.
 */
export const oortColor = '#9db8e6'
const INNER = [2_000, 20_000] as const
const OUTER = [20_000, 100_000] as const

function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function shellPoints(count: number, [near, far]: readonly [number, number], spread: number | null, seed: number) {
  const next = random(seed)
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const radius = near * Math.pow(far / near, next())
    const longitude = next() * 2 * Math.PI
    // A thick disc keeps the latitude within a bell curve; a sphere takes every direction equally.
    const latitude = spread === null
      ? Math.asin(2 * next() - 1)
      : Math.max(-1.45, Math.min(1.45, spread * Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())))
    const [x, y, z] = eclipticScenePosition(
      radius * Math.cos(latitude) * Math.cos(longitude), radius * Math.cos(latitude) * Math.sin(longitude), radius * Math.sin(latitude))
    positions.set([x, y, z], i * 3)
  }
  return positions
}

function circle(radius: number, tilt: 'ecliptic' | 'meridian') {
  const points: number[] = []
  for (let i = 0; i <= 180; i++) {
    const angle = i / 180 * 2 * Math.PI
    const [x, y, z] = tilt === 'ecliptic'
      ? eclipticScenePosition(radius * Math.cos(angle), radius * Math.sin(angle), 0)
      : eclipticScenePosition(radius * Math.cos(angle), 0, radius * Math.sin(angle))
    points.push(x, y, z)
  }
  return new Float32Array(points)
}

function useGeometry(positions: Float32Array) {
  const geometry = useMemo(() => {
    const result = new BufferGeometry()
    result.setAttribute('position', new BufferAttribute(positions, 3))
    result.computeBoundingSphere()
    return result
  }, [positions])
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}

function Dust({ positions, size, opacity }: { positions: Float32Array; size: number; opacity: number }) {
  const geometry = useGeometry(positions)
  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={-1}>
      <pointsMaterial color={oortColor} size={size} sizeAttenuation={false} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </points>
  )
}

function Ring({ positions }: { positions: Float32Array }) {
  const geometry = useGeometry(positions)
  return (
    <lineLoop geometry={geometry} frustumCulled={false} renderOrder={-1}>
      <lineBasicMaterial color={oortColor} transparent opacity={0.35} depthWrite={false} toneMapped={false} />
    </lineLoop>
  )
}

/** Text that stays the same size on screen, for naming a shell. */
export function ShellLabel({ text, position, color, size = 0.018 }: { text: string; position: [number, number, number]; color: string; size?: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 64
    const context = canvas.getContext('2d')!
    context.font = '600 34px system-ui, sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.lineWidth = 6
    context.strokeStyle = 'rgba(4, 8, 16, 0.9)'
    context.strokeText(text, 320, 34)
    context.fillStyle = color
    context.fillText(text, 320, 34)
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.minFilter = LinearFilter
    return result
  }, [text, color])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <sprite position={position} scale={[size * 10, size, 1]} renderOrder={5}>
      <spriteMaterial map={texture} sizeAttenuation={false} depthTest={false} depthWrite={false} transparent toneMapped={false} />
    </sprite>
  )
}

/** Two labeled shells around the Sun: the inner Oort cloud as a thick disc and the outer cloud as a sphere, with rings at their edges. */
export default function OortCloud() {
  const inner = useMemo(() => shellPoints(3200, INNER, 0.42, 7), [])
  const outer = useMemo(() => shellPoints(9000, OUTER, null, 11), [])
  const rings = useMemo(() => [
    circle(INNER[0], 'ecliptic'), circle(INNER[1], 'ecliptic'), circle(OUTER[0], 'ecliptic'), circle(OUTER[1], 'ecliptic'), circle(OUTER[1], 'meridian'),
  ], [])
  const labelAt = (au: number, lift: number): [number, number, number] => eclipticScenePosition(au * 0.72, -au * 0.72, au * lift)
  return (
    <group>
      <Dust positions={inner} size={1.5} opacity={0.6} />
      <Dust positions={outer} size={1.4} opacity={0.5} />
      {rings.map((positions, index) => <Ring key={index} positions={positions} />)}
      <ShellLabel text="Inner Oort cloud: 2,000 to 20,000 AU" position={labelAt(INNER[1], 0)} color={oortColor} />
      <ShellLabel text="Outer Oort cloud: 20,000 to 100,000 AU" position={labelAt(OUTER[1], 0.1)} color={oortColor} />
      <ShellLabel text="A model: nothing here has ever been seen" position={labelAt(OUTER[1], -0.2)} color="#c9d6ee" size={0.014} />
    </group>
  )
}
