import type { MarsOverlay } from '../scene/bodies/MarsObjects'
import type { GiantPlanetFlight } from './giantPlanetTracks'
import { innerPlanetMissions } from './innerPlanetMissions'
import type { InnerPlanetId, InnerPlanetMission, InnerPlanetSite, MercuryEncounter, VenusEncounter } from './innerPlanetMissions'
import { jupiterMissions } from './jupiter/jupiterMissions'
import type { LunarHistory } from './lunar/LunarHistory'
import { marsMissions, missionSurvey } from './mars/marsMissions'
import type { MarsMission } from './mars/marsMissions'
import { ingenuityPath } from './mars/ingenuityFlights'
import type { MarsFlight } from './mars/marsTracks'
import type { MarsPhoto } from './mars/marsPhotos'
import type { MercuryFlight } from './mercury/mercuryTracks'
import type { MercuryPhoto } from './mercury/mercuryPhotos'
import { neptuneEncounters } from './neptune/neptuneMissions'
import { plutoEncounters } from './pluto/plutoMissions'
import { saturnMissions } from './saturn/saturnMissions'
import { uranusEncounters } from './uranus/uranusMissions'
import type { VenusFlight } from './venus/venusTracks'
import type { VenusPhoto } from './venus/venusPhotos'
import { giantPlanetFlightLabel, marsFlightLabel, replayLabel, withNumberedActionLabels } from './replayLabels'

export type MissionBannerAction =
  | { id: string; label: string; title?: string; type: 'mars-flight'; flight: MarsFlight }
  | { id: string; label: string; title?: string; type: 'mars-focus'; overlay: MarsOverlay }
  | { id: string; label: string; title?: string; type: 'mars-photo'; photo: MarsPhoto }
  | { id: string; label: string; title?: string; type: 'mercury-flight'; flight: MercuryFlight }
  | { id: string; label: string; title?: string; type: 'venus-flight'; flight: VenusFlight }
  | { id: string; label: string; title?: string; type: 'giant-flight'; flight: GiantPlanetFlight }
  | { id: string; label: string; title?: string; type: 'inner-site'; body: InnerPlanetId; site: InnerPlanetSite }
  | { id: string; label: string; title?: string; type: 'mercury-photo'; photo: MercuryPhoto }
  | { id: string; label: string; title?: string; type: 'venus-photo'; photo: VenusPhoto }
  | { id: string; label: string; title?: string; type: 'huygens-site' }
  | { id: string; label: string; title?: string; type: 'lunar-view'; view: LunarHistory }

export type MissionBannerContext = {
  marsFlight?: MarsFlight | null
  mercuryFlight?: MercuryFlight | null
  venusFlight?: VenusFlight | null
  giantFlight?: GiantPlanetFlight | null
  marsPhoto?: MarsPhoto | null
  mercuryPhoto?: MercuryPhoto | null
  venusPhoto?: VenusPhoto | null
  marsOverlay?: MarsOverlay | null
  lunarHistory?: LunarHistory | null
  focusedInner?: { body: InnerPlanetId; missionId: string } | null
  focusedHuygens?: boolean
}

function marsMissionMatch(overlayName: string, mission: MarsMission) {
  return overlayName === mission.name
    || overlayName === mission.landing?.name
    || overlayName.startsWith(mission.name + ' ')
    || overlayName.startsWith(mission.name + ' ·')
    || overlayName.startsWith(mission.name + ' waypoint')
}

function findMarsMission(context: MissionBannerContext): MarsMission | undefined {
  if (context.marsPhoto) {
    const photo = context.marsPhoto
    const bySurface = marsMissions.find(mission => mission.surfacePhotos?.some(item => item.id === photo.id))
    if (bySurface) return bySurface
  }
  if (context.marsFlight) {
    const flight = context.marsFlight
    return marsMissions.find(mission => mission.flight?.id === flight.id || mission.name === flight.name)
  }
  if (context.marsOverlay) {
    const name = context.marsOverlay.name
    return marsMissions.find(mission => marsMissionMatch(name, mission))
  }
}

