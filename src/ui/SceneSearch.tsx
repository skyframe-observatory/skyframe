import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { bodyName } from '../missions/BodyMission'
import { roadsterName } from '../scene/bodies/roadsterTrajectory'
import { voyagerCraft, voyagerIds } from '../scene/bodies/voyagerTrajectory'
import type { VoyagerId } from '../scene/bodies/voyagerTrajectory'
import { solarProbeCraft, solarProbeIds } from '../scene/bodies/solarProbeTrajectory'
import type { SolarProbeId } from '../scene/bodies/solarProbeTrajectory'
import { jupiterCruiseCraft, jupiterCruiseIds } from '../scene/bodies/jupiterCruiseTrajectory'
import type { JupiterCruiseId } from '../scene/bodies/jupiterCruiseTrajectory'
import { smallBodyMissions } from '../scene/bodies/smallBodyMissions'
import type { SmallBodyMissionId } from '../scene/bodies/smallBodyMissions'
import type { BodyId, EarthPhoto, MoonPhoto } from '../missions/BodyMission'
import { roboticLunarMissions } from '../missions/lunar/roboticLunarMissions'
import { apolloMissions, artemisMissions } from '../missions/lunar/lunarMissions'
import type { LunarMission } from '../missions/lunar/lunarMissions'
import { issPhotos } from '../telescopes/issPhotos'
import { issCrewPhotos } from '../telescopes/issCrewPhotos'
import type { IssCrewPhoto } from '../telescopes/issCrewPhotos'
import { telescopeGalleryImages } from '../telescopes/telescopeGallery'
import type { TelescopeImage } from '../telescopes/telescopeGallery'
import { observations, telescopeIds, telescopes } from '../telescopes/observation'
import type { Observation, TelescopeId } from '../telescopes/observation'
import { marsMissions } from '../missions/mars/marsMissions'
import type { MarsMission, MarsPicture } from '../missions/mars/marsMissions'
import { plutoMissions } from "../missions/pluto/plutoMissions"
import { plutoMoonIds } from "../scene/bodies/plutoSystem"
import { neptuneMissions } from "../missions/neptune/neptuneMissions"
import { neptuneMoonIds } from "../scene/bodies/neptuneSystem"
import { uranusMissions } from "../missions/uranus/uranusMissions"
import { uranusMoonIds } from "../scene/bodies/uranusSystem"
import { saturnMissions } from '../missions/saturn/saturnMissions'
import { saturnMoonIds } from '../scene/bodies/saturnSystem'
import { jupiterMissions } from '../missions/jupiter/jupiterMissions'
import { jupiterPhotos } from '../missions/jupiter/jupiterPhotos'
import type { JupiterPhoto } from '../missions/jupiter/jupiterPhotos'
import { saturnPhotos } from '../missions/saturn/saturnPhotos'
import type { SaturnPhoto } from '../missions/saturn/saturnPhotos'
import { uranusPhotos } from '../missions/uranus/uranusPhotos'
import type { UranusPhoto } from '../missions/uranus/uranusPhotos'
import { neptunePhotos } from '../missions/neptune/neptunePhotos'
import type { NeptunePhoto } from '../missions/neptune/neptunePhotos'
import { plutoPhotos } from '../missions/pluto/plutoPhotos'
import type { PlutoPhoto } from '../missions/pluto/plutoPhotos'
import { mercuryPhotos } from '../missions/mercury/mercuryPhotos'
import type { MercuryPhoto } from '../missions/mercury/mercuryPhotos'
import { earthObservationPhotoById, earthObservationPhotos } from '../missions/earth/earthPhotos'
import type { EarthObservationPhoto } from '../missions/earth/earthPhotos'
import { venusPhotos } from '../missions/venus/venusPhotos'
import type { VenusPhoto } from '../missions/venus/venusPhotos'
import { marsPhotos, marsPhotoById } from '../missions/mars/marsPhotos'
import type { MarsPhoto } from '../missions/mars/marsPhotos'
import { jupiterMoonIds } from '../scene/bodies/jupiterSystem'
import { marsMoonIds } from '../scene/bodies/marsSystem'
import { planetIds } from '../scene/bodies/planets'
import type { PlanetId } from '../scene/bodies/planets'
import { innerMissionKey, innerPlanetIds, innerPlanetMissions } from '../missions/innerPlanetMissions'
import type { InnerPlanetId } from '../missions/innerPlanetMissions'
import { missionMilestoneGroups, missionMilestoneKey } from '../missions/MissionMilestoneCatalog'
import closeups from '../missions/planet-closeups.json'
import photos from '../missions/solar-photos.json'
import moonGallery from '../missions/moon-selected-photos.json'
import { constellations } from '../scene/constellations'
import { exoplanetName, featuredExoplanets, planetCount } from '../scene/exoplanets'
import type { ExoplanetSystem } from '../scene/exoplanets'
import { formatSkyEventDay, skyEventCatalog } from '../scene/skyEvents'
import type { SkyEvent } from '../scene/skyEvents'
import { surfaceCatalog, surfaceSummary } from '../scene/surfaceFeatures'
import type { SurfaceFeature } from '../scene/surfaceFeatures'
import { useDataset } from '../lazyDataset'

