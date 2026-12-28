import { KM_PER_AU } from 'astronomy-engine'
import { Vector3 } from 'three'
import type { LazyDataset } from '../lazyDataset'
import { bodyName } from '../missions/BodyMission'
import type { BodyId, EarthPhoto, MoonPhoto } from '../missions/BodyMission'
import solarPhotos from '../missions/solar-photos.json'
import { earthObservationPhotos } from '../missions/earth/earthPhotos'
import { mercuryPhotos } from '../missions/mercury/mercuryPhotos'
import { venusPhotos } from '../missions/venus/venusPhotos'
import { marsPhotos } from '../missions/mars/marsPhotos'
import { jupiterPhotos } from '../missions/jupiter/jupiterPhotos'
import { saturnPhotos } from '../missions/saturn/saturnPhotos'
import { uranusPhotos } from '../missions/uranus/uranusPhotos'
import { neptunePhotos } from '../missions/neptune/neptunePhotos'
import { plutoPhotos } from '../missions/pluto/plutoPhotos'
import type { SurfaceReplayPhoto } from '../missions/surfaceReplay'
import smallBodyMedia from '../missions/smallBodies/small-body-media.json'
import { encounterCenter, encounterPosition, encounterTrackPosition, giantPlanetArchive } from '../missions/giantPlanetTracks'
import { marsTrackArchive, marsTrackPosition } from '../missions/mars/marsTracks'
import { mercuryTrackArchive, mercuryTrackPosition } from '../missions/mercury/mercuryTracks'
import { venusTrackPosition } from '../missions/venus/venusTracks'
import { departurePoint, isPlayable, spacecraftPosition } from '../missions/lunar/LunarHistory'
import { bodyScenePose } from '../scene/bodies/bodyPose'
import { earthLaunchPosition } from '../scene/bodies/earthLaunchPath'
import { jupiterCruiseCraft, jupiterCruiseEphemerides, jupiterCruiseIds, jupiterCruiseOffset, jupiterCruiseSpeed } from '../scene/bodies/jupiterCruiseTrajectory'
import { jupiterMoonIds } from '../scene/bodies/jupiterSystem'
import { marsMoonIds } from '../scene/bodies/marsSystem'
import { neptuneMoonIds } from '../scene/bodies/neptuneSystem'
import { planetOrder } from '../scene/bodies/planets'
import { plutoMoonIds } from '../scene/bodies/plutoSystem'
import { roadsterEphemerides, roadsterName, roadsterOffset } from '../scene/bodies/roadsterTrajectory'
import { saturnMoonIds } from '../scene/bodies/saturnSystem'
import { smallBodyEvents, smallBodyMissions } from '../scene/bodies/smallBodyMissions'
import type { SmallBodyMission, SmallBodyTarget } from '../scene/bodies/smallBodyMissions'
import { smallBodyModels } from '../scene/bodies/smallBodyModels'
import { craftOffset, craftSpeed, smallBodyDataset, targetOffset, targetPhysical, targetRadii, targetSpeed } from '../scene/bodies/smallBodyTrajectory'
import { solarProbeCraft, solarProbeEphemerides, solarProbeIds, solarProbeOffset, solarProbeSpeed } from '../scene/bodies/solarProbeTrajectory'
import { solarSystemAt, sunRadius } from '../scene/bodies/solarSystem'
import type { SolarSystemState } from '../scene/bodies/solarSystem'
import { uranusMoonIds } from '../scene/bodies/uranusSystem'
import { voyagerCraft, voyagerEphemerides, voyagerIds, voyagerMeters, voyagerOffset, voyagerPhotos, voyagerSpeed } from '../scene/bodies/voyagerTrajectory'
import type { Constellation } from '../scene/constellations'
import { exoplanetName, featuredExoplanets } from '../scene/exoplanets'
import type { ExoplanetSystem } from '../scene/exoplanets'
import { GALACTIC_CENTER_LY, LY_AU, galacticCenterDir, ly } from '../scene/galaxy/galaxyScale'
import { nearbyStars } from '../scene/galaxy/nearbyStars'
import { EARTH_RADIUS_KM, geocentricScenePosition, imageCenter, imageFieldArcminutes, skyDirection } from '../scene/skyGeometry'
import type { ImageWcs } from '../scene/skyGeometry'
import type { SurfaceFeature } from '../scene/surfaceFeatures'
import { surfacePosition, surfaceRadiusKm } from '../scene/surfaceGeometry'
import { issPhotos } from '../telescopes/issPhotos'
import { observations, telescopeIds, telescopes } from '../telescopes/observation'
import type { Observation, TelescopeId } from '../telescopes/observation'
import { matchingTelescopeImages, telescopeGalleryImages } from '../telescopes/telescopeGallery'
import type { TelescopeImage } from '../telescopes/telescopeGallery'
import { telescopeTracks } from '../telescopes/TelescopeOrbit'
import type { CurrentView } from './ViewReadout'

