import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { BufferGeometry, LineBasicMaterial, LineLoop, Quaternion, Vector3 } from 'three'
import { bodyScenePose } from './bodies/bodyPose'
import type { SolarSystemState } from './bodies/solarSystem'
import { EARTH_RADIUS_KM } from './skyGeometry'
import { surfaceColor, surfaceFeatureColor } from './surfaceFeatures'
import type { SurfaceFeature } from './surfaceFeatures'
import { surfaceCircle, surfaceLocal } from './surfaceGeometry'
import type { SurfaceBody } from './surfaceGeometry'

const labelCount = 28

export type SurfaceLabelLayer = {
  body: SurfaceBody
  features: readonly SurfaceFeature[]
  selected: SurfaceFeature | null
  labels: RefObject<SurfaceLabelPool>
}

type SurfaceLabelPool = { elements: (HTMLButtonElement | null)[]; features: (SurfaceFeature | null)[] }

export function useSurfaceLabels() {
  return useRef<SurfaceLabelPool>({ elements: [], features: [] })
}

export function SurfaceFeatureButtons({ labels, onOpen }: { labels: RefObject<SurfaceLabelPool>; onOpen: (feature: SurfaceFeature) => void }) {
  return <>{Array.from({ length: labelCount }, (_, index) => (
    <button key={index} type="button" className="surface-label" ref={element => { labels.current.elements[index] = element }}
      onClick={() => { const feature = labels.current.features[index]; if (feature) onOpen(feature) }}>
      <span />
    </button>
  ))}</>
}

export function SurfaceFeatureProjection({ layer, system }: { layer: SurfaceLabelLayer; system: SolarSystemState }) {
  const { camera } = useThree()
  const { body, features, selected, labels } = layer
  const pose = bodyScenePose(body, system)!
  const radius = pose.radius
  const candidates = useMemo(() => {
    const list = selected && selected.body === body ? [selected, ...features.filter(feature => feature !== selected)] : features
    return list.map(feature => ({ feature, local: surfaceLocal(body, feature.lon, feature.lat, radius) }))
  }, [body, features, selected, radius])
  const scratch = useMemo(() => ({ inverse: new Quaternion(), eye: new Vector3(), point: new Vector3(), toEye: new Vector3() }), [])
  const boxes = useMemo(() => new Float32Array(labelCount * 4), [])

  useEffect(() => () => {
    labels.current.elements.forEach(element => { if (element) element.style.visibility = 'hidden' })
    labels.current.features.fill(null)
  }, [labels])

  useFrame(({ size }) => {
    const pool = labels.current
    const { inverse, eye, point, toEye } = scratch
    inverse.copy(pose.rotation).invert()
    eye.copy(camera.position).sub(pose.position).applyQuaternion(inverse)
    const distance = eye.length()
    let used = 0
    if (distance < radius * 14) {
      const pixelsPerUnit = camera.projectionMatrix.elements[5] * size.height / 2
      const limit = size.width < 600 ? 12 : labelCount
      for (const { feature, local } of candidates) {
        if (used >= limit) break
        const chosen = feature === selected
        toEye.copy(eye).sub(local)
        const depth = toEye.length()
        // Hide labels near the limb, where they would crowd together.
        if (toEye.dot(local) < depth * local.length() * (chosen ? 0 : 0.25)) continue
        if (!chosen && !feature.highlight) {
          const across = (feature.sizeKm ?? 0) / EARTH_RADIUS_KM * pixelsPerUnit / depth
          if (across < 18) continue
        }
        point.copy(local).applyQuaternion(pose.rotation).add(pose.position).project(camera)
        if (Math.abs(point.x) > 0.98 || Math.abs(point.y) > 0.96 || Math.abs(point.z) > 1) continue
        const x = (point.x + 1) * size.width / 2
        const y = (1 - point.y) * size.height / 2
        const width = feature.name.length * 6.6 + 22
        const left = x - 8
        const top = y - 11
        let blocked = false
        for (let index = 0; index < used; index++) {
          const o = index * 4
          if (left < boxes[o + 2] && left + width > boxes[o] && top < boxes[o + 3] && top + 22 > boxes[o + 1]) { blocked = true; break }
        }
        if (blocked) continue
        const o = used * 4
        boxes[o] = left - 6
        boxes[o + 1] = top - 4
        boxes[o + 2] = left + width + 6
        boxes[o + 3] = top + 26
        const element = pool.elements[used]
        if (!element) break
        if (pool.features[used] !== feature) {
          pool.features[used] = feature
          element.firstElementChild!.textContent = feature.name
          element.style.setProperty('--surface-color', surfaceColor(feature))
        }
        element.dataset.selected = String(chosen)
        element.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'
        element.style.visibility = 'visible'
        used++
      }
    }
    for (let index = used; index < labelCount; index++) {
      const element = pool.elements[index]
      if (element && element.style.visibility !== 'hidden') element.style.visibility = 'hidden'
    }
  })

  const outline = useMemo(() => {
    if (!selected || selected.body !== body || !selected.sizeKm) return null
    const angular = Math.min(Math.PI / 2, selected.sizeKm / 2 / (radius * EARTH_RADIUS_KM))
    return new LineLoop(new BufferGeometry().setFromPoints(surfaceCircle(selected, angular, radius)),
      new LineBasicMaterial({ color: surfaceFeatureColor, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }))
  }, [selected, body, radius])
  useEffect(() => () => { outline?.geometry.dispose(); outline?.material.dispose() }, [outline])

  return outline && <group position={pose.position} quaternion={pose.rotation}><primitive object={outline} /></group>
}