export type SearchTarget =
  | { kind: 'body'; body: BodyId }
  | { kind: 'roadster' }
  | { kind: 'voyager'; id: VoyagerId }
  | { kind: 'solar-probe'; id: SolarProbeId }
  | { kind: 'jupiter-cruise'; id: JupiterCruiseId }
  | { kind: 'small-body'; id: SmallBodyMissionId; moon?: string }
  | { kind: 'telescope'; telescope: TelescopeId }
  | { kind: 'observation'; observation: Observation }
  | { kind: 'telescope-image'; photo: TelescopeImage }
  | { kind: 'iss-crew-photo'; photo: IssCrewPhoto }
  | { kind: 'moon-photo'; photo: MoonPhoto }
  | { kind: 'jupiter-photo'; photo: JupiterPhoto }
  | { kind: 'saturn-photo'; photo: SaturnPhoto }
  | { kind: 'uranus-photo'; photo: UranusPhoto }
  | { kind: 'neptune-photo'; photo: NeptunePhoto }
  | { kind: 'pluto-photo'; photo: PlutoPhoto }
  | { kind: 'mercury-photo'; photo: MercuryPhoto }
  | { kind: 'venus-photo'; photo: VenusPhoto }
  | { kind: 'mars-frame'; photo: MarsPhoto }
  | { kind: 'earth-observation-photo'; photo: EarthObservationPhoto }
  | { kind: 'earth-photo'; photo: EarthPhoto }
  | { kind: 'sun-photo'; photoId: string }
  | { kind: 'closeup'; body: PlanetId | 'earth' | 'moon' | 'io' | 'ganymede' | 'europa'; photoId: string }
  | { kind: 'mars-mission'; mission: MarsMission; photo?: MarsPicture }
  | { kind: 'lunar-mission'; mission: LunarMission }
  | { kind: 'inner-planet-mission'; body: InnerPlanetId; missionId: string }
  | { kind: 'mission-milestone'; body: BodyId; missionId: string }
  | { kind: 'exoplanet'; system: ExoplanetSystem }
  | { kind: 'sky-event'; event: SkyEvent }
  | { kind: 'surface-feature'; feature: SurfaceFeature }

type Result<T = SearchTarget> = {
  id: string; title: string; context: string; keywords?: string; target: T; searchOnly?: boolean
}

const bodies: BodyId[] = ['earth', 'moon', 'sun', ...planetIds, ...marsMoonIds, ...jupiterMoonIds, ...saturnMoonIds, ...uranusMoonIds, ...neptuneMoonIds, ...plutoMoonIds]
const galleryBodies = ['earth', ...planetIds] as const
function exoplanetResult<T>(system: ExoplanetSystem, target: T): Result<T> {
  return {
    id: 'exoplanet-' + system.id, title: exoplanetName(system), context: 'Exoplanet system · ' + planetCount(system),
    keywords: ['exoplanets', system.id, ...system.planets.map(planet => planet.n)].join(' '),
    target,
  }
}