export const LIGHT_KM_S = 299_792.458
export const KM_PER_MILE = 1.609344
export const KM_PER_LY = LY_AU * KM_PER_AU
export const SECONDS_PER_YEAR = 365.25 * 86_400

export type ScaleContext = {
  system: SolarSystemState
  epoch: number
  telescopes: Partial<Record<TelescopeId, number[] | null>>
}

export type ScalePlace = {
  position: Vector3 | null
  /** Diameter or longest side, in kilometers. */
  sizeKm?: number
  sizeLabel?: string
  /** Kilometers per second. */
  speed?: number
}

export type ScaleObject = {
  id: string
  name: string
  group: string
  detail?: string
  dataset?: LazyDataset<unknown>
  place: (context: ScaleContext) => ScalePlace
}

const asset = (file: string) => import.meta.env.BASE_URL + file
const km = (scene: number) => scene * EARTH_RADIUS_KM
const fromKm = (distanceKm: number, direction: Vector3) => direction.clone().normalize().multiplyScalar(distanceKm / EARTH_RADIUS_KM)

export function bodyLabel(id: BodyId) {
  return id === 'earth' ? 'Earth' : id === 'moon' ? 'Moon' : id === 'sun' ? 'Sun' : bodyName(id)
}

export function bodyPosition(id: BodyId, system: SolarSystemState) {
  return id === 'sun' ? system.sun : bodyScenePose(id, system)?.position ?? null
}

export function bodyDiameterKm(id: BodyId, system: SolarSystemState) {
  return km(2 * (id === 'sun' ? sunRadius : bodyScenePose(id, system)?.radius ?? 0))
}

const moonFamilies: [string, readonly BodyId[]][] = [
  ['Earth', ['moon']],
  ['Mars', marsMoonIds],
  ['Jupiter', jupiterMoonIds],
  ['Saturn', saturnMoonIds],
  ['Uranus', uranusMoonIds],
  ['Neptune', neptuneMoonIds],
  ['Pluto', plutoMoonIds],
]

function bodyObject(id: BodyId, group: string, detail?: string): ScaleObject {
  return {
    id: 'body:' + id, name: bodyLabel(id), group, detail,
    place: ({ system }) => ({ position: bodyPosition(id, system), sizeKm: bodyDiameterKm(id, system), sizeLabel: 'Diameter' }),
  }
}

function craftObject(id: string, name: string, dataset: LazyDataset<unknown>, meters: number | undefined,
  offset: (epoch: number) => Vector3 | null, speed?: (epoch: number) => number | null): ScaleObject {
  return {
    id: 'craft:' + id, name, group: 'Spacecraft', dataset,
    place: ({ system, epoch }) => ({
      position: offset(epoch)?.add(system.sun) ?? null,
      sizeKm: meters ? meters / 1000 : undefined, sizeLabel: 'Longest side',
      speed: speed?.(epoch) ?? undefined,
    }),
  }
}

function smallBodySize(mission: SmallBodyMission, target: SmallBodyTarget) {
  const physical = targetPhysical(smallBodyDataset(mission.id).get(), target.key, target.extentKm, target.published)
  if (physical.extent || physical.diameter) return { sizeKm: 2 * Math.max(...targetRadii(physical)), sizeLabel: 'Size' }
  const model = smallBodyModels[target.key]
  if (model) return { sizeKm: model.lengthKm, sizeLabel: 'Longest side' }
  if (physical.H) return { sizeKm: 2 * Math.max(...targetRadii(physical)), sizeLabel: 'Estimated size' }
  return {}
}

const targetCounts = new Map<string, number>()
for (const mission of smallBodyMissions) for (const target of mission.targets) {
  targetCounts.set(target.name, (targetCounts.get(target.name) ?? 0) + 1)
}

function smallBodyObjects(mission: SmallBodyMission): ScaleObject[] {
  const dataset = smallBodyDataset(mission.id)
  const craft: ScaleObject[] = mission.object || mission.horizons === null ? [] : [{
    id: 'small:' + mission.id + ':craft', name: mission.name, group: 'Spacecraft', detail: mission.years, dataset,
    place: ({ system, epoch }) => {
      const data = dataset.get()
      return { position: craftOffset(data, epoch)?.add(system.sun) ?? null, speed: craftSpeed(data, epoch) ?? undefined }
    },
  }]
  return [...craft, ...mission.targets.map(target => ({
    id: 'small:' + mission.id + ':' + target.key, name: target.name,
    group: 'Comets, asteroids, and dwarf planets',
    detail: (targetCounts.get(target.name) ?? 0) > 1 && !mission.object ? mission.name + ' mission' : target.kind[0].toUpperCase() + target.kind.slice(1),
    dataset,
    place: ({ system, epoch }: ScaleContext) => {
      const data = dataset.get()
      return { position: targetOffset(data, target.key, epoch)?.add(system.sun) ?? null, speed: targetSpeed(data, target.key, epoch) ?? undefined, ...smallBodySize(mission, target) }
    },
  }))]
}

