import { useEffect, useMemo } from 'react'
import { Mesh, Texture } from 'three'
import type { BufferGeometry, Material } from 'three'
import { createStarmanRoadster } from './starmanModel'

function buildVehicle(astronomicalScale: boolean) {
  const vehicle = createStarmanRoadster()
  if (!astronomicalScale) return vehicle

  const materials = new Set<Material>()
  vehicle.traverse(object => {
    if (!(object instanceof Mesh)) return
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material)
    }
  })
  for (const material of materials) {
    // Metre-scale surfaces collapse to the same depth in the solar-system view.
    // Expand their near-camera depth interval before logarithmic encoding.
    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <logdepthbuf_vertex>', `
        #include <logdepthbuf_vertex>
        #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
          vFragDepth = 1.0 + gl_Position.w + clamp(gl_Position.w * 2047.0, 0.0, 0.004);
        #endif
      `)
    }
  }
  return vehicle
}

export default function StarmanVehicle({ astronomicalScale = false }: { astronomicalScale?: boolean }) {
  const vehicle = useMemo(() => buildVehicle(astronomicalScale), [astronomicalScale])

  useEffect(() => () => {
    const geometries = new Set<BufferGeometry>()
    const materials = new Set<Material>()
    const textures = new Set<Texture>()

    vehicle.traverse(object => {
      if (!(object instanceof Mesh)) return
      geometries.add(object.geometry)
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        materials.add(material)
        for (const value of Object.values(material)) {
          if (value instanceof Texture) textures.add(value)
        }
      }
    })

    geometries.forEach(geometry => geometry.dispose())
    materials.forEach(material => material.dispose())
    textures.forEach(texture => texture.dispose())
  }, [vehicle])

  return <primitive object={vehicle} rotation-y={-Math.PI / 2} scale={0.88} />
}