const results: Result[] = [
  { id: 'roadster', title: roadsterName, context: 'Falcon Heavy demonstration flight', keywords: 'Starman SpaceX Elon Musk 2018', target: { kind: 'roadster' } },
  ...voyagerIds.map(id => ({
    id, title: voyagerCraft[id].name, context: 'Interstellar spacecraft',
    keywords: 'NASA JPL deep space probe Grand Tour Pale Blue Dot',
    target: { kind: 'voyager' as const, id },
  })),
  ...solarProbeIds.map(id => ({
    id, title: solarProbeCraft[id].name, context: 'Solar spacecraft',
    keywords: id === 'parker'
      ? 'NASA corona Sun heat shield perihelion Venus flyby solar wind Eugene Parker closest approach'
      : 'ESA NASA Sun poles heliosphere perihelion Venus flyby inclination high latitude',
    target: { kind: 'solar-probe' as const, id },
  })),
  ...jupiterCruiseIds.map(id => ({
    id, title: jupiterCruiseCraft[id].name, context: 'Jupiter spacecraft',
    keywords: id === 'europa-clipper'
      ? 'NASA Europa Clipper Jupiter Europa ice ocean Falcon Heavy Mars Earth flyby gravity assist'
      : 'ESA JUICE Juice Jupiter Icy Moons Explorer Ganymede Callisto Europa Venus Earth Moon flyby',
    target: { kind: 'jupiter-cruise' as const, id },
  })),
  ...smallBodyMissions.map(mission => ({
    id: mission.id, title: mission.name, context: mission.kind === 'dwarf' ? 'Dwarf planet' : mission.object ? (mission.kind === 'comet' ? 'Famous comet' : 'Famous asteroid') : mission.kind === 'asteroid' ? 'Asteroid mission' : mission.kind === 'comet' ? 'Comet mission' : 'Comet and asteroid mission',
    keywords: [mission.agency, mission.tagline, ...mission.targets.map(target => target.name)].join(' ') + (mission.kind === 'dwarf' ? ' dwarf planet plutoid trans-neptunian kuiper belt orbit moon' : mission.object ? ' asteroid comet small body famous interstellar meteor shower flyby' : ' asteroid comet small body flyby landing sample return impact'),
    target: { kind: 'small-body' as const, id: mission.id },
  })),
  ...smallBodyMissions.flatMap(mission => mission.targets.filter(target => target.kind === 'moon').map(moon => ({
    id: mission.id + '-' + moon.key, title: moon.name, context: 'Moon of ' + mission.name,
    keywords: mission.name + ' dwarf planet moon' + (moon.key === 'hiiaka' ? ' Hiiaka' : ''),
    target: { kind: 'small-body' as const, id: mission.id, moon: moon.key },
  }))),
  ...bodies.map(body => ({ id: body, title: bodyName(body), context: 'Mission overview', target: { kind: 'body' as const, body } })),
  ...bodies.flatMap(body => missionMilestoneGroups(body).flatMap(group => group.entries.map(mission => {
    const id = missionMilestoneKey(body, group.key, mission.id)
    return {
      id, title: mission.name, context: bodyName(body) + ' / ' + group.title,
      keywords: mission.agency + ' ' + mission.milestone + ' ' + mission.description,
      target: { kind: 'mission-milestone' as const, body, missionId: id },
    }
  }))),
  ...innerPlanetIds.flatMap(body => innerPlanetMissions[body].map(mission => {
    const id = innerMissionKey(body, mission.id)
    return {
      id, title: mission.name, context: bodyName(body) + ' mission',
      keywords: mission.agency + ' ' + (mission.year ?? '') + ' ' + mission.group,
      target: { kind: 'inner-planet-mission' as const, body, missionId: id },
    }
  })),
  ...saturnMissions.map(mission => ({
    id: "saturn-mission-" + mission.id, title: mission.name, context: "Saturn mission",
    keywords: mission.agency + " " + mission.description,
    target: { kind: "mission-milestone" as const, body: "saturn" as const, missionId: mission.id },
  })),
  ...uranusMissions.map(mission => ({
    id: "uranus-mission-" + mission.id, title: mission.name, context: "Uranus mission",
    keywords: mission.agency + " " + mission.description,
    target: { kind: "mission-milestone" as const, body: "uranus" as const, missionId: mission.id },
  })),
  ...neptuneMissions.map(mission => ({
    id: "neptune-mission-" + mission.id, title: mission.name, context: "Neptune mission",
    keywords: mission.agency + " " + mission.description,
    target: { kind: "mission-milestone" as const, body: "neptune" as const, missionId: mission.id },
  })),
  ...plutoMissions.map(mission => ({
    id: "pluto-mission-" + mission.id, title: mission.name, context: "Pluto mission",
    keywords: mission.agency + " " + mission.description,
    target: { kind: "mission-milestone" as const, body: "pluto" as const, missionId: mission.id },
  })),
  ...jupiterMissions.map(mission => ({
    id: 'jupiter-mission-' + mission.id, title: mission.name, context: 'Jupiter mission',
    keywords: mission.agency + ' ' + mission.kind + ' ' + mission.description,
    target: { kind: 'mission-milestone' as const, body: 'jupiter' as const, missionId: mission.id },
  })),
  ...jupiterPhotos.map(photo => ({
    id: photo.id, title: photo.title, context: photo.mission + ' · Photo replay',
    keywords: bodyName(photo.body) + ' ' + photo.instrument,
    target: { kind: 'jupiter-photo' as const, photo },
  })),
  ...saturnPhotos.map(photo => ({
    id: photo.id, title: photo.title, context: photo.mission + ' · Photo replay',
    keywords: bodyName(photo.body) + ' ' + photo.instrument,
    target: { kind: 'saturn-photo' as const, photo },
  })),
  ...uranusPhotos.map(photo => ({
    id: photo.id, title: photo.title, context: photo.mission + ' · Photo replay',
    keywords: bodyName(photo.body) + ' ' + photo.instrument,
    target: { kind: 'uranus-photo' as const, photo },
  })),
  ...neptunePhotos.map(photo => ({
    id: photo.id, title: photo.title, context: photo.mission + ' · Photo replay',
    keywords: bodyName(photo.body) + ' ' + photo.instrument,
    target: { kind: 'neptune-photo' as const, photo },
  })),
  ...plutoPhotos.map(photo => ({
    id: photo.id, title: photo.title, context: photo.mission + ' · Photo replay',
    keywords: bodyName(photo.body) + ' ' + photo.instrument,
    target: { kind: 'pluto-photo' as const, photo },
  })),
  ...earthObservationPhotos.map(photo => ({
    id: 'earth-frame-' + photo.id, title: photo.title, context: 'Earth · Observation replay',
    keywords: photo.mission + ' ' + photo.instrument + ' Landsat Terra MODIS VIIRS',
    target: { kind: 'earth-observation-photo' as const, photo },
  })),
  ...mercuryPhotos.map(photo => ({
    id: 'mercury-frame-' + photo.id, title: photo.title, context: 'Mercury · Photo replay',
    keywords: photo.mission, target: { kind: 'mercury-photo' as const, photo },
  })),
  ...venusPhotos.map(photo => ({
    id: 'venus-frame-' + photo.id, title: photo.title, context: 'Venus · Photo replay',
    keywords: photo.mission, target: { kind: 'venus-photo' as const, photo },
  })),
  ...marsPhotos.map(photo => ({
    id: 'mars-frame-' + photo.id, title: photo.title, context: 'Mars · Photo replay',
    keywords: photo.mission + ' ' + photo.caption, target: { kind: 'mars-frame' as const, photo },
  })),
  ...marsMissions.flatMap((mission): Result[] => [
    { id: 'mars-mission-' + mission.name, title: mission.name, context: 'Mars mission', keywords: mission.agency + ' ' + mission.description + ' ' + (mission.landing?.name ?? '') + ' ' + (mission.sites?.map(site => site.name).join(' ') ?? ''), target: { kind: 'mars-mission', mission } },
    ...(mission.sites ?? []).map(site => {
      const framed = site.photoId ? marsPhotoById[site.photoId] : undefined
      return {
        id: 'mars-site-' + mission.name + '-' + site.name,
        title: site.name,
        context: framed ? 'Mars · Photo replay' : 'Mars · ' + mission.name,
        keywords: 'volcano landmark Olympus Mons Tharsis ' + (site.photoId ?? ''),
        target: framed
          ? { kind: 'mars-frame' as const, photo: framed }
          : { kind: 'mars-mission' as const, mission },
      }
    }),
    ...(mission.pictures ?? []).filter(photo => !Object.hasOwn(marsPhotoById, photo.id)).map(photo => ({
      id: 'mars-photo-' + photo.id, title: photo.title, context: 'Mars / ' + mission.name,
      target: { kind: 'mars-mission' as const, mission, photo },
    })),
  ]),
  ...telescopeIds.map(telescope => ({
    id: telescope, title: telescopes[telescope].fullName, context: telescope === 'iss' ? 'Space station mission' : 'Telescope mission',
    keywords: telescope === 'webb' ? 'JWST' : telescope === 'hubble' ? 'HST' : telescope === 'roman' ? 'RST' : telescope === 'spitzer' ? 'SIRTF SST infrared' : telescope === 'gaia' ? 'ESA DPAC astrometry Milky Way' : telescope === 'kepler' ? 'K2 exoplanet transit NASA' : telescopes[telescope].name,
    target: { kind: 'telescope' as const, telescope },
  })),
  ...[...apolloMissions, ...artemisMissions, ...roboticLunarMissions].flatMap((mission): Result[] => {
    const target = { kind: 'lunar-mission' as const, mission }
    return [
      { id: mission.id, title: mission.name, context: 'Moon mission', keywords: mission.id + ' ' + mission.status + ' ' + mission.description, target },
      ...(mission.image ? [{ id: mission.id + '-image', title: mission.image.alt, context: mission.name + ' image', keywords: mission.image.caption, target }] : []),
      ...(mission.landing ? [{ id: mission.id + '-site', title: mission.landing.name, context: mission.name + ' landing site image', keywords: 'Moon LRO', target }] : []),
    ]
  }),
  ...telescopeGalleryImages.map(photo => ({
    id: photo.id, title: photo.title, context: telescopes[photo.telescope].name + ' image', keywords: photo.caption + ' ' + photo.band,
    target: { kind: 'telescope-image' as const, photo },
  })),
  ...observations.map(observation => ({
    id: observation.id, title: observation.name, context: telescopes[observation.telescope].name + ' observation', keywords: observation.description,
    target: { kind: 'observation' as const, observation },
  })),
  ...photos.moon.map(photo => ({ id: photo.file, title: photo.title, context: 'Moon photo replay', keywords: photo.alt, target: { kind: 'moon-photo' as const, photo } })),
  ...issPhotos.map(photo => ({ id: photo.file, title: photo.title, context: 'ISS photo replay', keywords: photo.alt + ' ' + photo.file + ' International Space Station', target: { kind: 'earth-photo' as const, photo } })),
  ...issCrewPhotos.map(photo => ({ id: photo.id, title: photo.title, context: 'ISS crew photo', keywords: photo.caption + ' ' + photo.credit + ' International Space Station', target: { kind: 'iss-crew-photo' as const, photo } })),
  ...photos.earth.map(photo => ({ id: photo.file, title: photo.title, context: 'Earth photo replay', keywords: 'DSCOVR EPIC ' + photo.alt + ' ' + photo.date + ' ' + photo.epic.archiveId, target: { kind: 'earth-photo' as const, photo } })),
  ...photos.sun.map(photo => ({
    id: photo.file, title: photo.title, context: 'Sun photo',
    keywords: [photo.alt, photo.mission ?? 'SDO', photo.instrument, photo.wavelength, photo.caption].filter(Boolean).join(' '),
    target: { kind: 'sun-photo' as const, photoId: photo.file },
  })),
  ...moonGallery.map(photo => ({
    id: photo.id, title: photo.title, context: 'Moon / ' + photo.mission, keywords: photo.caption,
    target: { kind: 'closeup' as const, body: 'moon' as const, photoId: photo.id },
  })),
  ...galleryBodies.flatMap(body => closeups[body]
    .filter(photo => body !== 'earth' || !Object.hasOwn(earthObservationPhotoById, photo.id))
    .map(photo => ({
      id: photo.id, title: photo.title, context: bodyName(body) + ' / ' + photo.mission, keywords: photo.caption + ' ' + photo.alt,
      target: { kind: 'closeup' as const, body, photoId: photo.id },
    }))),
  ...(['io', 'ganymede', 'europa'] as const).flatMap(body => closeups[body].map(photo => ({
    id: photo.id, title: photo.title, context: bodyName(body) + ' / ' + photo.mission, keywords: photo.caption + ' ' + photo.alt,
    target: { kind: 'closeup' as const, body, photoId: photo.id },
  }))),
  ...featuredExoplanets.map(system => exoplanetResult<SearchTarget>(system, { kind: 'exoplanet', system })),
]

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim()
}