export function exoplanetObject(system: ExoplanetSystem): ScaleObject {
  return {
    id: 'exo:' + system.id, name: exoplanetName(system), group: 'Exoplanet systems',
    detail: system.ly !== undefined ? formatDistance(system.ly * KM_PER_LY) : undefined,
    place: () => ({
      position: system.ly !== undefined ? skyDirection(system.ra, system.dec).multiplyScalar(system.ly * ly) : null,
      sizeKm: system.starR !== undefined ? km(2 * sunRadius) * system.starR : undefined,
      sizeLabel: 'Star diameter',
    }),
  }
}

export function surfaceObject(feature: SurfaceFeature): ScaleObject {
  return {
    id: 'feature:' + feature.id, name: feature.name, group: 'Surface features',
    detail: bodyLabel(feature.body) + ' · ' + (feature.sizeKm ? formatDistance(feature.sizeKm) + ' across' : feature.kind),
    place: ({ system }) => ({ position: surfacePosition(feature, system), sizeKm: feature.sizeKm, sizeLabel: 'Size' }),
  }
}

function observationObject(observation: Observation): ScaleObject {
  return {
    id: 'obs:' + observation.id, name: observation.name, group: 'Telescope image targets',
    detail: telescopes[observation.telescope].name + ' · ' + formatDistance(observation.distanceLy! * KM_PER_LY),
    place: () => ({ position: imageCenter(observation.wcs).multiplyScalar(observation.distanceLy! * ly) }),
  }
}

function galleryTarget(photo: TelescopeImage) {
  return photo.observation ?? matchingTelescopeImages(photo.target).find(match => match.observation?.distanceLy)?.observation
}

export const scaleObjects: ScaleObject[] = [
  bodyObject('sun', 'Sun and planets'),
  ...planetOrder.map(id => bodyObject(id, 'Sun and planets')),
  ...moonFamilies.flatMap(([parent, ids]) => ids.map(id => bodyObject(id, 'Moons', 'Moon of ' + parent))),
  ...telescopeIds.map(id => ({
    id: 'scope:' + id, name: telescopes[id].name, group: 'Telescopes and ISS', detail: telescopes[id].fullName,
    dataset: id === 'roman' || id === 'iss' ? undefined : telescopeTracks,
    place: ({ telescopes: positions }: ScaleContext) => {
      const position = positions[id]
      return { position: position ? geocentricScenePosition(position) : null, sizeKm: telescopes[id].lengthKm, sizeLabel: 'Longest side' }
    },
  })),
  ...voyagerIds.map(id => craftObject(id, voyagerCraft[id].name, voyagerEphemerides, voyagerMeters, epoch => voyagerOffset(id, epoch), epoch => voyagerSpeed(id, epoch))),
  ...solarProbeIds.map(id => craftObject(id, solarProbeCraft[id].name, solarProbeEphemerides, solarProbeCraft[id].meters, epoch => solarProbeOffset(id, epoch), epoch => solarProbeSpeed(id, epoch))),
  ...jupiterCruiseIds.map(id => craftObject(id, jupiterCruiseCraft[id].name, jupiterCruiseEphemerides, jupiterCruiseCraft[id].meters, epoch => jupiterCruiseOffset(id, epoch), epoch => jupiterCruiseSpeed(id, epoch))),
  craftObject('roadster', roadsterName, roadsterEphemerides, undefined, roadsterOffset),
  ...smallBodyMissions.flatMap(smallBodyObjects),
  ...nearbyStars.map(star => ({
    id: 'star:' + star.name, name: star.name, group: 'Stars and the Milky Way', detail: formatDistance(star.ly * KM_PER_LY),
    place: () => ({ position: skyDirection(star.ra, star.dec).multiplyScalar(star.ly * ly) }),
  })),
  {
    id: 'galactic-center', name: 'Milky Way center', group: 'Stars and the Milky Way', detail: formatDistance(GALACTIC_CENTER_LY * KM_PER_LY),
    place: ({ system }) => ({ position: system.sun.clone().addScaledVector(galacticCenterDir, GALACTIC_CENTER_LY * ly) }),
  },
  ...observations.filter(observation => observation.distanceLy).map(observationObject),
  ...telescopeGalleryImages.flatMap(photo => {
    const target = galleryTarget(photo)
    if (!target?.distanceLy) return []
    return [{ ...observationObject(target), id: 'gallery:' + photo.id, name: photo.title, detail: telescopes[photo.telescope].name + ' · ' + formatDistance(target.distanceLy * KM_PER_LY) }]
  }),
  ...featuredExoplanets.filter(system => system.ly !== undefined).map(exoplanetObject),
]

