import { BufferGeometry, Line, LineBasicMaterial, LineDashedMaterial } from 'three'
import type { Vector3 } from 'three'

type OrbitLineStyle = { opacity: number; fadeNear: number; dash?: { size: number; gap: number } }

export function orbitLine(points: Vector3[], color: string, { opacity, fadeNear, dash }: OrbitLineStyle) {
  const geometry = new BufferGeometry().setFromPoints(points)
  const style = { color, transparent: true, opacity, depthWrite: false, toneMapped: false }
  const material = dash ? new LineDashedMaterial({ ...style, dashSize: dash.size, gapSize: dash.gap }) : new LineBasicMaterial(style)
  material.onBeforeCompile = shader => {
    shader.uniforms.orbitFadeNear = { value: fadeNear }
    shader.vertexShader = 'varying vec3 orbitViewPosition;\n' + shader.vertexShader.replace(
      '#include <project_vertex>', '#include <project_vertex>\norbitViewPosition = mvPosition.xyz;',
    )
    shader.fragmentShader = 'varying vec3 orbitViewPosition;\nuniform float orbitFadeNear;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>', `
        diffuseColor.a *= smoothstep(orbitFadeNear, orbitFadeNear * 3.0, length(orbitViewPosition));
        #include <opaque_fragment>
      `,
    )
  }
  const line = new Line(geometry, material)
  if (dash) line.computeLineDistances()
  return line
}