function skyEventResult<T>(event: SkyEvent, target: T): Result<T> {
  return {
    id: 'sky-event-' + event.id, title: event.name, context: 'Sky event · ' + formatSkyEventDay(event.time),
    keywords: 'sky event ' + event.summary, target, searchOnly: true,
  }
}

export default function SceneSearch({ onSelect }: { onSelect: (target: SearchTarget) => void }) {
  const [opened, setOpened] = useState(false)
  const skyEvents = useDataset(skyEventCatalog, opened)
  const surfaces = useDataset(surfaceCatalog, opened)
  const items = useMemo(() => {
    const places = surfaces?.features.filter(feature => feature.highlight && !feature.landed)
      .map(feature => surfaceResult<SearchTarget>(feature, { kind: 'surface-feature', feature })) ?? []
    if (!skyEvents) return places.length ? [...results, ...places] : results
    const now = Date.now()
    const seen = new Map<string, number>()
    const upcoming = skyEvents.filter(event => {
      if (!event.highlight || event.time < now) return false
      const count = seen.get(event.name) ?? 0
      seen.set(event.name, count + 1)
      return count < 2
    })
    return [...results, ...places, ...upcoming.map(event => skyEventResult<SearchTarget>(event, { kind: 'sky-event', event }))]
  }, [skyEvents, surfaces])
  return <SearchDialog items={items} onSelect={onSelect} title="Search missions and images"
    inputLabel="Mission or image name" emptyMessage="No matching missions or images." shortcut onOpen={() => setOpened(true)} />
}

