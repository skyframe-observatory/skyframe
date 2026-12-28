import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferGeometry, CanvasTexture, Float32BufferAttribute, LinearFilter, PerspectiveCamera, SRGBColorSpace, Vector3 } from 'three'
import type { Sprite } from 'three'
import { useDataset } from '../lazyDataset'
import { planetRadius } from './bodies/planets'
import { moonRadius, solarSystemAt, sunRadius } from './bodies/solarSystem'
import type { SolarSystemState } from './bodies/solarSystem'
import { skyBodyColor, skyBodyName, skyBodyPosition, skyEventAim, skyEventCatalog, skyEventGroups, upcomingSkyEvents } from './skyEvents'
import type { SkyEvent, SkyEventGroup } from './skyEvents'
import { skyDirection } from './skyGeometry'
import { useConstellationPointer } from './useConstellationPointer'
import type { ConstellationPath } from './useConstellationPointer'

const vertexShader = `
  attribute vec3 tint;
  attribute float marker;
  attribute float radius;
  uniform float hoveredMarker;
  uniform float size;
  uniform float fixedSky;
  uniform float viewportHeight;
  varying vec3 color;
  void main() {
    vec4 view = fixedSky > 0.5 ? vec4(mat3(viewMatrix) * position, 1.0) : modelViewMatrix * vec4(position, 1.0);
    vec4 clip = projectionMatrix * view;
    float hover = abs(marker - hoveredMarker) < 0.5 ? 1.0 : 0.0;
    color = mix(tint, vec3(1.0, 0.86, 0.42), hover);
    gl_Position = vec4(clip.xy, clip.w * 0.999999, clip.w);
    float body = radius * projectionMatrix[1][1] * viewportHeight / max(clip.w, 0.001);
    gl_PointSize = max(size, body * 1.25) + hover * 6.0;
  }
`

const fragmentShader = `
  uniform float center;
  varying vec3 color;
  void main() {
    float radius = length(gl_PointCoord - 0.5);
    float ring = smoothstep(0.36, 0.41, radius) * (1.0 - smoothstep(0.45, 0.5, radius));
    float dotAlpha = center * (1.0 - smoothstep(0.08, 0.14, radius));
    gl_FragColor = vec4(color, max(ring, dotAlpha));
  }
`

type Marker = { position: Vector3; color: string; label?: string; radius?: number }

function rgb(hex: string) {
  return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16) / 255)
}

function Markers({ markers, size, fixedSky, center, hovered = -1 }: {
  markers: Marker[]; size: number; fixedSky: boolean; center: number; hovered?: number
}) {
  const geometry = useMemo(() => new BufferGeometry()
    .setAttribute('position', new Float32BufferAttribute(markers.flatMap(marker => marker.position.toArray()), 3))
    .setAttribute('tint', new Float32BufferAttribute(markers.flatMap(marker => rgb(marker.color)), 3))
    .setAttribute('marker', new Float32BufferAttribute(markers.map((_, index) => index), 1))
    .setAttribute('radius', new Float32BufferAttribute(markers.map(marker => marker.radius ?? 0), 1)), [markers])
  const height = useThree(state => state.size.height * state.viewport.dpr)
  const uniforms = useMemo(() => ({
    hoveredMarker: { value: hovered }, size: { value: size }, fixedSky: { value: fixedSky ? 1 : 0 }, center: { value: center },
    viewportHeight: { value: height },
  }), [hovered, size, fixedSky, center, height])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={4}>
      <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
        transparent depthWrite={false} depthTest={fixedSky} />
    </points>
  )
}

function Label({ text, position, color, below, radius = 0 }: { text: string; position: Vector3; color: string; below: boolean; radius?: number }) {
  const height = useThree(state => state.size.height)
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 64
    const context = canvas.getContext('2d')!
    context.font = '600 34px system-ui, sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.lineWidth = 6
    context.strokeStyle = 'rgba(4, 8, 16, 0.9)'
    context.strokeText(text, 384, 34, 760)
    context.fillStyle = color
    context.fillText(text, 384, 34, 760)
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.minFilter = LinearFilter
    return result
  }, [text, color])
  useEffect(() => () => texture.dispose(), [texture])
  const spriteRef = useRef<Sprite>(null)
  useFrame(({ camera }) => {
    const sprite = spriteRef.current
    if (!sprite || !(camera instanceof PerspectiveCamera)) return
    // Keep the label a fixed number of pixels tall at any zoom.
    const span = 2 * Math.tan(camera.fov * Math.PI / 360)
    const size = 26 / height * span
    sprite.scale.set(size * 12, size, 1)
    const bodyPixels = radius / Math.max(camera.position.distanceTo(position), 0.001) / span * height
    const gap = Math.max(17, bodyPixels * 1.25) / 26 + 0.2
    sprite.center.set(0.5, below ? 1 + gap : -gap)
  })
  return (
    <sprite ref={spriteRef} position={position} renderOrder={5} frustumCulled={false}>
      <spriteMaterial map={texture} sizeAttenuation={false} depthTest={false} depthWrite={false} transparent toneMapped={false} />
    </sprite>
  )
}