export const scaleObjectById = new Map(scaleObjects.map(object => [object.id, object]))

export type ScaleFact = { label: string; km: number; note?: string }

export type ScaleImage = {
  id: string
  title: string
  group: string
  detail: string
  src: string
  object?: string
  wcs?: ImageWcs
  distanceKm?: number
  note?: string
  dataset?: LazyDataset<unknown>
  facts?: () => ScaleFact[]
}

const systemCache = new Map<number, SolarSystemState>()
function systemAt(epoch: number) {
  let system = systemCache.get(epoch)
  if (!system) {
    if (systemCache.size > 64) systemCache.clear()
    system = solarSystemAt(new Date(epoch))
    systemCache.set(epoch, system)
  }
  return system
}

function bodyFacts(body: BodyId, epoch: number): ScaleFact[] {
  const system = systemAt(epoch)
  const position = bodyPosition(body, system)
  const name = bodyLabel(body)
  return [
    ...(body !== 'earth' && position ? [{ label: name + ' from Earth on that date', km: km(position.length()) }] : []),
    { label: name + ' diameter', km: bodyDiameterKm(body, system) },
  ]
}

function footprintSpan(photo: SurfaceReplayPhoto, radiusKm: number) {
  const points = photo.footprints.flat().map(([lat, lon]) => skyDirection(lon, lat))
  let widest = 0
  for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) widest = Math.max(widest, points[i].angleTo(points[j]))
  return widest * radiusKm
}

type SurfacePhoto = SurfaceReplayPhoto & { id?: string; file: string; title: string; date: string; mission?: string; altitude?: number }

// Replay geometry that only places a frame in the scene is left out of the measurements.
const surfaceShots = new Set(['mars-viking-first', 'mars-opportunity-eagle', 'mars-crocodile', 'mars-dust-devil-selfie', 'mars-curiosity-mercou',
  'venus-venera-9', 'venus-venera-10', 'venus-venera-13', 'venus-venera-14', 'huygens-titan-surface'])
const illustrativeRange = new Set(['venus-maat', 'pia00107', 'cassini-rings-limb', 'voyager-miranda-mosaic', 'voyager-uranus-ring-plane'])
const fromEarth = new Set(['hubble-uranus-disk', 'webb-uranus-rings', 'hubble-neptune-disk', 'webb-neptune-rings', 'hubble-pluto-system'])
const measuredFootprint = new Set(['mars-candor-dunes', 'mars-valles-landslides', 'mars-olympus-mons', 'mercury-messenger-final', 'venus-maat'])

function surfaceImage(photo: SurfacePhoto, body: BodyId): ScaleImage {
  const key = photo.id ?? photo.file
  const mission = photo.mission ?? 'LRO'
  const epoch = Date.parse(photo.date)
  const note = surfaceShots.has(key) ? 'Taken from the surface. The size of the area in view is not recorded.'
    : illustrativeRange.has(key) && !measuredFootprint.has(key) ? 'The camera distance and the size of the area in view are not recorded.'
    : fromEarth.has(key) ? 'Taken by a telescope near Earth.'
    : undefined
  return {
    id: 'surface:' + photo.file, title: photo.title, group: 'Planet and moon photos', detail: mission + ' · ' + bodyLabel(body),
    src: asset(photo.file), object: 'body:' + body, note,
    facts: () => {
      const facts: ScaleFact[] = []
      const radius = bodyDiameterKm(body, systemAt(epoch)) / 2
      if (!surfaceShots.has(key) && !illustrativeRange.has(key) && !fromEarth.has(key)) {
        facts.push(photo.altitude !== undefined
          ? { label: mission + ' altitude', km: photo.altitude }
          : { label: mission + ' from the center of ' + bodyLabel(body), km: photo.observer[2] })
      }
      if ((body === 'moon' || measuredFootprint.has(key)) && photo.footprints.length) {
        facts.push({ label: 'Approximate area covered, corner to corner', km: footprintSpan(photo, radius) })
      }
      return [...facts, ...bodyFacts(body, epoch)]
    },
  }
}