function surfaceResult<T>(feature: SurfaceFeature, target: T): Result<T> {
  return {
    id: 'surface-' + feature.id, title: feature.name,
    context: (feature.body === 'moon' ? 'Moon' : bodyName(feature.body)) + ' · ' + surfaceSummary(feature),
    keywords: 'surface feature ' + feature.type, target, searchOnly: true,
  }
}

export function SurfaceFeatureSearch({ features, onSelect }: { features: readonly SurfaceFeature[]; onSelect: (feature: SurfaceFeature) => void }) {
  const items = useMemo(() => [...features].sort((a, b) => b.rank - a.rank)
    .map((feature, index) => ({ ...surfaceResult(feature, feature), searchOnly: index >= 20 })), [features])
  return <SearchDialog items={items} onSelect={onSelect} title="Search surface features"
    inputLabel="Place, world, or type" emptyMessage="No matching surface features." limit={100} />
}

export function SkyEventSearch({ events, onSelect }: { events: readonly SkyEvent[]; onSelect: (event: SkyEvent) => void }) {
  const items = useMemo(() => {
    const now = Date.now()
    const upcoming = events.filter(event => event.time >= now)
    const past = events.filter(event => event.time < now).reverse()
    return [...upcoming, ...past].map((event, index) => ({ ...skyEventResult(event, event), searchOnly: index >= 20 }))
  }, [events])
  return <SearchDialog items={items} onSelect={onSelect} title="Search sky events"
    inputLabel="Event name or year" emptyMessage="No matching sky events." limit={100} />
}

