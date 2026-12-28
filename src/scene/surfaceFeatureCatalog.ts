import { bodyName } from '../missions/BodyMission'
import { innerPlanetIds, innerPlanetMissions } from '../missions/innerPlanetMissions'
import { apolloMissions, landingPhotos, landingSource } from '../missions/lunar/lunarMissions'
import type { LunarMission } from '../missions/lunar/lunarMissions'
import { roboticLunarMissions } from '../missions/lunar/roboticLunarMissions'
import { marsMissions } from '../missions/mars/marsMissions'
import moonGallery from '../missions/moon-selected-photos.json'
import closeups from '../missions/planet-closeups.json'
import { huygensLanding } from './bodies/saturnSystem'
import { saturnMissions } from '../missions/saturn/saturnMissions'
import { saturnPhotos } from '../missions/saturn/saturnPhotos'
import data from './surface-features.json'
import { surfaceFeatureNotes } from './surfaceFeatureNotes'
import type { SurfaceCatalog, SurfaceFeature, SurfacePhoto } from './surfaceFeatures'
import { formatSurfaceSize } from './surfaceFeatures'
import { surfaceBodies } from './surfaceGeometry'
import type { SurfaceBody } from './surfaceGeometry'

type Row = [id: number, name: string, type: number, lat: number, lon: number, sizeKm: number, origin: string, year: number, links: number]
type File = { types: string[]; bodies: Record<SurfaceBody, Row[]>; photos: Record<string, [string, string, string]> }
const file = data as unknown as File

const kinds: Record<string, [string, string]> = {
  'Albedo Feature': ['Albedo feature', 'a region that stands out by its brightness'],
  'Arcus': ['Arc', 'an arc-shaped feature'],
  'Astronaut-named features': ['Apollo landmark', 'a landmark named by Apollo astronauts'],
  'Catena': ['Crater chain', 'a chain of craters'],
  'Cavus': ['Hollow', 'a steep-sided hollow'],
  'Chaos': ['Chaotic terrain', 'a region of broken, jumbled terrain'],
  'Chasma': ['Canyon', 'a deep, steep-sided canyon'],
  'Collis': ['Hills', 'a group of small hills'],
  'Corona': ['Corona', 'an oval feature ringed by ridges and grooves'],
  'Crater': ['Crater', 'a crater'],
  'Dorsum': ['Ridge', 'a ridge'],
  'Eruptive center': ['Volcano', 'an active volcanic center'],
  'Facula': ['Bright spot', 'a bright spot'],
  'Farrum': ['Pancake dome', 'a flat, pancake-shaped volcanic dome'],
  'Flexus': ['Scalloped ridge', 'a low, curving ridge with a scalloped pattern'],
  'Fluctus': ['Flow', 'a flow of volcanic material'],
  'Flumen': ['River channel', 'a channel that may carry liquid'],
  'Fossa': ['Trough', 'a long, narrow trough'],
  'Fretum': ['Strait', 'a strait connecting two bodies of liquid'],
  'Insula': ['Island', 'an island'],
  'Labes': ['Landslide', 'a landslide deposit'],
  'Labyrinthus': ['Valley maze', 'a maze of intersecting valleys'],
  'Lacuna': ['Dry lake bed', 'an irregular depression that looks like a dry lake bed'],
  'Lacus': ['Lake', 'a small plain or lake'],
  'Large ringed feature': ['Ringed feature', 'a large ringed feature'],
  'Linea': ['Line', 'a long, narrow marking'],
  'Lingula': ['Tongue', 'a tongue-shaped extension of a plateau'],
  'Macula': ['Dark spot', 'a dark spot'],
  'Mare': ['Sea', 'a broad plain or sea'],
  'Mensa': ['Mesa', 'a flat-topped plateau with steep sides'],
  'Mons': ['Mountain', 'a mountain or mountain range'],
  'Oceanus': ['Ocean', 'a very large dark plain'],
  'Palus': ['Marsh', 'a small plain'],
  'Patera': ['Patera', 'an irregular or shallow crater, often volcanic'],
  'Planitia': ['Plain', 'a low plain'],
  'Planum': ['Plateau', 'a high plain or plateau'],
  'Plume': ['Plume', 'a plume of erupting material'],
  'Promontorium': ['Cape', 'a cape or headland'],
  'Regio': ['Region', 'a large region'],
  'Rima': ['Rille', 'a narrow channel or fissure'],
  'Rupes': ['Cliff', 'a cliff or scarp'],
  'Scopulus': ['Scarp', 'an irregular scarp'],
  'Serpens': ['Winding ridge', 'a winding ridge'],
  'Sinus': ['Bay', 'a small plain or bay'],
  'Statio': ['Landing station', 'a named landing site'],
  'Sulcus': ['Grooved terrain', 'a band of parallel grooves and ridges'],
  'Terra': ['Highland', 'an extensive land mass'],
  'Tessera': ['Tessera', 'a region of tile-like, folded terrain'],
  'Tholus': ['Dome', 'a small, dome-shaped hill'],
  'Unda': ['Dunes', 'a field of dunes'],
  'Vallis': ['Valley', 'a valley'],
  'Vastitas': ['Vast plain', 'a vast plain'],
  'Virga': ['Streak', 'a streak of color'],
}