function earthImage(photo: EarthPhoto): ScaleImage {
  const epoch = Date.parse(photo.date)
  return {
    id: 'earth:' + photo.file, title: photo.title, group: 'Planet and moon photos', detail: (photo.iss ? 'ISS' : 'DSCOVR') + ' · Earth',
    src: asset(photo.file), object: 'body:earth',
    facts: () => [
      photo.iss ? { label: 'ISS altitude', km: photo.iss.altitude } : { label: 'DSCOVR from the center of Earth', km: Math.hypot(...photo.position) },
      ...bodyFacts('earth', epoch),
    ],
  }
}

function observationImage(observation: Observation): ScaleImage {
  const distanceKm = observation.distanceLy ? observation.distanceLy * KM_PER_LY : undefined
  return {
    id: 'obs:' + observation.id, title: observation.name, group: 'Telescope images', detail: telescopes[observation.telescope].name + ' · ' + observation.instrument,
    src: observation.image, object: distanceKm ? 'obs:' + observation.id : undefined,
    wcs: observation.wcs, distanceKm,
    note: observation.approximateFrame ? 'This image has an approximate field of view.'
      : distanceKm ? undefined
      : observation.variedDistance ? 'Objects in this field are at many distances, so only the angle on the sky is measured.'
      : 'No distance is recorded for this target, so only the angle on the sky is measured.',
  }
}

const media = smallBodyMedia as unknown as Record<string, { photos: { id: string; file: string; title: string }[] }>

function smallBodyImages(): ScaleImage[] {
  const seen = new Set<string>()
  return smallBodyEvents.flatMap(event => {
    const mission = smallBodyMissions.find(item => item.id === event.mission)
    if (!mission || !event.media) return []
    const target = mission.targets.find(item => item.key === event.target)
    const dataset = smallBodyDataset(mission.id)
    return event.media.flatMap(id => {
      const photo = media[mission.id]?.photos.find(item => item.id === id)
      const key = mission.id + ':' + id
      if (!photo || seen.has(key)) return []
      seen.add(key)
      const body = ['earth', 'venus', 'mars', 'jupiter', 'sun'].includes(event.frame) ? event.frame as BodyId : null
      if (!target && !body) return []
      return [{
        id: 'small:' + key, title: photo.title, group: 'Comet and asteroid photos', detail: mission.name + ' · ' + event.title,
        src: asset(photo.file), dataset,
        object: target ? 'small:' + mission.id + ':' + target.key : 'body:' + body,
        note: 'Measured at the ' + event.title + ' milestone.',
        facts: () => {
          if (!target) return bodyFacts(body!, event.epoch)
          const system = systemAt(event.epoch)
          const offset = targetOffset(dataset.get(), target.key, event.epoch)
          const size = smallBodySize(mission, target)
          return [
            ...(offset ? [{ label: target.name + ' from Earth', km: km(offset.add(system.sun).length()) }] : []),
            ...(size.sizeKm ? [{ label: target.name + ' ' + size.sizeLabel!.toLowerCase(), km: size.sizeKm }] : []),
          ]
        },
      }]
    })
  })
}

export const scaleImages: ScaleImage[] = [
  ...observations.map(observationImage),
  ...telescopeGalleryImages.map(photo => {
    const target = galleryTarget(photo)
    const distanceKm = target?.distanceLy ? target.distanceLy * KM_PER_LY : undefined
    return {
      id: 'gallery:' + photo.id, title: photo.title, group: 'Telescope gallery', detail: telescopes[photo.telescope].name + ' · ' + photo.band,
      src: photo.image, object: distanceKm ? 'gallery:' + photo.id : undefined, distanceKm,
      note: distanceKm ? 'The distance is for this target. The field of view of this image is not recorded.' : 'No distance or field of view is recorded for this image.',
    }
  }),
  ...solarPhotos.earth.map(earthImage),
  ...issPhotos.map(earthImage),
  ...earthObservationPhotos.map(photo => surfaceImage(photo, 'earth')),
  ...solarPhotos.moon.map((photo: MoonPhoto) => surfaceImage(photo, 'moon')),
  ...mercuryPhotos.map(photo => surfaceImage(photo, 'mercury')),
  ...venusPhotos.map(photo => surfaceImage(photo, 'venus')),
  ...marsPhotos.map(photo => surfaceImage(photo, 'mars')),
  ...[...jupiterPhotos, ...saturnPhotos, ...uranusPhotos, ...neptunePhotos, ...plutoPhotos].map(photo => surfaceImage(photo, photo.body)),
  ...(solarPhotos.sun as { title: string; file: string; date?: string; mission?: string; missionId?: string; wavelength?: string }[]).map(photo => {
    const epoch = photo.date ? Date.parse(photo.date) : NaN
    const orbiter = photo.missionId === 'solar-orbiter' && Number.isFinite(epoch)
    return {
      id: 'sun:' + photo.file, title: photo.title, group: 'Sun photos', detail: photo.mission ?? photo.wavelength ?? 'Sun', src: asset(photo.file), object: 'body:sun',
      dataset: orbiter ? solarProbeEphemerides : undefined,
      facts: () => {
        if (!Number.isFinite(epoch)) return [{ label: 'Sun diameter', km: km(2 * sunRadius) }]
        const offset = orbiter ? solarProbeOffset('solar-orbiter', epoch) : null
        return [...(offset ? [{ label: 'Solar Orbiter from the center of the Sun', km: km(offset.length()) }] : []), ...bodyFacts('sun', epoch)]
      },
    }
  }),
  ...voyagerPhotos.map(photo => {
    const subject = photo.subjects[0]
    const craft = voyagerCraft[photo.craft].name
    return {
      id: 'voyager:' + photo.id, title: photo.title, group: 'Voyager photos', detail: craft + ' · ' + photo.taken,
      src: asset(photo.file), object: 'body:' + subject, dataset: voyagerEphemerides,
      facts: () => {
        const system = systemAt(photo.epoch)
        const position = voyagerOffset(photo.craft, photo.epoch)?.add(system.sun)
        const target = bodyPosition(subject, system)
        return [
          ...(position && target ? [{ label: 'Approximate ' + craft + ' distance to ' + bodyLabel(subject), km: km(position.distanceTo(target)) }] : []),
          ...bodyFacts(subject, photo.epoch),
        ]
      },
    }
  }),
  ...smallBodyImages(),
]

