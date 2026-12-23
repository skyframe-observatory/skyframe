import { Box3, Color, DoubleSide, Mesh, MeshBasicMaterial, Object3D, Vector3 } from 'three'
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
    side: DoubleSide,
    toneMapped: false,
    depthTest: true,
    depthWrite: true,
  })
}

/**
 * Clone a GLTF scene for solar-system scale: center it, apply scale, and disable
 * frustum culling. Built-in logarithmic depth keeps metre-scale parts stable;
 * rewriting that depth made thin panels drop out while the camera panned.
 */
export function prepareCraftScene(scene: Object3D, sceneScale: number, options?: {
  hidePlaceholderCubes?: boolean
  /** Kept so existing Inspect callers can pass the flag. Depth stays on the built-in log buffer. */
  inspectDepth?: boolean
  /** Convert to unlit materials so Inspect doesn't depend on local lights. */
  unlit?: boolean
}) {
  const copy = scene.clone(true)
  const bounds = new Box3().setFromObject(copy)
  const size = bounds.getSize(new Vector3())
  const scale = sceneScale / Math.max(size.x, size.y, size.z, 1e-9)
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
    const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) material.side = DoubleSide
  })
  const center = bounds.getCenter(new Vector3())
  copy.position.copy(center).multiplyScalar(-scale)
  copy.scale.setScalar(scale)
  copy.frustumCulled = false
  return copy
}
