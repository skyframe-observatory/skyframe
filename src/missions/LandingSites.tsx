import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { EARTH_RADIUS_KM } from '../scene/skyGeometry'

export type SiteMarkerRefs = RefObject<(HTMLButtonElement | null)[]>

export function LandingSiteButton({ anchors, index, mission, site, onOpen }: {
  anchors: SiteMarkerRefs
  index: number
  mission: string
  site: string
  onOpen: () => void
}) {
  return (
    <button type="button" className="landing-site-marker" aria-label={mission + ': ' + site}
      ref={element => { anchors.current[index] = element }} onClick={onOpen}>
      <span aria-hidden="true">{mission} - {site}</span>
    </button>
  )
}

export function LandingSiteProjection({ anchors, center, radius, sites, scaleRings = false, startIndex = 0 }: {
  anchors: SiteMarkerRefs
  center: Vector3
  radius: number
  sites: Vector3[]
  scaleRings?: boolean
  startIndex?: number
}) {
  const { camera } = useThree()
  const offset = useMemo(() => new Vector3(), [])
  const projected = useMemo(() => new Vector3(), [])

  useEffect(() => () => {
    anchors.current.forEach(element => { if (element) element.style.visibility = 'hidden' })
  }, [anchors])

  useFrame(({ size }) => {
    offset.copy(camera.position).sub(center)
    const zoomedIn = offset.lengthSq() < (radius * 5) ** 2
    for (const [index, site] of sites.entries()) {
      const element = anchors.current[startIndex + index]
      if (!element) continue
      const visibleSide = zoomedIn && offset.dot(site) > site.lengthSq()
      projected.copy(center).addScaledVector(site, 1 + 1 / (site.length() * EARTH_RADIUS_KM)).project(camera)
      const visible = visibleSide && Math.abs(projected.x) < 0.98 && Math.abs(projected.y) < 0.98 && Math.abs(projected.z) < 1
      element.style.visibility = visible ? 'visible' : 'hidden'
      if (!visible) continue
      element.style.left = (projected.x + 1) * size.width / 2 + 'px'
      element.style.top = (1 - projected.y) * size.height / 2 + 'px'
      if (scaleRings) {
        const depth = -projected.copy(center).add(site).applyMatrix4(camera.matrixWorldInverse).z
        const diameter = (12 / EARTH_RADIUS_KM) * camera.projectionMatrix.elements[5] * size.height / (2 * depth)
        element.style.setProperty('--site-ring', Math.max(10, diameter) + 'px')
      }
    }
  })
  return null
}
