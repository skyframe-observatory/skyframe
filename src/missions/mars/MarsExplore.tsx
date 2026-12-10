import { useMemo } from 'react'
import { LandingSiteButton, LandingSiteProjection } from '../LandingSites'
import type { SiteMarkerRefs } from '../LandingSites'
import { marsSurfacePoint } from '../../scene/bodies/marsSystem'
import { planetRadius } from '../../scene/bodies/planets'
import type { SolarSystemState } from '../../scene/bodies/solarSystem'
import { marsMissions } from './marsMissions'
import type { MarsMission } from './marsMissions'

// The helicopter and rover arrived together. Use the rover's mission for the shared marker.
const landings = marsMissions.flatMap((mission, index) => {
  const landing = mission.landing
  if (!landing || marsMissions.slice(0, index).some(previous =>
    previous.landing?.site[0] === landing.site[0] && previous.landing.site[1] === landing.site[1])) return []
  return [{ mission, landing }]
})

export function MarsSiteButtons({ anchors, onOpen }: {
  anchors: SiteMarkerRefs
  onOpen: (mission: MarsMission) => void
}) {
  return landings.map(({ mission, landing }, index) => (
    <LandingSiteButton key={mission.name} anchors={anchors} index={index}
      mission={mission.name} site={landing.name} onOpen={() => onOpen(mission)} />
  ))
}

export function MarsSiteProjection({ system, anchors }: { system: SolarSystemState; anchors: SiteMarkerRefs }) {
  const { position, rotation } = system.planets.mars
  const sites = useMemo(() => landings.map(({ landing }) => marsSurfacePoint(landing.site).applyQuaternion(rotation)), [rotation])
  return <LandingSiteProjection anchors={anchors} center={position} radius={planetRadius('mars')} sites={sites} />
}
