import { useEffect, useRef } from 'react'
import MissionImage from './MissionImage'
import closeups from './planet-closeups.json'
import InspectCraftButton from './InspectCraftButton'
import { craftForMission } from './craftModels'
import type { CraftId } from './craftModels'
import { missionGroupTone } from './missionGroupTone'
import { encounterCenter, encounterCenterName, giantPlanetTracksReady, trackFor, useGiantPlanetTracks } from './giantPlanetTracks'
import type { GiantPlanetFlight } from './giantPlanetTracks'
import type { GiantPlanetTrackId } from './giantPlanetTracks'

export type EncounterPhoto = { file: string; title: string; alt?: string; caption: string; credit: string; source: string }
export type OuterSystemEncounter = { id: GiantPlanetTrackId; label: string; note: string }
export type OuterSystemMission = {
  id: string; group: keyof typeof outerSystemMissionGroups; name: string; period: string; agency: string
  description: string; source: string; moons: readonly string[]; galleryIds?: string[]; photos?: EncounterPhoto[]
}
export type OuterSystemFramedPhoto = EncounterPhoto & {
  id: string
  mission: string
  body: string
  date: string
  instrument: string
}

export const outerSystemMissionGroups = {
  'Orbit and flyby': 'Orbit and flyby missions',
  Observatories: 'Distant observations',
  Concepts: 'Mission concepts',
} as const

type OuterSystem = 'uranus' | 'neptune' | 'pluto'
type EncounterGallery = {
  missionId: string; name: string; modelSource: string
  encounters: OuterSystemEncounter[]
  moonPhotos: Partial<Record<string, EncounterPhoto[]>>
  planetPhotoIds: string[]
  portraits: EncounterPhoto[]
}

const dates = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC',
})
const km = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const photosFromGallery = (planet: OuterSystem, ids: string[]) => ids.flatMap(id => {
  const photo = closeups[planet].find(item => item.id === id)
  return photo ? [{ ...photo, file: 'planet-gallery/' + photo.id + '.webp' }] : []
})

export function EncounterImage({ photo }: { photo: EncounterPhoto }) {
  return <figure className="encounter-photo">
    <MissionImage src={import.meta.env.BASE_URL + photo.file} title={photo.title} alt={photo.alt ?? photo.title}
      caption={<><p>{photo.caption}</p><span>{photo.credit} · </span><a href={photo.source}>Image source</a></>} />
    <figcaption>{photo.caption}</figcaption>
  </figure>
}

