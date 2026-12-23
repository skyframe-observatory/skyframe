import { useEffect, useRef } from 'react'
import closeups from '../planet-closeups.json'
import type { RefObject } from 'react'
import { missionGroupTone } from '../missionGroupTone'
import MissionImage from '../MissionImage'
import MissionVideo from '../MissionVideo'
import InspectCraftButton from '../InspectCraftButton'
import { craftForMission } from '../craftModels'
import type { CraftId } from '../craftModels'
import { huygensLanding } from '../../scene/bodies/saturnSystem'
import type { SaturnMoonId } from '../../scene/bodies/saturnSystem'
import { encounterCenter, encounterCenterName, giantPlanetTracksReady, trackDuration, trackFor, useGiantPlanetTracks } from '../giantPlanetTracks'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import { dragonflyImage, encounterNotes, saturnEncounterImages, saturnPhoto, plumeImage } from './saturnEncounterImages'
import type { SaturnEncounterImage } from './saturnEncounterImages'
import { saturnMissionGroups, saturnMissions } from './saturnMissions'
import type { saturnImages, SaturnMission } from './saturnMissions'
import { giantPlanetFlightLabel, numberDuplicateLabels } from '../replayLabels'
import { cassiniFinaleEntry, saturnPhotos } from './saturnPhotos'
import type { SaturnPhoto } from './saturnPhotos'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC', hourCycle: 'h23',
})
const distance = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

function EncounterPhoto({ photo }: { photo: SaturnEncounterImage }) {
  return (
    <figure className="encounter-photo">
      <MissionImage src={import.meta.env.BASE_URL + photo.file} title={photo.title} alt={photo.title}
        caption={<><p>{photo.description}</p><span>{photo.credit} · </span><a href={photo.source}>Image source</a></>} />
      {photo.description && <figcaption>{photo.description}</figcaption>}
    </figure>
  )
}

export function SaturnImage({ image }: { image: keyof typeof saturnImages }) {
  return <EncounterPhoto photo={saturnPhoto(image)} />
}

function HuygensSite({ onFocus }: { onFocus: () => void }) {
  return (
    <div className="mars-flight-entry">
      <h3>{huygensLanding.name}</h3>
      <p>Huygens touched down near Adiri and Shangri-La on January 14, 2005. Titan is the only moon beyond Earth’s Moon where a spacecraft has successfully landed. The video below rebuilds the two-and-a-half-hour parachute descent from the probe’s own camera frames. Dragonfly is planned to explore Titan’s surface in the 2030s.</p>
      <p>10.25° S · 192.32° W <a href={huygensLanding.source}>Landing record</a></p>
      <button type="button" className="quiet" onClick={onFocus}>View Huygens landing site</button>
    </div>
  )
}

export default function SaturnMissionCatalog({ moon, initialSelection, solo, onFlight, onHuygensSite, onPhoto, onEntry, onInspectCraft }: {
  moon?: SaturnMoonId
  initialSelection?: string
  solo?: boolean
  onFlight: (flight: GiantPlanetFlight) => void
  onHuygensSite: () => void
  onPhoto: (photo: SaturnPhoto) => void
  onEntry: () => void
  onInspectCraft?: (id: CraftId) => void
}) {
  useGiantPlanetTracks()
  const missions = moon ? saturnMissions.filter(mission => mission.moons.includes(moon)) : saturnMissions
  const selection = useRef<HTMLElement>(null)
  useEffect(() => { selection.current?.scrollIntoView({ block: 'nearest' }) }, [initialSelection])
  if (solo) {
    const mission = saturnMissions.find(item => item.id === initialSelection)
    return mission ? <MissionEntry solo mission={mission} onFlight={onFlight} onHuygensSite={onHuygensSite} onPhoto={onPhoto} onEntry={onEntry} onInspectCraft={onInspectCraft} /> : null
  }
  return (
    <>
      <h2 className="mission-subheading">{moon ? 'Moon missions' : 'Saturn missions'}</h2>
      {Object.entries(saturnMissionGroups).map(([group, label]) => {
        const entries = missions.filter(mission => mission.group === group).reverse()
        if (!entries.length) return null
        return (
          <details key={group} className="mission-group" data-tone={missionGroupTone(group)}
            open={entries.some(mission => mission.id === initialSelection || saturnPhotos.some(photo =>
              photo.mission === mission.name && photo.id === initialSelection && (!moon || photo.body === moon))) || undefined}>
            <summary>{label}</summary>
            <div className="mission-group-list">
              {entries.map(mission => <MissionEntry key={mission.id} mission={mission} moon={moon}
                selection={mission.id === initialSelection ? selection : undefined} onFlight={onFlight}
                onHuygensSite={onHuygensSite} onPhoto={onPhoto} onEntry={onEntry} onInspectCraft={onInspectCraft} />)}
            </div>
          </details>
        )
      })}
    </>
  )
}