const constellationResults: Result<string>[] = constellations.flatMap(item => [
  { id: item.id, title: item.name, context: 'Constellation', keywords: item.id, target: item.id },
  ...item.stars.map(star => ({
    id: item.id + '-' + star,
    title: star,
    context: 'Connected star · ' + item.name,
    target: item.id,
    searchOnly: true,
  })),
])

export function ExoplanetSearch({ systems, onSelect }: { systems: readonly ExoplanetSystem[]; onSelect: (system: ExoplanetSystem) => void }) {
  const items = useMemo(() => systems.map(system => ({
    ...exoplanetResult(system, system),
    searchOnly: !system.note,
  })), [systems])
  return <SearchDialog items={items} onSelect={onSelect} title="Search exoplanets"
    inputLabel="Star or planet name" emptyMessage="No matching exoplanet systems." limit={100} />
}

export function ConstellationSearch({ onSelect }: { onSelect: (id: string) => void }) {
  return <SearchDialog items={constellationResults} onSelect={onSelect} title="Search constellations"
    inputLabel="Constellation or star name" emptyMessage="No matching constellations or stars." />
}

function SearchDialog<T>({ items, onSelect, title, inputLabel, emptyMessage, shortcut = false, limit, onOpen }: {
  items: Result<T>[]; onSelect: (target: T) => void; title: string; inputLabel: string; emptyMessage: string; shortcut?: boolean; limit?: number; onOpen?: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const input = useRef<HTMLInputElement>(null)
  const resultList = useRef<HTMLDivElement>(null)

  const open = () => {
    onOpen?.()
    dialog.current?.showModal()
    input.current?.focus()
  }

  useEffect(() => {
    if (!shortcut) return
    const onShortcut = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]')) return
      if (document.querySelector('dialog[open]')) return
      event.preventDefault()
      open()
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [shortcut])

  const [query, setQuery] = useState('')
  const words = normalize(query).split(' ').filter(Boolean)
  const matches = words.length ? items.filter(item => {
    const text = normalize([item.title, item.context, item.keywords].join(' '))
    return words.every(word => text.includes(word))
  }) : items.filter(item => !item.searchOnly)
  const titleQuery = normalize(query)
  const ranked = [...matches].sort((left, right) => {
    const score = (item: Result<T>) => {
      const title = normalize(item.title)
      return title === titleQuery ? 0 : title.startsWith(titleQuery) ? 1 : title.includes(titleQuery) ? 2 : 3
    }
    return score(left) - score(right)
  }).slice(0, limit)

  return <>
    <button type="button" className="quiet scene-search-toggle" data-tour={shortcut ? 'search' : undefined} aria-label={title}
      title={shortcut ? title + ' (/)' : title} aria-haspopup="dialog" aria-keyshortcuts={shortcut ? '/' : undefined} onClick={open}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="10.5" cy="10.5" r="5.5" />
        <path d="m15 15 5 5" strokeLinecap="round" />
      </svg>
    </button>
    <dialog ref={dialog} className="scene-search-dialog" aria-labelledby={titleId}
      onKeyDown={event => {
        if (event.key === 'Escape') event.stopPropagation()
        const buttons = Array.from(resultList.current?.querySelectorAll('button') ?? [])
        if (!buttons.length) return
        if (event.key === 'Enter' && event.target === input.current) {
          event.preventDefault()
          buttons[0].click()
          return
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        const index = buttons.findIndex(button => button === event.target)
        if (index === -1 && event.target !== input.current) return
        event.preventDefault()
        if (event.key === 'ArrowUp' && index === 0) input.current?.focus()
        else if (event.key === 'ArrowUp') buttons[index < 0 ? buttons.length - 1 : index - 1].focus()
        else buttons[Math.min(buttons.length - 1, index + 1)].focus()
      }}>
      <header className="help-header">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="quiet" onClick={() => dialog.current?.close()}>Close</button>
      </header>
      <label className="help-search">
        {inputLabel}
        <input ref={input} type="search" value={query} onChange={event => setQuery(event.currentTarget.value)} />
      </label>
      <div ref={resultList} className="scene-search-results">
        {ranked.length ? ranked.map(item => (
          <button type="button" className="quiet scene-search-result" key={item.id} onClick={() => {
            dialog.current?.close()
            onSelect(item.target)
          }}>
            <strong>{item.title}</strong><small>{item.context}</small>
          </button>
        )) : <p role="status">{emptyMessage}</p>}
      </div>
    </dialog>
  </>
}
