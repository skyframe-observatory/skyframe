import { useEffect, useMemo, useState } from 'react'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { useDataset } from '../lazyDataset'
import type { SolarSystemState } from './bodies/solarSystem'
import { exoplanetCatalog, exoplanetGroups, featuredExoplanets } from './exoplanets'
import type { ExoplanetGroup, ExoplanetSystem } from './exoplanets'
import { skyDirection } from './skyGeometry'
import { useConstellationPointer } from './useConstellationPointer'
import type { ConstellationPath } from './useConstellationPointer'

const vertexShader = `
  attribute vec3 tint;
  attribute vec2 marker;
  uniform float selectedMarker;
  uniform float hoveredMarker;
  varying float opacity;
  varying vec3 color;
  varying float ring;
  void main() {
    // Use the same rotation-only projection as the Milky Way backdrop.
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    vec2 edge = abs(clip.xy / max(clip.w, 0.001));
    opacity = 1.0 - smoothstep(0.68, 1.03, max(edge.x, edge.y));
    float selected = abs(marker.x - selectedMarker) < 0.5 ? 1.0 : 0.0;
    float hover = abs(marker.x - hoveredMarker) < 0.5 ? 1.0 : 0.0;
    color = mix(mix(tint, vec3(0.75, 1.0, 1.0), hover), vec3(1.0, 0.86, 0.42), selected);
    ring = max(marker.y, max(selected, hover));
    gl_Position = vec4(clip.xy, clip.w * 0.999999, clip.w);
    gl_PointSize = selected > 0.5 ? 18.0 : hover > 0.5 ? 14.0 : mix(3.4, 9.0, marker.y);
  }
`

const fragmentShader = `
  varying float opacity;
  varying vec3 color;
  varying float ring;
  void main() {
    float radius = length(gl_PointCoord - 0.5);
    float dotAlpha = 1.0 - smoothstep(0.25, 0.5, radius);
    float ringAlpha = max(1.0 - smoothstep(0.1, 0.16, radius),
      smoothstep(0.3, 0.36, radius) * (1.0 - smoothstep(0.44, 0.5, radius)));
    gl_FragColor = vec4(color, opacity * mix(dotAlpha * 0.8, ringAlpha, ring));
  }
`

export default function ExoplanetOverlay({ bodies, groups, selectedId, onSelect }: {
  bodies: SolarSystemState; groups: readonly ExoplanetGroup[]; selectedId?: string; onSelect?: (system: ExoplanetSystem) => void
}) {
  const catalog = useDataset(exoplanetCatalog)
  const [hovered, setHovered] = useState(-1)
  const { systems, geometry, paths } = useMemo(() => {
    const systems = (catalog ?? featuredExoplanets)
      .filter(system => groups.includes(system.group) || system.id === selectedId)
      // Draw featured and selected markers last so they stay on top.
      .sort((left, right) => Number(left.id === selectedId) - Number(right.id === selectedId) || Number(Boolean(left.name)) - Number(Boolean(right.name)))
    const positions: number[] = []
    const tints: number[] = []
    const markers: number[] = []
    const paths: ConstellationPath[] = []
    const colors = Object.fromEntries(Object.entries(exoplanetGroups).map(([id, group]) =>
      [id, [1, 3, 5].map(start => parseInt(group.color.slice(start, start + 2), 16) / 255)]))
    systems.forEach((system, index) => {
      const vertex = skyDirection(system.ra, system.dec).multiplyScalar(800)
      positions.push(vertex.x, vertex.y, vertex.z)
      tints.push(...colors[system.group])
      markers.push(index, system.name ? 1 : 0)
      paths.push({ figure: index, vertices: [vertex, vertex] })
    })
    const geometry = new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(positions, 3))
      .setAttribute('tint', new Float32BufferAttribute(tints, 3))
      .setAttribute('marker', new Float32BufferAttribute(markers, 2))
    return { systems, geometry, paths }
  }, [catalog, groups, selectedId])
  const selected = systems.findIndex(system => system.id === selectedId)
  const uniforms = useMemo(() => ({
    selectedMarker: { value: selected },
    hoveredMarker: { value: hovered },
  }), [selected, hovered])
  useConstellationPointer(paths, bodies, setHovered, onSelect && (index => onSelect(systems[index])), 'exoplanet-hover')
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
        transparent depthWrite={false} />
    </points>
  )
}