function MissionEntry({ mission, moon, selection, solo, onFlight, onHuygensSite, onPhoto, onEntry, onInspectCraft }: {
  mission: SaturnMission
  moon?: SaturnMoonId
  selection?: RefObject<HTMLElement | null>
  solo?: boolean
  onFlight: (flight: GiantPlanetFlight) => void
  onHuygensSite: () => void
  onPhoto: (photo: SaturnPhoto) => void
  onEntry: () => void
  onInspectCraft?: (id: CraftId) => void
}) {
  const encounters = mission.encounters.filter(encounter => !moon || encounterCenter(encounter.id) === moon)
  const photos = saturnPhotos.filter(photo => photo.mission === mission.name && (!moon || photo.body === moon))
  const image = closeups.saturn.find(photo => photo.id === mission.galleryImage)
  const body = (
      <div className="mission-entry-body">
        <p>{mission.agency} · {mission.description}</p>
        {mission.id === 'huygens' && <HuygensSite onFocus={onHuygensSite} />}
        {onInspectCraft && craftForMission({ missionId: mission.id }) && (
          <InspectCraftButton craftId={craftForMission({ missionId: mission.id })!} onInspect={onInspectCraft} />
        )}
        {mission.videos?.map(video => (
          <MissionVideo key={video.id}
            src={import.meta.env.BASE_URL + video.file}
            title={video.title} credit={video.credit} source={video.source} />
        ))}
        {mission.id === 'cassini' && !moon && (
          <p>
            <button type="button" className="quiet" onClick={onEntry}>Show atmospheric entry point</button>
            {' '}<a href={cassiniFinaleEntry.source}>NASA entry record</a>
          </p>
        )}
        {photos.map(photo => <div className="mars-flight-entry" key={photo.id}>
          <figure>
            <MissionImage src={import.meta.env.BASE_URL + photo.file} alt={photo.alt} title={photo.title} caption={<>
              <p>{photo.caption}</p>
              <span>{photo.credit} </span><a href={photo.source}>Official image source</a>
            </>} />
            <figcaption>{photo.credit} / <a href={photo.source}>Image source</a></figcaption>
          </figure>
          <button type="button" className="quiet" onClick={() => onPhoto(photo)}>Replay {photo.title}</button>
          <p className="muted">{dateFormat.format(new Date(photo.date))} UTC · {photo.instrument}</p>
        </div>)}
        {(() => {
          const replayButtons = numberDuplicateLabels(encounters.map(item => giantPlanetFlightLabel(item.kind)))
          return encounters.map((encounter, index) => {
          if (!giantPlanetTracksReady()) return <p key={encounter.id} className="muted">Loading {encounter.label} flight data…</p>
          const track = trackFor(encounter.id)
          const hours = trackDuration(encounter.id) / 3_600_000
          const duration = hours >= 48 ? (hours / 24).toFixed(1) + ' days' : hours.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' hours'
          const nearestKm = Math.hypot(...track.samples[track.nearest].slice(0, 3))
          const nearestDate = track.start + track.stepMs * track.nearest
          const target = encounterCenterName(encounter.id)
          const note = encounterNotes[encounter.id]
          return (
            <div key={encounter.id} className="mars-flight-entry">
              <h3>{encounter.label}</h3>
              {note && <p>{note}</p>}
              <p className="muted">Closest archived sample · {dateFormat.format(nearestDate)} UTC · {distance.format(nearestKm)} km from {target}’s center</p>
              <p><button type="button" className="quiet" onClick={() => onFlight({ ...encounter, name: mission.name })}>
                {replayButtons[index]}
              </button></p>
              <p className="muted">{dateFormat.format(track.start)} UTC · {duration} · {target}-centered ICRF</p>
              <p className="sources">
                <a href="https://ssd.jpl.nasa.gov/horizons/">JPL Horizons</a> <small>{track.solution}</small>
                {encounter.source && <a href={encounter.source}>Encounter source</a>}
              </p>
              {saturnEncounterImages(encounter.id).map(photo => <EncounterPhoto key={photo.file} photo={photo} />)}
            </div>
          )
          })
        })()}
        {mission.id === 'dragonfly' && <EncounterPhoto photo={dragonflyImage} />}
        {image && <EncounterPhoto photo={{ ...image, file: 'planet-gallery/' + image.id + '.webp', description: image.caption }} />}
        {mission.group === 'Concepts' && <EncounterPhoto photo={plumeImage} />}
        <p className="sources">
          <a href={mission.source}>Mission source</a>
          {mission.model && <a href={mission.model.url}>{mission.model.label}</a>}
        </p>
      </div>
  )
  if (solo) return body
  return (
    <details className="mission-entry" open={selection || photos.length > 0 ? true : undefined}>
      <summary ref={selection}><strong>{mission.name}</strong> <small>{mission.period}</small></summary>
      {body}
    </details>
  )
}
