import { useEffect, useMemo } from 'react'
import { Mesh, Texture } from 'three'
import type { BufferGeometry, Material } from 'three'
import { createStarmanRoadster } from './starmanModel'

function buildVehicle(_astronomicalScale: boolean) {
  return createStarmanRoadster()
}

export default function StarmanVehicle({ astronomicalScale = false }: { astronomicalScale?: boolean }) {
  const vehicle = useMemo(() => {
    const built = buildVehicle(astronomicalScale)
    built.traverse(object => { object.frustumCulled = false })
    return built
  }, [astronomicalScale])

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