export const scaleImageById = new Map(scaleImages.map(image => [image.id, image]))

export function imageField(wcs: ImageWcs) {
  const [width, height] = imageFieldArcminutes(wcs)
  return { width, height }
}

/** Width on the sky at a given distance. */
export function spanAt(arcminutes: number, distanceKm: number) {
  return 2 * distanceKm * Math.tan(arcminutes / 60 * Math.PI / 360)
}

export function constellationSpan(constellation: Constellation) {
  const points = constellation.lines.flat().map(([ra, dec]) => skyDirection(ra, dec))
  let widest = 0
  for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) widest = Math.max(widest, points[i].angleTo(points[j]))
  return widest * 180 / Math.PI
}

export function surfaceFeatureImage(feature: SurfaceFeature): ScaleImage | null {
  if (!feature.photo) return null
  const body = bodyLabel(feature.body)
  return {
    id: 'feature:' + feature.id, title: feature.photo.title, group: 'Surface feature photos', detail: feature.name + ' · ' + body,
    src: asset(feature.photo.file), object: 'feature:' + feature.id,
    note: 'The size of the area in this photo is not recorded.',
    facts: () => [
      ...(feature.sizeKm ? [{ label: feature.name + ' size', km: feature.sizeKm }] : []),
      { label: body + ' diameter', km: 2 * surfaceRadiusKm(feature.body) },
    ],
  }
}

export type ScaleStart = {
  from: string
  to: string
  extra?: ScaleObject
  image?: string
  ruler?: { km: number; label: string }
  note?: string
  speed?: { label: string; kmPerSecond: number }
}

export type ScaleView = {
  view: CurrentView
  observation: Observation
  smallBodyFocus?: string
  smallBodyEvent?: string | null
  surfaceFeature?: SurfaceFeature | null
  surfaceRuler?: boolean
}

function current(name: string, position: Vector3 | null, dataset?: LazyDataset<unknown>, speed?: number): ScaleObject {
  return { id: 'current', name, group: 'Current view', dataset, place: () => ({ position, speed }) }
}