const bodyKinds: Partial<Record<SurfaceBody, Record<string, [string, string]>>> = {
  moon: {
    Mare: ['Lunar sea', 'a dark plain of ancient lava'],
    Lacus: ['Lunar lake', 'a small plain of ancient lava'],
    Sinus: ['Lunar bay', 'a bay of ancient lava'],
  },
  titan: {
    Mare: ['Sea', 'a sea of liquid hydrocarbons'],
    Lacus: ['Lake', 'a lake of liquid hydrocarbons'],
    Sinus: ['Bay', 'a bay on a sea of liquid hydrocarbons'],
  },
  io: { Patera: ['Volcanic depression', 'a volcanic depression'] },
}

type GalleryPhoto = { id: string; title: string; credit: string; source: string }
const gallery = new Map<string, GalleryPhoto>([...Object.values(closeups).flat(), ...moonGallery].map(photo => [photo.id, photo]))

function galleryPhoto(id: string | undefined): SurfacePhoto | undefined {
  const photo = id ? gallery.get(id) : undefined
  return photo && { file: 'planet-gallery/' + photo.id + '.webp', title: photo.title, credit: photo.credit, source: photo.source }
}

const galleryMatches: Partial<Record<SurfaceBody, Record<string, string>>> = {
  mercury: { 'Caloris Planitia': 'mercury-caloris', 'Pantheon Fossae': 'mercury-spider', 'Debussy': 'pia15611' },
  venus: { 'Maat Mons': 'venus-maat', 'Sapas Mons': 'pia00107', 'Devana Chasma': 'venus-pioneer-devana' },
  moon: { 'Tycho': 'tycho-central-peak', 'Hertzsprung': 'art002e012093', 'Vavilov': 'art002e009282' },
  mars: {
    'Olympus Mons': 'mars-olympus-mons', 'Valles Marineris': 'mars-valles', 'Victoria': 'mars-victoria',
    'Dao Vallis': 'mars-dao-ice', 'Candor Mensa': 'mars-candor-dunes', 'Coprates Chasma': 'mars-valles-landslides',
  },
  pluto: {
    'Sputnik Planitia': 'pluto-glacier', 'Tartarus Dorsa': 'pluto-snakeskin', 'Wright Mons': 'pluto-wright-mons',
    'Al-Idrisi Montes': 'pluto-shoreline', 'Lowell Regio': 'pluto-canyons',
  },
}

function nasaPhoto(id: number | string): SurfacePhoto | undefined {
  const photo = file.photos[id]
  return photo && { file: 'surface-features/' + String(id).replace(/ /g, '-') + '.webp', title: photo[1], credit: photo[2], source: 'https://images.nasa.gov/details/' + photo[0] }
}

const place = (body: SurfaceBody) => body === 'moon' ? 'the Moon' : bodyName(body)

function gazetteerFeatures(body: SurfaceBody): SurfaceFeature[] {
  const notes = surfaceFeatureNotes[body] ?? {}
  const seen = new Set<number>()
  const features: SurfaceFeature[] = []
  for (const [id, rawName, typeIndex, lat, lon, size, origin, year, links] of file.bodies[body]) {
    if (seen.has(id)) continue
    seen.add(id)
    const name = rawName.trim()
    const type = file.types[typeIndex]
    const [kind, phrase] = bodyKinds[body]?.[type] ?? kinds[type] ?? [type, 'a surface feature']
    const note = notes[name]
    const photo = galleryPhoto(galleryMatches[body]?.[name]) ?? nasaPhoto(id)
    const sizeKm = size > 0 ? size : undefined
    features.push({
      id: String(id), body, name, type, kind, lat, lon, sizeKm,
      description: note ?? name + ' is ' + phrase + ' on ' + place(body) + (sizeKm ? ', about ' + formatSurfaceSize(sizeKm) + ' across.' : '.'),
      origin: origin || undefined,
      named: year || undefined,
      source: { label: 'Gazetteer entry', url: 'https://planetarynames.wr.usgs.gov/Feature/' + id },
      photo,
      highlight: Boolean(note || photo),
      rank: (note ? 1000 : 0) + (photo ? 500 : 0) + links,
    })
  }
  return features.sort((a, b) => b.rank - a.rank || (b.sizeKm ?? 0) - (a.sizeKm ?? 0))
}

const landingDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'long' })

