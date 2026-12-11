import { useMemo } from 'react'
import { apolloMissions } from './lunarMissions'
import { roboticLunarMissions } from './roboticLunarMissions'
import type { LunarMission } from './lunarMissions'
import { siteDirection } from './LunarHistory'
import { moonRadius } from '../../scene/bodies/solarSystem'
import type { SolarSystemState } from '../../scene/bodies/solarSystem'
import { LandingSiteButton, LandingSiteProjection } from '../LandingSites'
import type { SiteMarkerRefs } from '../LandingSites'

export const lunarLandings = [...apolloMissions, ...roboticLunarMissions].flatMap(mission =>
  mission.landing ? [{ mission, site: mission.landing }] : [],
)

export function LunarSiteButtons({ anchors, onOpen }: {
  anchors: SiteMarkerRefs
  onOpen: (mission: LunarMission) => void
}) {
  return lunarLandings.map(({ mission, site }, index) => (
    <LandingSiteButton key={mission.id} anchors={anchors} index={index}
      mission={mission.name} site={site.name} onOpen={() => onOpen(mission)} />
  ))
}

export function LunarSiteProjection({ system, anchors }: { system: SolarSystemState; anchors: SiteMarkerRefs }) {
  const sites = useMemo(() => lunarLandings.map(({ site }) => siteDirection(site, system).multiplyScalar(moonRadius)), [system])
  return <LandingSiteProjection anchors={anchors} center={system.moon} radius={moonRadius} sites={sites} scaleRings />
}
