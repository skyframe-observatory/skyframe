import { Box3, Color, Mesh, MeshBasicMaterial, Object3D, Vector3 } from 'three'
import type { Material, MeshStandardMaterial } from 'three'

function isPlaceholderCube(mesh: Mesh) {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
  const size = mesh.geometry.boundingBox?.getSize(new Vector3())
  return !!size && Math.abs(size.x - 1) < 0.02 && Math.abs(size.y - 1) < 0.02 && Math.abs(size.z - 1) < 0.02
}

function toUnlitMaterial(material: Material) {
  const source = material as MeshStandardMaterial
  return new MeshBasicMaterial({
    name: source.name,
    color: source.color?.clone?.() ?? new Color(0xffffff),
    map: source.map ?? null,
    vertexColors: Boolean(source.vertexColors),
    transparent: Boolean(source.transparent),
    opacity: source.opacity ?? 1,
    alphaMap: source.alphaMap ?? null,
    alphaTest: source.alphaTest ?? 0,
    side: source.side,
    toneMapped: false,
    depthTest: true,
    depthWrite: true,
  })
}

/**
 * Clone a GLTF scene for solar-system scale: center it, apply scale, disable frustum
 * culling, and expand log-depth so metre-scale craft don't vanish when zooming.
 */
export function prepareCraftScene(scene: Object3D, sceneScale: number, options?: {
  hidePlaceholderCubes?: boolean
  /** Stronger near-depth bias for museum Inspect zoom. */
  inspectDepth?: boolean
  /** Convert to unlit materials so Inspect doesn't depend on local lights. */
  unlit?: boolean
}) {
  const copy = scene.clone(true)
  const bounds = new Box3().setFromObject(copy)
  const size = bounds.getSize(new Vector3())
  const scale = sceneScale / Math.max(size.x, size.y, size.z, 1e-9)
  // Keep a decimal in the GLSL source — `${2047.0}` stringifies to "2047" and fails as float*int.
  const depthBias = options?.inspectDepth ? '0.02' : '0.004'
  const depthGain = options?.inspectDepth ? '8191.0' : '2047.0'
  copy.traverse(object => {
    object.frustumCulled = false
    if (!(object instanceof Mesh)) return
    if (options?.hidePlaceholderCubes && isPlaceholderCube(object)) {
      // Hide materials only — many NASA GLBs parent real meshes under a root
      // placeholder cube; object.visible = false would hide the whole craft.
      const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach(material => { material.visible = false })
      return
    }
    if (options?.unlit) {
      const current = Array.isArray(object.material) ? object.material : [object.material]
      object.material = Array.isArray(object.material)
        ? current.map(toUnlitMaterial)
        : toUnlitMaterial(current[0]!)
    }
    // Skip log-depth patch for Inspect unlit materials — BasicMaterial + log-depth
    // replace was blanking the craft while a plain marker still drew.
    if (options?.unlit) return
    const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) {
      material.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader.replace('#include <logdepthbuf_vertex>', `
          #include <logdepthbuf_vertex>
          #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
            vFragDepth = 1.0 + gl_Position.w + clamp(gl_Position.w * ${depthGain}, 0.0, ${depthBias});
          #endif
        `)
      }
      material.needsUpdate = true
    }
  })
  const center = bounds.getCenter(new Vector3())
  copy.position.copy(center).multiplyScalar(-scale)
  copy.scale.setScalar(scale)
  copy.frustumCulled = false
  return copy
}