export function scaleStart({ view, observation, smallBodyFocus, smallBodyEvent, surfaceFeature, surfaceRuler }: ScaleView, system: SolarSystemState): ScaleStart {
  const to = (id: string, from = 'body:earth'): ScaleStart => ({ from, to: id })
  if (surfaceFeature) {
    const extra = surfaceObject(surfaceFeature)
    const body = 'body:' + surfaceFeature.body
    return {
      from: 'body:earth', to: extra.id, extra,
      image: surfaceFeature.photo ? extra.id : scaleImages.find(item => item.object === body)?.id,
      ruler: surfaceRuler && surfaceFeature.sizeKm ? { km: surfaceFeature.sizeKm, label: surfaceFeature.name + ' size' } : undefined,
      note: surfaceFeature.sizeKm ? undefined : 'No size is recorded for ' + surfaceFeature.name + '.',
    }
  }
  const live = (name: string, position: Vector3 | null, from: string, dataset?: LazyDataset<unknown>): ScaleStart =>
    ({ from, to: 'current', extra: current(name, position, dataset) })
  const photo = (file: string, body: BodyId, prefix = 'surface:'): ScaleStart =>
    ({ ...to('body:' + body, body === 'earth' ? 'body:moon' : 'body:earth'), image: prefix + file })

  switch (view.kind) {
    case 'body': return view.id === 'earth' ? to('body:moon') : to('body:' + view.id)
    case 'telescope': return to('scope:' + view.telescope)
    case 'sky': return {
      ...(observation.distanceLy ? to('obs:' + observation.id) : to('scope:' + view.telescope)),
      image: 'obs:' + observation.id,
    }
    case 'earth-photo': return photo(view.photo.file, 'earth', 'earth:')
    case 'earth-observation-photo': return photo(view.photo.file, 'earth')
    case 'moon-photo': return photo(view.photo.file, 'moon')
    case 'mercury-photo': return photo(view.photo.file, 'mercury')
    case 'venus-photo': return photo(view.photo.file, 'venus')
    case 'mars-photo': return photo(view.photo.file, 'mars')
    case 'jupiter-photo': case 'saturn-photo': case 'uranus-photo': case 'neptune-photo': case 'pluto-photo':
      return photo(view.photo.file, view.photo.body)
    case 'system': return to('body:neptune', 'body:sun')
    case 'galaxy': return to('galactic-center', 'body:sun')
    case 'size-compare': return to('body:jupiter')
    case 'constellation': return {
      ...to('star:Proxima Centauri'),
      note: view.constellation.name + ' spans about ' + amount(constellationSpan(view.constellation)) + '° of sky. Its stars sit at many different distances.',
    }
    case 'exoplanet': {
      if (view.system.ly === undefined) return { ...to('star:Proxima Centauri'), note: 'No distance is recorded for ' + exoplanetName(view.system) + '.' }
      const extra = exoplanetObject(view.system)
      return { from: 'body:earth', to: extra.id, extra }
    }
    case 'sky-event': {
      const { event } = view
      const speed = event.speedKmPerSecond ? { label: event.name, kmPerSecond: event.speedKmPerSecond } : undefined
      if (event.distanceKm && event.radiant) {
        return { from: 'body:earth', to: 'current', speed, extra: current(event.name, fromKm(event.distanceKm, skyDirection(event.radiant.ra, event.radiant.dec)), undefined, event.speedKmPerSecond) }
      }
      if (event.bodies.length === 2) {
        const [first, second] = event.bodies
        return first === 'sun' ? to('body:' + second, 'body:sun') : to('body:' + second, 'body:' + first)
      }
      if (event.bodies.length === 1) return to('body:' + event.bodies[0])
      return { ...to('body:moon'), speed, note: 'Meteors from ' + event.name + ' burn up in Earth’s upper atmosphere.' }
    }
    case 'voyager': return to('craft:' + view.id)
    case 'solar-probe': return to('craft:' + view.id, 'body:sun')
    case 'jupiter-cruise': return to('craft:' + view.id)
    case 'roadster': return to('craft:roadster')
    case 'small-body': {
      const { mission } = view
      const event = smallBodyEvents.find(item => item.id === smallBodyEvent)
      const target = mission.targets.find(item => item.key === (event?.target ?? smallBodyFocus)) ?? mission.targets[0]
      const craft = 'small:' + mission.id + ':craft'
      const image = event?.media?.map(id => 'small:' + mission.id + ':' + id).find(id => scaleImageById.has(id))
      const start = scaleObjectById.has(craft) ? to('small:' + mission.id + ':' + target.key, craft) : to('small:' + mission.id + ':' + target.key)
      return { ...start, image }
    }
    case 'roadster-launch': return { ...live('Falcon Heavy', earthLaunchPosition(view.progress), 'body:moon'), note: 'The launch path is illustrated.' }
    case 'mars-flight': return live(view.replay.flight.name, marsTrackPosition(view.replay.flight.id, view.replay.elapsed).add(system.planets.mars.position), 'body:mars', marsTrackArchive)
    case 'mercury-flight': return live(view.replay.flight.name, mercuryTrackPosition(view.replay.flight.id, view.replay.elapsed).add(system.planets.mercury.position), 'body:mercury', mercuryTrackArchive)
    case 'venus-flight': return live(view.replay.flight.name, venusTrackPosition(view.replay.flight.id, view.replay.elapsed).add(system.planets.venus.position), 'body:venus')
    case 'giant-planet-flight': {
      const { flight, elapsed } = view.replay
      return live(flight.name, encounterTrackPosition(flight.id, elapsed).add(encounterPosition(flight.id, system)), 'body:' + encounterCenter(flight.id), giantPlanetArchive)
    }
    case 'lunar-history': {
      const { history } = view
      if (isPlayable(history)) return live(history.mission.name, spacecraftPosition(history, system), 'body:moon')
      if (history.kind === 'departure') return live(history.mission.name, departurePoint(history.departure, system), 'body:moon')
      return to('body:moon')
    }
  }
}