function EarthShadow({ bodies }: { bodies: SolarSystemState }) {
  const uniforms = useMemo(() => {
    const distance = bodies.moon.length()
    return {
      axis: { value: bodies.sun.clone().normalize().negate() },
      radius: { value: Math.max(0.1, 1 - distance * (sunRadius - 1) / bodies.sun.length()) },
    }
  }, [bodies])
  return (
    <mesh position={bodies.moon} renderOrder={3}>
      <sphereGeometry args={[moonRadius * 1.002, 96, 64]} />
      <shaderMaterial uniforms={uniforms} transparent depthTest={false} depthWrite={false} toneMapped={false}
        vertexShader={`
          varying vec3 world;
          void main() {
            world = (modelMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 axis;
          uniform float radius;
          varying vec3 world;
          void main() {
            float offset = length(world - axis * dot(world, axis));
            float shade = 1.0 - smoothstep(radius * 0.97, radius * 1.03, offset);
            gl_FragColor = vec4(0.32, 0.08, 0.03, shade * 0.82);
          }
        `} />
    </mesh>
  )
}

const upcomingLimit = 24

export default function SkyEventOverlay({ bodies, groups, showUpcoming, selected, onSelect }: {
  bodies: SolarSystemState; groups: readonly SkyEventGroup[]; showUpcoming: boolean; selected?: SkyEvent; onSelect?: (event: SkyEvent) => void
}) {
  const catalog = useDataset(skyEventCatalog, showUpcoming)
  const [hovered, setHovered] = useState(-1)
  const [now] = useState(Date.now)

  const upcoming = useMemo(() => {
    if (!showUpcoming || !catalog) return []
    return upcomingSkyEvents(catalog, now)
      .filter(event => event.highlight && groups.includes(event.group) && event.id !== selected?.id)
      .slice(0, upcomingLimit)
  }, [catalog, groups, now, selected, showUpcoming])
  const { markers, paths } = useMemo(() => {
    const markers = upcoming.map(event => ({
      position: skyEventAim(event, solarSystemAt(new Date(event.time))).multiplyScalar(800),
      color: skyEventGroups[event.group].color,
    }))
    const paths: ConstellationPath[] = markers.map((marker, index) => ({ figure: index, vertices: [marker.position, marker.position] }))
    return { markers, paths }
  }, [upcoming])
  useConstellationPointer(paths, bodies, setHovered, onSelect && upcoming.length ? index => onSelect(upcoming[index]) : undefined, 'sky-event-hover')

  const focus = useMemo<Marker[]>(() => {
    if (!selected) return []
    if (selected.radiant) {
      return [{ position: skyDirection(selected.radiant.ra, selected.radiant.dec).multiplyScalar(800), color: '#ffdb6b', label: selected.radiant.label }]
    }
    return selected.bodies.map(body => ({
      position: skyBodyPosition(bodies, body), color: skyBodyColor(body), label: skyBodyName(body),
      radius: body === 'sun' ? sunRadius : body === 'moon' ? moonRadius : planetRadius(body),
    }))
  }, [bodies, selected])

  return <>
    {selected?.shadow !== undefined && <EarthShadow bodies={bodies} />}
    {markers.length > 0 && <Markers markers={markers} size={12} fixedSky center={1} hovered={hovered} />}
    {focus.length > 0 && <Markers markers={focus} size={34} fixedSky={false} center={selected?.radiant ? 1 : 0} />}
    {focus.map((marker, index) => marker.label && (
      <Label key={marker.label} text={marker.label} position={marker.position} color={marker.color} radius={marker.radius} below={index % 2 === 1} />
    ))}
  </>
}
