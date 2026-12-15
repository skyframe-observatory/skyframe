import { useMemo } from 'react'
import { LandingSiteButton, LandingSiteProjection } from './LandingSites'
import type { SiteMarkerRefs } from './LandingSites'
import { innerPlanetIds, innerPlanetMissions } from './innerPlanetMissions'
import type { InnerPlanetId } from './innerPlanetMissions'
import { planetRadius } from '../scene/bodies/planets'
import type { SolarSystemState } from '../scene/bodies/solarSystem'
import { skyDirection } from '../scene/skyGeometry'

const sites = innerPlanetIds.flatMap(body =>
  innerPlanetMissions[body].flatMap(mission => mission.site ? [{ body, mission, site: mission.site }] : []))

export function innerPlanetSiteOffset(body: InnerPlanetId | 'jupiter' | 'saturn', site: readonly [longitude: number, latitude: number], system: SolarSystemState) {
  return skyDirection(...site).multiplyScalar(planetRadius(body)).applyQuaternion(system.planets[body].rotation)
}

export function InnerPlanetSiteButtons({ anchors, onOpen }: {
  anchors: SiteMarkerRefs
  onOpen: (body: InnerPlanetId, missionId: string) => void
}) {
  return sites.map(({ body, mission, site }, index) => (
    <LandingSiteButton key={body + mission.id} anchors={anchors} index={index}
      mission={mission.name} site={site.label} onOpen={() => onOpen(body, mission.id)} />
  ))
}

export function InnerPlanetSiteProjection({ body, system, anchors }: {
  body: InnerPlanetId
  system: SolarSystemState
  anchors: SiteMarkerRefs
}) {
  const offsets = useMemo(() => sites.filter(entry => entry.body === body)
    .map(({ site }) => innerPlanetSiteOffset(body, site.coordinates, system)), [body, system])
  return <LandingSiteProjection anchors={anchors} center={system.planets[body].position}
    radius={planetRadius(body)} sites={offsets} startIndex={sites.findIndex(entry => entry.body === body)} />
}
