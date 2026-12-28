import type { CurrentView } from './ViewReadout'
import { telescopes, trajectorySource } from '../telescopes/observation'
import { voyagerCraft, voyagerIds } from '../scene/bodies/voyagerTrajectory'
import { roadsterMissionSource } from '../scene/bodies/roadsterTrajectory'
import { solarProbeCraft } from '../scene/bodies/solarProbeTrajectory'
import { jupiterCruiseCraft } from '../scene/bodies/jupiterCruiseTrajectory'
import { bodyName } from '../missions/BodyMission'
import { historyViewLabel } from '../missions/lunar/LunarHistory'
import { galileanMoons, isJupiterMoonId } from '../scene/bodies/jupiterSystem'
import { isSaturnMoonId, saturnMoonModelSource } from '../scene/bodies/saturnSystem'
import { isMarsMoonId } from '../scene/bodies/marsSystem'
import { isUranusMoonId } from '../scene/bodies/uranusSystem'
import { isNeptuneMoonId } from '../scene/bodies/neptuneSystem'
import { isPlutoMoonId } from '../scene/bodies/plutoSystem'
import { innerPlanetMissions } from '../missions/innerPlanetMissions'
import { marsMissions } from '../missions/mars/marsMissions'
import { saturnMissions } from '../missions/saturn/saturnMissions'
import { encounterPlanet } from '../missions/giantPlanetTracks'
import { constellationSource } from '../scene/constellations'
import { exoplanetName, exoplanetUrl } from '../scene/exoplanets'

const horizons = { label: 'Trajectory · JPL Horizons', url: trajectorySource }
const moonElements = { label: 'Moon orbits · JPL', url: 'https://ssd.jpl.nasa.gov/sats/elem/' }
const solarTextures = { label: 'Surface texture · Solar System Scope', url: 'https://www.solarsystemscope.com/textures/' }
const celestia = { label: 'Surface composite · Celestia', url: 'https://github.com/CelestiaProject/CelestiaContent#readme' }
const launchReplay = { label: 'Falcon Heavy flight history · NASA', url: roadsterMissionSource }
const voyagerModel = { label: 'Voyager 3D model · NASA', url: voyagerCraft['voyager-1'].model }

export function viewLabel(view: CurrentView): string {
  switch (view.kind) {
    case 'body': return view.label ?? bodyName(view.id)
    case 'system': return 'Solar system'
    case 'galaxy': return 'Galaxy View'
    case 'size-compare': return 'Planet sizes'
    case 'constellation': return view.constellation.name
    case 'exoplanet': return exoplanetName(view.system)
    case 'sky-event': return view.event.name
    case 'telescope':
    case 'voyager':
    case 'solar-probe':
    case 'jupiter-cruise':
    case 'small-body':
    case 'roadster': return view.label
    case 'sky': return telescopes[view.telescope].name + ' viewpoint'
    case 'earth-photo': return view.photo.iss ? 'ISS viewpoint' : 'DSCOVR viewpoint'
    case 'earth-observation-photo': return view.photo.mission + ' viewpoint'
    case 'moon-photo': return 'Lunar Reconnaissance Orbiter viewpoint'
    case 'mars-photo':
    case 'jupiter-photo':
    case 'saturn-photo':
    case 'uranus-photo':
    case 'neptune-photo':
    case 'pluto-photo':
    case 'mercury-photo':
    case 'venus-photo': return view.photo.mission + ' viewpoint'
    case 'roadster-launch': return 'Falcon Heavy launch'
    case 'lunar-history': return view.history.mission.name + ' · ' + historyViewLabel(view.history)
    case 'mars-flight':
    case 'mercury-flight':
    case 'venus-flight':
    case 'giant-planet-flight': return view.replay.flight.name
  }
}

