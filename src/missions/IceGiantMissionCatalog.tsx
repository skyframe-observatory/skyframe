import { useEffect, useRef } from 'react'
import MissionImage from './MissionImage'
import closeups from './planet-closeups.json'
import { missionGroupTone } from './missionGroupTone'
import { encounterCenter, encounterCenterName, trackFor } from './giantPlanetTracks'
import type { GiantPlanetFlight } from './giantPlanetTracks'
import type { GiantPlanetTrackId } from './giantPlanetTracks'

export type EncounterPhoto = { file: string; title: string; caption: string; credit: string; source: string }
export type IceGiantEncounter = { id: GiantPlanetTrackId; label: string; note: string }
export type IceGiantMission = {
  id: string; group: keyof typeof iceGiantMissionGroups; name: string; period: string; agency: string
  description: string; source: string; moons: readonly string[]; galleryIds?: string[]; photos?: EncounterPhoto[]
}

export const iceGiantMissionGroups = {
  'Orbit and flyby': 'Orbit and flyby missions',
  Observatories: 'Distant observations',
  Concepts: 'Mission concepts',
} as const

type IceGiant = 'uranus' | 'neptune'
type VoyagerGallery = {
  encounters: IceGiantEncounter[]
  moonPhotos: Partial<Record<string, EncounterPhoto[]>>
  planetPhotoIds: string[]
  portraits: EncounterPhoto[]
}

const dates = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC',
})
const km = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const photosFromGallery = (planet: IceGiant, ids: string[]) => ids.flatMap(id => {
  const photo = closeups[planet].find(item => item.id === id)
  return photo ? [{ ...photo, file: 'planet-gallery/' + photo.id + '.webp' }] : []
})

export function EncounterImage({ photo }: { photo: EncounterPhoto }) {
  return <figure className="encounter-photo">
    <MissionImage src={import.meta.env.BASE_URL + photo.file} title={photo.title} alt={photo.title}
      caption={<><p>{photo.caption}</p><span>{photo.credit} · </span><a href={photo.source}>Image source</a></>} />
    <figcaption>{photo.caption}</figcaption>
  </figure>
}

export default function IceGiantMissionCatalog({ planet, missions, voyager, moon, initialSelection, onFlight }: {
  planet: IceGiant
  missions: IceGiantMission[]
  voyager: VoyagerGallery
  moon?: string
  initialSelection?: string
  onFlight: (flight: GiantPlanetFlight) => void
}) {
  const anchor = useRef<HTMLElement>(null)
  useEffect(() => { anchor.current?.scrollIntoView({ block: 'nearest' }) }, [initialSelection])
  return <>
    <h2 className="mission-subheading">{moon ? 'Moon missions' : planet[0].toUpperCase() + planet.slice(1) + ' missions'}</h2>
    {Object.entries(iceGiantMissionGroups).map(([group, title]) => {
      const entries = missions.filter(mission => mission.group === group && (!moon || mission.moons.includes(moon)))
      if (!entries.length) return null
      return <details key={group} className="mission-group" data-tone={missionGroupTone(group)}
        open={entries.some(mission => mission.id === initialSelection) || undefined}>
        <summary>{title}</summary>
        <div className="mission-group-list">
          {entries.map(mission => {
            const selected = mission.id === initialSelection
            return <details key={mission.id} className="mission-entry" open={selected || undefined}>
              <summary ref={selected ? anchor : undefined}><strong>{mission.name}</strong> <small>{mission.period}</small></summary>
              <div className="mission-entry-body">
                <p>{mission.agency} · {mission.description}</p>
                {mission.id === 'voyager-2' && <VoyagerEncounters planet={planet} voyager={voyager} moon={moon} onFlight={onFlight} />}
                {[...photosFromGallery(planet, mission.galleryIds ?? []), ...(mission.photos ?? [])].map(photo => <EncounterImage key={photo.file} photo={photo} />)}
                <p className="sources">
                  <a href={mission.source}>Mission source</a>
                  {mission.id === 'voyager-2' && <a href="https://science.nasa.gov/resource/voyager-3d-model/">NASA Voyager 3D model</a>}
                </p>
              </div>
            </details>
          })}
        </div>
      </details>
    })}
  </>
}

function VoyagerEncounters({ planet, voyager, moon, onFlight }: {
  planet: IceGiant; voyager: VoyagerGallery; moon?: string; onFlight: (flight: GiantPlanetFlight) => void
}) {
  return <>
    {voyager.encounters.filter(encounter => !moon || encounterCenter(encounter.id) === moon).map(({ id, label, note }) => {
      const track = trackFor(id)
      const center = encounterCenter(id)
      const closest = track.samples[track.nearest]
      const closestDate = track.start + track.nearest * track.stepMs
      const photos = voyager.moonPhotos[center] ?? photosFromGallery(planet, voyager.planetPhotoIds)
      return <div className="mars-flight-entry" key={id}>
        <h3>{label}</h3>
        <p>{note}</p>
        <p className="muted">Closest archived sample · {dates.format(closestDate)} UTC · {km.format(Math.hypot(...closest.slice(0, 3)))} km from {encounterCenterName(id)}’s center</p>
        <p><button type="button" className="quiet" onClick={() => onFlight({ id, label, name: 'Voyager 2', kind: 'flyby' })}>Replay flyby</button></p>
        <p className="sources"><a href="https://ssd.jpl.nasa.gov/horizons/">JPL Horizons</a> <small>{track.solution} · {encounterCenterName(id)}-centered ICRF</small></p>
        {photos.map(photo => <EncounterImage key={photo.file} photo={photo} />)}
      </div>
    })}
    {!moon && voyager.portraits.map(photo => <EncounterImage key={photo.file} photo={photo} />)}
  </>
}