export default function OuterSystemMissionCatalog({ planet, missions, flyby, moon, initialSelection, solo, onFlight, framedPhotos, onPhoto, onInspectCraft }: {
  planet: OuterSystem
  missions: OuterSystemMission[]
  flyby: EncounterGallery
  moon?: string
  initialSelection?: string
  solo?: boolean
  onFlight: (flight: GiantPlanetFlight) => void
  framedPhotos?: OuterSystemFramedPhoto[]
  onPhoto?: (photo: OuterSystemFramedPhoto) => void
  onInspectCraft?: (id: CraftId) => void
}) {
  useGiantPlanetTracks()
  const anchor = useRef<HTMLElement>(null)
  useEffect(() => { anchor.current?.scrollIntoView({ block: 'nearest' }) }, [initialSelection])
  if (solo) {
    const mission = missions.find(item => item.id === initialSelection)
    if (!mission) return null
    const frames = (framedPhotos ?? []).filter(photo => photo.mission === mission.name && (!moon || photo.body === moon))
    return <div className="mission-entry-body">
      <p>{mission.agency} · {mission.description}</p>
      {frames.map(photo => <div className="mars-flight-entry" key={photo.id}>
        <EncounterImage photo={photo} />
        {onPhoto && <p><button type="button" className="quiet" onClick={() => onPhoto(photo)}>Replay {photo.title}</button></p>}
        <p className="muted">{dates.format(new Date(photo.date))} UTC · {photo.instrument}</p>
      </div>)}
      {mission.id === flyby.missionId && <FlybyEncounters planet={planet} flyby={flyby} moon={moon} onFlight={onFlight} />}
      {onInspectCraft && craftForMission({ missionId: mission.id }) && (
        <InspectCraftButton craftId={craftForMission({ missionId: mission.id })!} onInspect={onInspectCraft} />
      )}
      {[...photosFromGallery(planet, mission.galleryIds ?? []), ...(mission.photos ?? [])].map(photo => <EncounterImage key={photo.file} photo={photo} />)}
      <p className="sources">
        <a href={mission.source}>Mission source</a>
        {mission.id === flyby.missionId && <a href={flyby.modelSource}>NASA {flyby.name} 3D model</a>}
      </p>
    </div>
  }
  return <>
    <h2 className="mission-subheading">{moon ? 'Moon missions' : planet[0].toUpperCase() + planet.slice(1) + ' missions'}</h2>
    {Object.entries(outerSystemMissionGroups).map(([group, title]) => {
      const entries = missions.filter(mission => mission.group === group && (!moon || mission.moons.includes(moon)))
      if (!entries.length) return null
      return <details key={group} className="mission-group" data-tone={missionGroupTone(group)}
        open={entries.some(mission => mission.id === initialSelection
          || (framedPhotos ?? []).some(photo => photo.mission === mission.name && photo.id === initialSelection && (!moon || photo.body === moon)))
          || undefined}>
        <summary>{title}</summary>
        <div className="mission-group-list">
          {entries.map(mission => {
            const selected = mission.id === initialSelection
            const frames = (framedPhotos ?? []).filter(photo => photo.mission === mission.name && (!moon || photo.body === moon))
            return <details key={mission.id} className="mission-entry" open={selected || frames.length > 0 || undefined}>
              <summary ref={selected ? anchor : undefined}><strong>{mission.name}</strong> <small>{mission.period}</small></summary>
              <div className="mission-entry-body">
                <p>{mission.agency} · {mission.description}</p>
                {frames.map(photo => <div className="mars-flight-entry" key={photo.id}>
                  <EncounterImage photo={photo} />
                  {onPhoto && <p><button type="button" className="quiet" onClick={() => onPhoto(photo)}>Replay {photo.title}</button></p>}
                  <p className="muted">{dates.format(new Date(photo.date))} UTC · {photo.instrument}</p>
                </div>)}
                {mission.id === flyby.missionId && <FlybyEncounters planet={planet} flyby={flyby} moon={moon} onFlight={onFlight} />}
                {onInspectCraft && craftForMission({ missionId: mission.id }) && (
                  <InspectCraftButton craftId={craftForMission({ missionId: mission.id })!} onInspect={onInspectCraft} />
                )}
                {[...photosFromGallery(planet, mission.galleryIds ?? []), ...(mission.photos ?? [])].map(photo => <EncounterImage key={photo.file} photo={photo} />)}
                <p className="sources">
                  <a href={mission.source}>Mission source</a>
                  {mission.id === flyby.missionId && <a href={flyby.modelSource}>NASA {flyby.name} 3D model</a>}
                </p>
              </div>
            </details>
          })}
        </div>
      </details>
    })}
  </>
}

function FlybyEncounters({ planet, flyby, moon, onFlight }: {
  planet: OuterSystem; flyby: EncounterGallery; moon?: string; onFlight: (flight: GiantPlanetFlight) => void
}) {
  return <>
    {flyby.encounters.filter(encounter => !moon || encounterCenter(encounter.id) === moon).map(({ id, label, note }) => {
      if (!giantPlanetTracksReady()) return <p key={id} className="muted">Loading {label} flight data…</p>
      const track = trackFor(id)
      const center = encounterCenter(id)
      const closest = track.samples[track.nearest]
      const closestDate = track.start + track.nearest * track.stepMs
      const photos = flyby.moonPhotos[center] ?? photosFromGallery(planet, flyby.planetPhotoIds)
      return <div className="mars-flight-entry" key={id}>
        <h3>{label}</h3>
        <p>{note}</p>
        <p className="muted">Closest archived sample · {dates.format(closestDate)} UTC · {km.format(Math.hypot(...closest.slice(0, 3)))} km from {encounterCenterName(id)}’s center</p>
        <p><button type="button" className="quiet" onClick={() => onFlight({ id, label, name: flyby.name, kind: 'flyby' })}>Replay flyby</button></p>
        <p className="sources"><a href="https://ssd.jpl.nasa.gov/horizons/">JPL Horizons</a> <small>{track.solution} · {encounterCenterName(id)}-centered ICRF</small></p>
        {photos.map(photo => <EncounterImage key={photo.file} photo={photo} />)}
      </div>
    })}
    {!moon && flyby.portraits.map(photo => <EncounterImage key={photo.file} photo={photo} />)}
  </>
}