export function viewSources(view: CurrentView): { label: string; url: string }[] {
  switch (view.kind) {
    case 'constellation': return [{ label: 'Sky figures · d3-celestial', url: constellationSource }]
    case 'exoplanet': return [{ label: 'Planet data · NASA Exoplanet Archive', url: exoplanetUrl(view.system) }]
    case 'sky-event': return [{ label: 'Sky event · ' + view.event.source.label, url: view.event.source.url }]
    case 'telescope':
      return [{ label: '3D model source', url: telescopes[view.telescope].modelSource },
        view.telescope === 'iss' ? { label: 'Station data · NASA/JSC', url: 'https://www.nasa.gov/general/spaceflight-nasa-gov-has-been-retired/' } : horizons]
    case 'voyager':
      return [{ label: 'Voyager 3D model · NASA', url: voyagerCraft[view.id].model }, horizons]
    case 'solar-probe': {
      const craft: { name: string; agency: string; model?: string; missionSource: string } = solarProbeCraft[view.id]
      return [craft.model ? { label: craft.name + ' 3D model · ' + (view.id === 'solar-orbiter' ? 'ESA SciFleet' : 'NASA'), url: craft.model } : { label: craft.name + ' mission · ' + craft.agency, url: craft.missionSource }, horizons]
    }
    case 'jupiter-cruise': {
      const craft: { name: string; agency: string; model?: string; missionSource: string } = jupiterCruiseCraft[view.id]
      return [craft.model ? { label: craft.name + ' 3D model · ' + (view.id === 'juice' ? 'ESA' : 'NASA'), url: craft.model } : { label: craft.name + ' mission · ' + craft.agency, url: craft.missionSource }, horizons]
    }
    case 'small-body':
      return [{ label: view.mission.object ? view.mission.name : view.mission.name + ' mission · ' + view.mission.agency, url: view.mission.sources[0].url }, horizons]
    case 'roadster':
      return [horizons, launchReplay]
    case 'roadster-launch':
      return [launchReplay]
    case 'sky':
      return [{ label: 'Observation source', url: view.source }, horizons]
    case 'earth-photo':
      return [{ label: view.photo.iss ? 'Astronaut photo · NASA/JSC' : 'DSCOVR photo · NASA EPIC', url: view.photo.source }]
    case 'earth-observation-photo':
      return [{ label: 'Observation source', url: view.photo.source }]
    case 'moon-photo':
      return [{ label: 'Observation source · LROC', url: view.photo.source }]
    case 'mars-photo':
    case 'jupiter-photo':
    case 'saturn-photo':
    case 'uranus-photo':
    case 'neptune-photo':
    case 'pluto-photo':
    case 'mercury-photo':
    case 'venus-photo':
      return [{ label: 'Observation source', url: view.photo.source }]
    case 'mars-flight': {
      const mission = marsMissions.find(item => item.flight?.id === view.replay.flight.id)
      return mission ? [{ label: 'Mission source', url: mission.source }, horizons] : [horizons]
    }
    case 'mercury-flight':
    case 'venus-flight': {
      const planet = view.kind === 'venus-flight' ? 'venus' : 'mercury'
      const { id } = view.replay.flight
      const mission = innerPlanetMissions[planet].find(item => item.flight?.id === id || item.encounters?.some(pass => pass.id === id))
      if (!mission) return [horizons]
      const encounter = mission.encounters?.find(pass => pass.id === id)
      const source = { label: 'Encounter source', url: encounter?.source ?? mission.source }
      return mission.model ? [source, mission.model] : [source]
    }
    case 'giant-planet-flight': {
      const { id } = view.replay.flight
      if (voyagerIds.some(craft => id.includes(craft))) return [voyagerModel, horizons]
      if (id.startsWith('pioneer')) return [{ label: 'Pioneer 3D model · NASA', url: 'https://science.nasa.gov/3d-resources/pioneer/' }, horizons]
      if (encounterPlanet(id) === 'saturn') {
        const mission = saturnMissions.find(item => item.encounters.some(pass => pass.id === id))
        if (mission) return [{ label: 'Mission source', url: mission.source }, ...(mission.model ? [mission.model] : [])]
      }
      const slug = id === 'juno' ? 'juno' : id.includes('cassini') ? 'cassini' : 'new-horizons'
      return [{ label: 'Probe model · NASA', url: `https://science.nasa.gov/resource/${slug}-3d-model/` }, horizons]
    }
    case 'lunar-history': {
      const sources = [{ label: 'Mission source', url: view.history.mission.source }]
      if (view.history.mission.id.startsWith('artemis')) {
        sources.push({ label: 'Orion capsule model · NASA', url: 'https://science.nasa.gov/3d-resources/orion-capsule/' })
      }
      if (view.history.mission.id.startsWith('apollo')) {
        sources.push({ label: 'Apollo lunar module · NASA', url: 'https://science.nasa.gov/3d-resources/apollo-lunar-module/' })
      }
      return sources
    }
    case 'system':
      return [{ label: 'Solar System · NASA', url: 'https://science.nasa.gov/solar-system/' }]
    case 'galaxy':
      return [{ label: 'Milky Way · NASA', url: 'https://science.nasa.gov/universe/galaxies/' }]
    case 'size-compare':
      return [
        { label: 'Planetary sizes · NASA', url: 'https://science.nasa.gov/solar-system/' },
        { label: 'Physical parameters · JPL', url: 'https://ssd.jpl.nasa.gov/planets/phys_par.html' },
      ]
    case 'body': {
      const { id } = view
      if (isJupiterMoonId(id)) return [{ label: 'Moon model · NASA', url: galileanMoons[id].model }, moonElements]
      if (isSaturnMoonId(id)) return [{ label: 'Moon model source', url: saturnMoonModelSource(id) }, moonElements]
      if (isMarsMoonId(id)) return [{ label: 'Moon model · NASA', url: `https://science.nasa.gov/resource/${id}-mars-moon-3d-model/` }, moonElements]
      if (isUranusMoonId(id)) return id === 'puck' ? [moonElements] : [{ label: 'Voyager surface maps · NASA/JPL', url: 'https://maps.jpl.nasa.gov/tmaps/uranus.html' }, moonElements]
      if (id === 'triton' || id === 'charon') return [{ label: 'Moon model · NASA', url: `https://science.nasa.gov/resource/${id}-3d-model/` }, moonElements]
      if (isNeptuneMoonId(id) || isPlutoMoonId(id)) return [moonElements]
      if (id === 'earth') return [{ label: 'Earth imagery · NASA Blue Marble', url: 'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/' }]
      if (id === 'moon') return [{ label: 'Moon color and elevation · NASA SVS', url: 'https://svs.gsfc.nasa.gov/4720/' }]
      if (id === 'pluto' || id === 'uranus' || id === 'neptune') return [celestia]
      return [solarTextures]
    }
  }
}

