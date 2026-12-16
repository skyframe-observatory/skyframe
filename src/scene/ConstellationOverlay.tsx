import { useEffect, useMemo, useState } from 'react'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { constellations } from './constellations'
import { skyDirection } from './skyGeometry'
import type { SolarSystemState } from './bodies/solarSystem'
import { useConstellationPointer } from './useConstellationPointer'
import type { ConstellationPath } from './useConstellationPointer'

const vertexShader = `
  attribute vec3 figures;
  uniform float selectedFigure;
  uniform float hoveredFigure;
  varying float opacity;
  varying float highlight;
  varying float hover;
  void main() {
    // Use the same rotation-only projection as the Milky Way backdrop.
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    vec2 edge = abs(clip.xy / max(clip.w, 0.001));
    opacity = 1.0 - smoothstep(0.68, 1.03, max(edge.x, edge.y));
    highlight = any(equal(figures, vec3(selectedFigure))) ? 1.0 : 0.0;
    hover = any(equal(figures, vec3(hoveredFigure))) ? 1.0 : 0.0;
    gl_Position = vec4(clip.xy, clip.w * 0.999999, clip.w);
    gl_PointSize = mix(2.8, 8.0, hover);
  }
`

export default function ConstellationOverlay({ bodies, selectedId, onSelect }: {
  bodies: SolarSystemState; selectedId?: string; onSelect?: (figure: number) => void
}) {
  const [hovered, setHovered] = useState(-1)
  const { lines, stars, paths } = useMemo(() => {
    const segments: number[] = []
    const lineFigures: number[] = []
    const endpoints: number[] = []
    const starFigures = new Map<string, Set<number>>()
    const paths: ConstellationPath[] = []
    for (const [figure, constellation] of constellations.entries()) {
      for (const path of constellation.lines) {
        const vertices = path.map(([ra, dec]) => {
          const vertex = skyDirection(ra, dec).multiplyScalar(800)
          const key = `${ra},${dec}`
          const memberships = starFigures.get(key)
          if (memberships) {
            memberships.add(figure)
          } else {
            starFigures.set(key, new Set([figure]))
            endpoints.push(...vertex.toArray())
          }
          return vertex
        })
        paths.push({ figure, vertices })
        for (let index = 1; index < vertices.length; index++) {
          const start = vertices[index - 1]
          const end = vertices[index]
          // Subdivide in direction space so the fade also follows long sky arcs.
          for (let segment = 0; segment < 6; segment++) {
            segments.push(...start.clone().lerp(end, segment / 6).toArray(),
              ...start.clone().lerp(end, (segment + 1) / 6).toArray())
            lineFigures.push(figure, -2, -2, figure, -2, -2)
          }
        }
      }
    }
    return {
      lines: new BufferGeometry().setAttribute('position', new Float32BufferAttribute(segments, 3))
        .setAttribute('figures', new Float32BufferAttribute(lineFigures, 3)),
      stars: new BufferGeometry().setAttribute('position', new Float32BufferAttribute(endpoints, 3))
        .setAttribute('figures', new Float32BufferAttribute([...starFigures.values()].flatMap(memberships => {
          const [first, second = -2, third = -2] = memberships
          return [first, second, third]
        }), 3)),
      paths,
    }
  }, [])
  const selected = constellations.findIndex(item => item.id === selectedId)
  const uniforms = useMemo(() => ({
    selectedFigure: { value: selected },
    hoveredFigure: { value: hovered },
  }), [selected, hovered])
  useConstellationPointer(paths, bodies, setHovered, onSelect)
  useEffect(() => () => {
    lines.dispose()
    stars.dispose()
  }, [lines, stars])

  return <>
    <lineSegments geometry={lines} frustumCulled={false}>
      <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={`
        varying float opacity;
        varying float highlight;
        varying float hover;
        void main() {
          vec3 normal = mix(vec3(0.65, 0.77, 1.0), vec3(0.62, 1.0, 1.0), hover);
          vec3 color = mix(normal, vec3(1.0, 0.82, 0.34), highlight);
          gl_FragColor = vec4(color, opacity * max(mix(0.64, 0.88, highlight), hover));
        }
      `} transparent depthWrite={false} />
    </lineSegments>
    <points geometry={stars} frustumCulled={false}>
      <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={`
        varying float opacity;
        varying float highlight;
        varying float hover;
        void main() {
          float radius = length(gl_PointCoord - 0.5);
          float dotAlpha = mix(1.0 - smoothstep(0.28, 0.5, radius), 1.0 - smoothstep(0.04, 0.5, radius), hover);
          vec3 normal = mix(vec3(0.79, 0.86, 1.0), vec3(0.75, 1.0, 1.0), hover);
          vec3 color = mix(normal, vec3(1.0, 0.90, 0.48), highlight);
          gl_FragColor = vec4(color, opacity * dotAlpha);
        }
      `} transparent depthWrite={false} />
    </points>
  </>
}