function marsActions(mission: MarsMission): MissionBannerAction[] {
  const actions: MissionBannerAction[] = []
  const { landing, flight } = mission
  const survey = missionSurvey(mission)
  if (flight) {
    actions.push({
      id: 'mars-flight-' + flight.id,
      label: marsFlightLabel(flight.kind),
      title: flight.label,
      type: 'mars-flight',
      flight: { ...flight, name: mission.name },
    })
  }
  if (landing) {
    actions.push({
      id: 'mars-landing-' + mission.name,
      label: 'View landing site',
      title: landing.name,
      type: 'mars-focus',
      overlay: { name: landing.name, site: landing.site, route: survey?.route },
    })
  }
  if (mission.name === 'Ingenuity' && ingenuityPath.length) {
    const site = ingenuityPath[ingenuityPath.length - 1]
    actions.push({
      id: 'mars-ingenuity-path',
      label: 'Show Ingenuity flight path',
      type: 'mars-focus',
      overlay: { name: mission.name, site, route: [ingenuityPath], showLocator: true },
    })
  }
  if (survey) {
    actions.push({
      id: 'mars-traverse-' + mission.name,
      label: 'Show rover and traverse',
      type: 'mars-focus',
      overlay: {
        name: mission.name + ' · Sol ' + survey.latestSol,
        site: survey.latestSite,
        route: survey.route,
        showLocator: true,
      },
    })
  }
  for (const photo of mission.surfacePhotos ?? []) {
    actions.push({
      id: 'mars-photo-' + photo.id,
      label: 'Replay spacecraft viewpoint',
      title: photo.title,
      type: 'mars-photo',
      photo,
    })
  }
  for (const picture of mission.pictures ?? []) {
    const waypoint = picture.sol !== undefined ? survey?.photoSites[picture.sol] : undefined
    if (!waypoint) continue
    actions.push({
      id: 'mars-waypoint-' + mission.name + '-' + picture.id,
      label: waypoint.sol === picture.sol ? 'View same-sol waypoint' : 'View nearby waypoint / Sol ' + waypoint.sol,
      title: picture.title,
      type: 'mars-focus',
      overlay: {
        name: mission.name + ' waypoint / Sol ' + waypoint.sol,
        site: waypoint.site,
        route: survey?.route,
        showLocator: true,
      },
    })
  }
  return actions
}

function findInnerMission(context: MissionBannerContext): { body: InnerPlanetId; mission: InnerPlanetMission } | undefined {
  for (const body of ['mercury', 'venus'] as const) {
    const missions = innerPlanetMissions[body]
    if (body === 'mercury' && context.mercuryPhoto) {
      const photo = context.mercuryPhoto
      const mission = missions.find(entry => entry.surfacePhotos?.some(item => item.id === photo.id))
      if (mission) return { body, mission }
    }
    if (body === 'venus' && context.venusPhoto) {
      const photo = context.venusPhoto
      const mission = missions.find(entry => entry.surfacePhotos?.some(item => item.id === photo.id))
      if (mission) return { body, mission }
    }
    if (body === 'mercury' && context.mercuryFlight) {
      const flight = context.mercuryFlight
      const mission = missions.find(entry =>
        entry.name === flight.name
        || entry.encounters?.some(encounter => encounter.id === flight.id)
        || entry.flight?.id === flight.id)
      if (mission) return { body, mission }
    }
    if (body === 'venus' && context.venusFlight) {
      const flight = context.venusFlight
      const mission = missions.find(entry =>
        entry.name === flight.name
        || entry.encounters?.some(encounter => encounter.id === flight.id))
      if (mission) return { body, mission }
    }
  }
  if (context.focusedInner) {
    const { body, missionId } = context.focusedInner
    const mission = innerPlanetMissions[body].find(entry => entry.id === missionId || body + '-' + entry.id === missionId)
    if (mission) return { body, mission }
  }
}

function innerActions(body: InnerPlanetId, mission: InnerPlanetMission): MissionBannerAction[] {
  const actions: MissionBannerAction[] = []
  if (mission.site) {
    actions.push({
      id: 'inner-site-' + body + '-' + mission.id,
      label: 'View ' + mission.site.label.toLowerCase(),
      type: 'inner-site',
      body,
      site: mission.site,
    })
  }
  const encounters = mission.encounters ?? (mission.flight ? [mission.flight] : [])
  for (const encounter of encounters) {
    if (body === 'mercury') {
      const mercury = encounter as MercuryEncounter
      actions.push({
        id: 'mercury-flight-' + mercury.id,
        label: replayLabel(mercury.kind),
        title: mercury.label,
        type: 'mercury-flight',
        flight: { ...mercury, name: mission.name },
      })
    } else {
      const venus = encounter as VenusEncounter
      actions.push({
        id: 'venus-flight-' + venus.id,
        label: replayLabel(venus.kind),
        title: venus.label,
        type: 'venus-flight',
        flight: { ...venus, name: mission.name },
      })
    }
  }
  for (const photo of mission.surfacePhotos ?? []) {
    if (body === 'mercury') {
      actions.push({
        id: 'mercury-photo-' + photo.id,
        label: 'Replay spacecraft viewpoint',
        title: photo.title,
        type: 'mercury-photo',
        photo: photo as MercuryPhoto,
      })
    } else {
      actions.push({
        id: 'venus-photo-' + photo.id,
        label: 'Replay spacecraft viewpoint',
        title: photo.title,
        type: 'venus-photo',
        photo: photo as VenusPhoto,
      })
    }
  }
  return actions
}

