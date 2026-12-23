import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, PointsMaterial, Vector3,
} from 'three'
import type { Points } from 'three'
import { au } from '../bodies/solarSystem'
import { ShellLabel } from '../bodies/OortCloud'
import { skyDirection } from '../skyGeometry'
import type { SolarSystemState } from '../bodies/solarSystem'
import { nearbyStars } from './nearbyStars'
import {
  fadeBetween, GALACTIC_CENTER_LY, LY_AU, ly, OORT_AU,
} from './galaxyScale'

const galacticCenterDir = skyDirection(266.4051, -28.936175)
const galacticPoleDir = skyDirection(192.85948, 27.12825)
const galacticYDir = new Vector3().crossVectors(galacticPoleDir, galacticCenterDir).normalize()

function galacticPosition(xLy: number, yLy: number, zLy: number) {
  return new Vector3()
    .addScaledVector(galacticCenterDir, xLy * ly)
    .addScaledVector(galacticYDir, yLy * ly)
    .addScaledVector(galacticPoleDir, zLy * ly)
}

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

function starGeometry() {
  const positions = new Float32Array(nearbyStars.length * 3)
  const colors = new Float32Array(nearbyStars.length * 3)
  const color = new Color()
  nearbyStars.forEach((star, index) => {
    const point = skyDirection(star.ra, star.dec).multiplyScalar(star.ly * ly)
    positions.set([point.x, point.y, point.z], index * 3)
    color.set(star.bright ? '#f4f7ff' : '#c9d6f2')
    colors.set([color.r, color.g, color.b], index * 3)
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  return geometry
}

function galaxyGeometry() {
  const next = random(42)
  const count = 22_000
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new Color()
  for (let i = 0; i < count; i++) {
    let x = 0
    let y = 0
    let z = 0
    const kind = next()
    if (kind < 0.16) {
      const radius = 1_200 + next() ** 1.6 * 8_500
      const theta = next() * Math.PI * 2
      x = GALACTIC_CENTER_LY + Math.cos(theta) * radius * 1.35
      y = Math.sin(theta) * radius * 0.55
      z = (next() - 0.5) * 2_400
      color.set('#ffe6b0')
    } else if (kind < 0.86) {
      const arm = Math.floor(next() * 4)
      const radius = 4_000 + next() ** 0.72 * 46_000
      const pitch = 0.28
      const theta = Math.log(radius / 4_000) / pitch + arm * Math.PI / 2 + (next() - 0.5) * 0.38
      const scatter = (next() - 0.5) * (1_400 + radius * 0.04)
      x = GALACTIC_CENTER_LY + Math.cos(theta) * radius + Math.cos(theta + Math.PI / 2) * scatter
      y = Math.sin(theta) * radius + Math.sin(theta + Math.PI / 2) * scatter
      z = (next() - 0.5) * (700 + radius * 0.018)
      color.set(next() > 0.82 ? '#9ec4ff' : '#d9c7a2')
    } else {
      const radius = next() ** 0.5 * 52_000
      const theta = next() * Math.PI * 2
      x = GALACTIC_CENTER_LY + Math.cos(theta) * radius
      y = Math.sin(theta) * radius
      z = (next() - 0.5) * 8_000
      color.set('#8ea0c4')
    }
    const point = galacticPosition(x, y, z)
    positions.set([point.x, point.y, point.z], i * 3)
    colors.set([color.r, color.g, color.b], i * 3)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  return geometry
}

export default function GalaxyVoyage({ bodies, onDistanceAu }: {
  bodies: SolarSystemState
  onDistanceAu: (distanceAu: number) => void
}) {
  const stars = useMemo(() => starGeometry(), [])
  const galaxy = useMemo(() => galaxyGeometry(), [])
  const starDust = useRef<Points>(null)
  const galaxyDust = useRef<Points>(null)
  const lastAu = useRef(0)
  const [labels, setLabels] = useState({ sun: false, galaxy: false })
  const centerLabel = useMemo(() => galacticPosition(GALACTIC_CENTER_LY, 0, 1_800), [])
  const modelLabel = useMemo(() => galacticPosition(GALACTIC_CENTER_LY, 28_000, -10_000), [])

  useEffect(() => () => {
    stars.dispose()
    galaxy.dispose()
  }, [galaxy, stars])

  useFrame(({ camera }) => {
    const distanceAu = camera.position.distanceTo(bodies.sun) / au
    if (Math.abs(distanceAu - lastAu.current) / Math.max(distanceAu, 1) > 0.012) {
      lastAu.current = distanceAu
      onDistanceAu(distanceAu)
    }
    const starOpacity = fadeBetween(distanceAu, OORT_AU * 0.55, OORT_AU * 1.6)
    const galaxyOpacity = fadeBetween(distanceAu, 1.8 * LY_AU, 18 * LY_AU)
    const starMaterial = starDust.current?.material as PointsMaterial | undefined
    const galaxyMaterial = galaxyDust.current?.material as PointsMaterial | undefined
    if (starMaterial) {
      starMaterial.opacity = starOpacity
      starMaterial.visible = starOpacity > 0.02
    }
    if (galaxyMaterial) {
      galaxyMaterial.opacity = galaxyOpacity
      galaxyMaterial.visible = galaxyOpacity > 0.02
    }
    const sun = starOpacity > 0.2
    const galaxyLabels = galaxyOpacity > 0.2
    setLabels(previous => previous.sun === sun && previous.galaxy === galaxyLabels ? previous : { sun, galaxy: galaxyLabels })
  })

  return (
    <group position={bodies.sun}>
      <points ref={starDust} geometry={stars} frustumCulled={false} renderOrder={-2}>
        <pointsMaterial size={3.1} sizeAttenuation={false} vertexColors transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </points>
      <points ref={galaxyDust} geometry={galaxy} frustumCulled={false} renderOrder={-3}>
        <pointsMaterial size={2.3} sizeAttenuation={false} vertexColors transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </points>
      {labels.sun && !labels.galaxy && <ShellLabel text="Sun" position={[0, 0, 0]} color="#ffe7a3" size={0.016} />}
      {labels.galaxy && <ShellLabel text="Sun" position={[0, 0, 0]} color="#ffe7a3" size={0.016} />}
      {labels.galaxy && <ShellLabel text="Galactic center" position={[centerLabel.x, centerLabel.y, centerLabel.z]} color="#ffe6b0" />}
      {labels.galaxy && <ShellLabel text="Milky Way: a 3D model of the disc, arms, and bulge" position={[modelLabel.x, modelLabel.y, modelLabel.z]} color="#c9d6ee" size={0.014} />}
    </group>
  )
}