export function amount(value: number) {
  if (value === 0) return '0'
  const digits = Math.abs(value) >= 100 ? 0 : Math.abs(value) >= 10 ? 1 : 2
  if (Math.abs(value) < 0.01) return value.toLocaleString('en-US', { maximumSignificantDigits: 2 })
  return value.toLocaleString('en-US', { maximumFractionDigits: digits })
}

function compact(value: number) {
  const scales: [number, string][] = [[1e6, 'million'], [1e9, 'billion'], [1e12, 'trillion'], [1e15, 'quadrillion']]
  for (let index = 0; index < scales.length; index++) {
    const [scale, word] = scales[index]
    const next = scales[index + 1]
    if (value < scale || (next && value >= next[0])) continue
    // A rounded 1,000 million reads better as 1 billion.
    if (next && Math.round(value / scale) >= 1000) return amount(value / next[0]) + ' ' + next[1]
    return amount(value / scale) + ' ' + word
  }
  if (Math.round(value) >= 1_000_000) return amount(value / 1e6) + ' million'
  return amount(value)
}

export function formatDistance(distanceKm: number) {
  if (distanceKm >= 0.1 * KM_PER_LY) return compact(distanceKm / KM_PER_LY) + ' light-years'
  if (distanceKm >= 0.1 * KM_PER_AU) return amount(distanceKm / KM_PER_AU) + ' AU'
  if (distanceKm < 1 && Math.round(distanceKm * 1000) < 1000) return amount(distanceKm * 1000) + ' m'
  return compact(distanceKm) + ' km'
}

export function distanceDetails(distanceKm: number) {
  const parts = [compact(distanceKm) + ' km', compact(distanceKm / KM_PER_MILE) + ' mi']
  if (distanceKm >= 0.001 * KM_PER_AU) parts.push(compact(distanceKm / KM_PER_AU) + ' AU')
  if (distanceKm >= 0.001 * KM_PER_LY) parts.push(compact(distanceKm / KM_PER_LY) + ' light-years')
  return parts.join(' · ')
}

export function formatDuration(seconds: number) {
  if (seconds < 0.001 && Math.round(seconds * 1e6) < 1000) return amount(seconds * 1e6) + ' microseconds'
  if (seconds < 1 && Math.round(seconds * 1000) < 1000) return amount(seconds * 1000) + ' milliseconds'
  if (seconds < 60 && Math.round(seconds) < 60) return amount(seconds) + ' seconds'
  if (seconds < 3600 && Math.round(seconds) < 3600) {
    const whole = Math.round(seconds)
    return Math.floor(whole / 60) + ' min ' + whole % 60 + ' s'
  }
  if (seconds < 86_400 && Math.round(seconds / 60) < 1440) {
    const minutes = Math.round(seconds / 60)
    return Math.floor(minutes / 60) + ' h ' + minutes % 60 + ' min'
  }
  if (seconds < SECONDS_PER_YEAR && seconds / 86_400 < 364.5) {
    const days = amount(seconds / 86_400)
    return days + (days === '1' ? ' day' : ' days')
  }
  const years = compact(seconds / SECONDS_PER_YEAR)
  return years + (years === '1' ? ' year' : ' years')
}

export const lightTime = (distanceKm: number) => formatDuration(distanceKm / LIGHT_KM_S)

export function formatAngle(arcminutes: number) {
  if (arcminutes >= 60) return amount(arcminutes / 60) + '°'
  if (arcminutes >= 1) return amount(arcminutes) + ' arcmin'
  return amount(arcminutes * 60) + ' arcsec'
}

export function formatSpeed(kmPerSecond: number) {
  if (kmPerSecond >= 1) return amount(kmPerSecond) + ' km/s'
  return amount(kmPerSecond * 3600) + ' km/h'
}

export const travelSpeeds = [
  { id: 'walk', label: 'Walking', kmPerSecond: 5 / 3600 },
  { id: 'car', label: 'Car', kmPerSecond: 100 / 3600 },
  { id: 'plane', label: 'Airliner', kmPerSecond: 900 / 3600 },
  { id: 'sound', label: 'Speed of sound', kmPerSecond: 0.343 },
  { id: 'iss', label: 'ISS orbit', kmPerSecond: 7.66 },
  { id: 'voyager', label: 'Voyager 1', kmPerSecond: 17 },
  { id: 'parker', label: 'Parker Solar Probe at its fastest', kmPerSecond: 192 },
  { id: 'tenth', label: '10% of light speed', kmPerSecond: LIGHT_KM_S / 10 },
  { id: 'light', label: 'Light', kmPerSecond: LIGHT_KM_S },
]
