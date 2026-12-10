import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { apolloMissions } from './lunarMissions'
import type { LunarMission } from './lunarMissions'
import { siteDirection } from './LunarHistory'
import { moonRadius } from '../../scene/bodies/solarSystem'
import type { SolarSystemState } from '../../scene/bodies/solarSystem'
import { EARTH_RADIUS_KM } from '../../scene/skyGeometry'

export const lunarLandings = apolloMissions.flatMap(mission =>
  mission.landing ? [{ mission, site: mission.landing }] : [],
)

type SiteMarkerRefs = RefObject<(HTMLButtonElement | null)[]>

export function LunarSiteButtons({ anchors, onOpen }: {
  anchors: SiteMarkerRefs
  onOpen: (mission: LunarMission) => void
}) {
  return lunarLandings.map(({ mission, site }, index) => (
    <button
      key={mission.id}
      type="button"
      className="lunar-site-marker"
      aria-label={mission.name + ': ' + site.name}
      ref={element => { anchors.current[index] = element }}
      onClick={() => onOpen(mission)}
    >
      <span aria-hidden="true">{mission.name} - {site.name}</span>
    </button>
  ))
}

export function LunarSiteProjection({ system, anchors }: { system: SolarSystemState; anchors: SiteMarkerRefs }) {
  const directions = useMemo(() => lunarLandings.map(({ site }) => siteDirection(site, system)), [system])
  const { camera } = useThree()
  const offset = useMemo(() => new Vector3(), [])
  const projected = useMemo(() => new Vector3(), [])

  useEffect(() => () => {
    anchors.current.forEach(element => { if (element) element.style.visibility = 'hidden' })
  }, [anchors])

  useFrame(({ size }) => {
    offset.copy(camera.position).sub(system.moon)
    const zoomedIn = offset.lengthSq() < (moonRadius * 5) ** 2
    for (const [index, direction] of directions.entries()) {
      const element = anchors.current[index]
      if (!element) continue
      const visibleSide = zoomedIn && offset.dot(direction) > moonRadius
      projected.copy(system.moon).addScaledVector(direction, moonRadius + 1 / EARTH_RADIUS_KM).project(camera)
      const visible = visibleSide && Math.abs(projected.x) < 0.98 && Math.abs(projected.y) < 0.98 && Math.abs(projected.z) < 1
      element.style.visibility = visible ? 'visible' : 'hidden'
      if (!visible) continue
      element.style.left = (projected.x + 1) * size.width / 2 + 'px'
      element.style.top = (1 - projected.y) * size.height / 2 + 'px'
      const depth = -projected.copy(system.moon).addScaledVector(direction, moonRadius)
        .applyMatrix4(camera.matrixWorldInverse).z
      const diameter = (12 / EARTH_RADIUS_KM) * camera.projectionMatrix.elements[5] * size.height / (2 * depth)
      element.style.setProperty('--site-ring', Math.max(10, diameter) + 'px')
    }
  })
  return null
}