function lunarSite(mission: LunarMission, apollo: boolean): SurfaceFeature[] {
  const site = mission.landing
  if (!site) return []
  const image = mission.image
  const photo: SurfacePhoto | undefined = apollo
    ? { file: 'lunar-missions/' + mission.id + '-site.webp', title: site.name + ' from orbit', credit: 'NASA Lunar Reconnaissance Orbiter', source: landingPhotos }
    : image && { file: image.archive ? 'mission-history/' + image.file : 'lunar-missions/' + image.file + '.webp', title: image.alt, credit: image.caption, source: image.source }
  return [{
    id: 'site-' + mission.id, body: 'moon', name: mission.name + ' landing site', type: 'Landing site', kind: 'Landing site',
    lat: site.lat, lon: (site.lon + 360) % 360,
    description: site.name + '. ' + mission.description,
    landed: landingDate.format(Date.parse(site.date)),
    source: { label: 'Landing coordinates', url: apollo ? landingSource : site.photoSource },
    photo, highlight: true, rank: apollo ? 3000 : 2000,
  }]
}

function marsSites(): SurfaceFeature[] {
  return marsMissions.flatMap(mission => {
    if (!mission.landing) return []
    const picture = mission.pictures?.[0]
    const surface = mission.surfacePhotos?.[0]
    const photo: SurfacePhoto | undefined = picture
      ? { file: picture.archiveFile ? 'mission-history/' + picture.archiveFile : 'mars/' + picture.id + '.webp', title: picture.title, credit: picture.credit, source: picture.article }
      : surface && { file: surface.file, title: surface.title, credit: surface.credit, source: surface.source }
    const [lon, lat] = mission.landing.site
    return [{
      id: 'site-mars-' + mission.name, body: 'mars' as const, name: mission.name + ' landing site', type: 'Landing site', kind: 'Landing site',
      lat, lon: (lon + 360) % 360,
      description: mission.landing.name + '. ' + mission.description,
      landed: String(mission.year),
      source: { label: 'Mission source', url: mission.source },
      photo, highlight: true, rank: 2000,
    }]
  })
}

function innerSites(body: typeof innerPlanetIds[number]): SurfaceFeature[] {
  return innerPlanetMissions[body].flatMap(mission => {
    if (!mission.site) return []
    const surface = mission.surfacePhotos?.[0]
    const photo = surface ? { file: surface.file, title: surface.title, credit: surface.credit, source: surface.source }
      : galleryPhoto(mission.photos?.find(id => id.includes('impact')))
    const [lon, lat] = mission.site.coordinates
    const impact = /impact/i.test(mission.site.label)
    return [{
      id: 'site-' + body + '-' + mission.id, body, name: mission.name + (impact ? ' impact site' : ' landing site'),
      type: 'Landing site', kind: mission.site.label, lat, lon: (lon + 360) % 360,
      description: mission.description,
      landed: mission.id === 'messenger' ? 'April 30, 2015' : String(mission.year ?? 'Recorded'),
      source: { label: 'Site coordinates', url: mission.site.source },
      photo, highlight: true, rank: 2000,
    }]
  })
}

function huygensSite(): SurfaceFeature[] {
  const mission = saturnMissions.find(item => item.id === 'huygens')
  const photo = saturnPhotos.find(item => item.id === 'huygens-titan-surface')
  return [{
    id: 'site-huygens', body: 'titan', name: huygensLanding.name, type: 'Landing site', kind: 'Landing site',
    lat: huygensLanding.latitude, lon: (360 - huygensLanding.longitudeWest) % 360,
    description: mission?.description ?? 'The Huygens probe landed here in 2005.',
    landed: 'January 14, 2005',
    source: { label: 'Mission source', url: huygensLanding.source },
    photo: photo && { file: photo.file, title: photo.title, credit: photo.credit, source: photo.source },
    highlight: true, rank: 2000,
  }]
}

const sites: Partial<Record<SurfaceBody, SurfaceFeature[]>> = {
  moon: [...apolloMissions.flatMap(mission => lunarSite(mission, true)), ...roboticLunarMissions.flatMap(mission => lunarSite(mission, false))],
  mars: marsSites(),
  mercury: innerSites('mercury'),
  venus: innerSites('venus'),
  titan: huygensSite(),
}

const byBody = Object.fromEntries(surfaceBodies.map(body => {
  const features = gazetteerFeatures(body)
  const landings = (sites[body] ?? []).map(site => ({ ...site, photo: site.photo ?? nasaPhoto(site.id) }))
  // Keep the best-known natural features first, then the landing sites.
  const lead = features.filter(feature => feature.rank >= 1000).length
  const split = Math.min(lead, 6)
  const list = [...features.slice(0, split), ...landings, ...features.slice(split)]
  // Worlds with few well-known places also highlight their most notable others.
  for (const feature of list.slice(0, 8)) feature.highlight = true
  return [body, list]
})) as Record<SurfaceBody, SurfaceFeature[]>

const features = surfaceBodies.flatMap(body => byBody[body])

export const catalog: SurfaceCatalog = {
  features,
  byBody,
  byId: new Map(features.map(feature => [feature.id, feature])),
}