function giantActionsFromFlight(flight: GiantPlanetFlight): MissionBannerAction[] {
  const saturn = saturnMissions.find(mission =>
    mission.name === flight.name || mission.encounters.some(encounter => encounter.id === flight.id))
  if (saturn) {
    const actions: MissionBannerAction[] = []
    if (saturn.id === 'huygens') {
      actions.push({ id: 'huygens-site', label: 'View Huygens landing site', type: 'huygens-site' })
    }
    for (const encounter of saturn.encounters) {
      actions.push({
        id: 'giant-flight-' + encounter.id,
        label: giantPlanetFlightLabel(encounter.kind),
        title: encounter.label,
        type: 'giant-flight',
        flight: { ...encounter, name: saturn.name },
      })
    }
    return actions
  }

  const jupiter = jupiterMissions.find(mission =>
    mission.name === flight.name || mission.flight?.id === flight.id)
  if (jupiter?.flight) {
    return [{
      id: 'giant-flight-' + jupiter.flight.id,
      label: jupiter.flight.kind === 'orbit' ? 'Replay orbit' : 'Replay flyby',
      title: jupiter.flight.label,
      type: 'giant-flight',
      flight: { ...jupiter.flight, name: jupiter.name },
    }]
  }

  for (const { name, encounters } of [
    { name: 'Voyager 2', encounters: uranusEncounters },
    { name: 'Voyager 2', encounters: neptuneEncounters },
    { name: 'New Horizons', encounters: plutoEncounters },
  ] as const) {
    if (!encounters.some(encounter => encounter.id === flight.id)) continue
    return encounters.map(encounter => ({
      id: 'giant-flight-' + encounter.id,
      label: 'Replay flyby' as const,
      title: encounter.label,
      type: 'giant-flight' as const,
      flight: { id: encounter.id, label: encounter.label, name, kind: 'flyby' as const },
    }))
  }

  return [{
    id: 'giant-flight-' + flight.id,
    label: giantPlanetFlightLabel(flight.kind),
    title: flight.label,
    type: 'giant-flight',
    flight,
  }]
}

function lunarActions(history: LunarHistory): MissionBannerAction[] {
  const { mission } = history
  const actions: MissionBannerAction[] = []

  if (history.kind === 'track') {
    const active = history.follow !== false
    actions.push({
      id: 'lunar-fit-' + mission.id,
      label: active ? 'Fit flight path' : 'View recorded flight path',
      type: 'lunar-view',
      view: { ...history, follow: false, focusMoon: false },
    })
    actions.push({
      id: 'lunar-closest-' + mission.id,
      label: 'Zoom to closest approach',
      type: 'lunar-view',
      view: { kind: 'track', mission, track: history.track, index: history.track.nearestMoon, focusMoon: true },
    })
  }

  const { departure, landing } = mission
  if (departure) {
    actions.push({
      id: 'lunar-departure-' + mission.id,
      label: 'Earth departure',
      type: 'lunar-view',
      view: { kind: 'departure', mission, departure, epoch: Date.parse(departure.date) },
    })
  }
  if (mission.reference) {
    actions.push({
      id: 'lunar-arrival-' + mission.id,
      label: mission.id === 'apollo-13' ? 'Lunar flyby' : 'Arrival at Moon',
      type: 'lunar-view',
      view: {
        kind: 'phase',
        mission,
        phase: mission.id === 'apollo-13' ? 'Lunar flyby' : 'Arrival at Moon',
        epoch: Date.parse(mission.reference),
      },
    })
  }
  if (mission.returnBurn) {
    actions.push({
      id: 'lunar-return-' + mission.id,
      label: 'Return burn',
      type: 'lunar-view',
      view: { kind: 'phase', mission, phase: 'Return burn', epoch: Date.parse(mission.returnBurn) },
    })
  }
  if (landing) {
    actions.push({
      id: 'lunar-site-' + mission.id,
      label: 'Zoom to landing site',
      title: landing.name,
      type: 'lunar-view',
      view: { kind: 'site', mission, site: landing, epoch: Date.parse(landing.date) },
    })
  }
  if (mission.polar) {
    actions.push({
      id: 'lunar-polar-' + mission.id,
      label: 'Explore south pole region',
      type: 'lunar-view',
      view: { kind: 'polar', mission, epoch: Date.now() },
    })
  }
  return actions
}

/** Mission-tab action buttons for the mission/image currently in view. */
export function missionBannerActions(context: MissionBannerContext): MissionBannerAction[] {
  const mars = findMarsMission(context)
  if (mars) return withNumberedActionLabels(marsActions(mars))

  const inner = findInnerMission(context)
  if (inner) return withNumberedActionLabels(innerActions(inner.body, inner.mission))

  if (context.focusedHuygens || context.giantFlight) {
    if (context.focusedHuygens && !context.giantFlight) {
      const huygens = saturnMissions.find(mission => mission.id === 'huygens')
      const actions: MissionBannerAction[] = [
        { id: 'huygens-site', label: 'View Huygens landing site', type: 'huygens-site' },
      ]
      if (huygens) {
        for (const encounter of huygens.encounters) {
          actions.push({
            id: 'giant-flight-' + encounter.id,
            label: giantPlanetFlightLabel(encounter.kind),
            title: encounter.label,
            type: 'giant-flight',
            flight: { ...encounter, name: huygens.name },
          })
        }
      }
      return withNumberedActionLabels(actions)
    }
    if (context.giantFlight) return withNumberedActionLabels(giantActionsFromFlight(context.giantFlight))
  }

  if (context.lunarHistory) return withNumberedActionLabels(lunarActions(context.lunarHistory))

  return []
}
