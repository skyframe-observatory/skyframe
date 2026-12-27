import MissionImage from '../MissionImage'
import { missionGroupTone } from '../missionGroupTone'
import { jupiterMissions } from './jupiterMissions'
import type { JupiterMission, JupiterMissionImage } from './jupiterMissions'
import { giantPlanetTracksReady, trackDuration, trackFor, useGiantPlanetTracks } from '../giantPlanetTracks'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import type { JupiterMoonId } from '../../scene/bodies/jupiterSystem'
import { giantPlanetFlightLabel } from '../replayLabels'
import { galileoProbeEntry, jupiterPhotos } from './jupiterPhotos'
import type { JupiterPhoto } from './jupiterPhotos'
import InspectCraftButton from '../InspectCraftButton'
import { craftForMission } from '../craftModels'
import type { CraftId } from '../craftModels'

const kinds = ['Orbit and flyby', 'Atmospheric entry', 'En route'] as const

const trackDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC', hourCycle: 'h23',
})

function archivedSpan(id: GiantPlanetFlight['id']) {
  const hours = trackDuration(id) / 3_600_000
  return hours >= 48 ? (hours / 24).toFixed(1) + ' days' : Math.round(hours) + ' hours'
}

export default function JupiterMissionCatalog({ initialSelection, moon, solo, onFlight, onPhoto, onEntry, onInspectCraft }: {
  initialSelection?: string
  moon?: JupiterMoonId
  solo?: boolean
  onFlight: (flight: GiantPlanetFlight) => void
  onPhoto: (photo: JupiterPhoto) => void
  onEntry: () => void
  onInspectCraft?: (id: CraftId) => void
}) {
  useGiantPlanetTracks()
  if (solo) {
    const mission = jupiterMissions.find(item => item.id === initialSelection || item.name === initialSelection)
    return mission ? <MissionEntry solo mission={mission} moon={moon} onFlight={onFlight} onPhoto={onPhoto} onEntry={onEntry} onInspectCraft={onInspectCraft} /> : null
  }
  return (
    <>
      <h2 className="mission-subheading">Jupiter missions</h2>
      {kinds.map(kind => {
        const entries = jupiterMissions.filter(mission => mission.kind === kind && (!moon || kind !== 'Atmospheric entry')).sort((a, b) => b.year - a.year)
        if (!entries.length) return null
        return (
          <details key={kind} className="mission-group" data-tone={missionGroupTone(kind)} open={entries.some(mission => mission.id === initialSelection || mission.name === initialSelection || (moon && missionImages(mission, moon).length > 0)) || undefined}>
            <summary>{kind === 'En route' ? 'En route' : kind + ' missions'}</summary>
            <div className="mission-group-list">
              {entries.map(mission => <MissionEntry key={mission.id} mission={mission} moon={moon} onFlight={onFlight}
                onPhoto={onPhoto} onEntry={onEntry} onInspectCraft={onInspectCraft}
                open={mission.id === initialSelection || mission.name === initialSelection} />)}
            </div>
          </details>
        )
      })}
    </>
  )
}

function missionImages(mission: JupiterMission, moon?: JupiterMoonId) {
  return (mission.images ?? []).filter(image => !moon || image.moons?.includes(moon))
}

function MissionEntry({ mission, moon, open, solo, onFlight, onPhoto, onEntry, onInspectCraft }: {
  mission: JupiterMission
  moon?: JupiterMoonId
  open?: boolean
  solo?: boolean
  onFlight: (flight: GiantPlanetFlight) => void
  onPhoto: (photo: JupiterPhoto) => void
  onEntry: () => void
  onInspectCraft?: (id: CraftId) => void
}) {
  const images = missionImages(mission, moon)
  const photos = jupiterPhotos.filter(photo => photo.mission === mission.name && (!moon || photo.body === moon))
  const flight = mission.flight
  const track = flight && giantPlanetTracksReady() ? trackFor(flight.id) : null
  const body = (
      <div className="mission-entry-body">
        <p>{mission.agency} · {mission.description}</p>
        {mission.facts.length > 0 && (
          <dl className="mission-facts">
            {mission.facts.map(fact => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}{fact.source && <> <small><a href={fact.source}>Source</a></small></>}</dd>
              </div>
            ))}
          </dl>
        )}
        {flight && track && (
          <div className="mars-flight-entry">
            <div className="mission-action-row">
              <button type="button" className="quiet" onClick={() => onFlight({ ...flight, name: mission.name })}>
                {giantPlanetFlightLabel(flight.kind)}
              </button>
              {onInspectCraft && craftForMission({ missionId: mission.id, flightId: flight.id }) && (
                <InspectCraftButton
                  craftId={craftForMission({ missionId: mission.id, flightId: flight.id })!}
                  onInspect={onInspectCraft} />
              )}
            </div>
            <p className="muted">{trackDate.format(track.start)} UTC / {archivedSpan(flight.id)} of archived positions</p>
            <p><a href="https://ssd.jpl.nasa.gov/horizons/">JPL Horizons</a> / <small>{track.solution} / ICRF, Jupiter-centered</small></p>
            <p><a href={
              flight.id.startsWith('pioneer') ? 'https://science.nasa.gov/3d-resources/pioneer/'
                : flight.id === 'galileo' ? 'https://science.nasa.gov/3d-resources/galileo/'
                : flight.id === 'ulysses' ? 'https://science.nasa.gov/3d-resources/ulysses/'
                : 'https://science.nasa.gov/resource/' + (flight.id.startsWith('voyager') ? 'voyager' : flight.id) + '-3d-model/'
            }>NASA 3D model</a></p>
          </div>
        )}
        {!flight && onInspectCraft && craftForMission({ missionId: mission.id }) && (
          <InspectCraftButton craftId={craftForMission({ missionId: mission.id })!} onInspect={onInspectCraft} />
        )}
        {mission.id === 'galileo-probe' && <p><button type="button" className="quiet" onClick={onEntry}>Show atmospheric entry point</button>
          {' '}<a href={galileoProbeEntry.source}>NASA entry record</a></p>}
        {photos.map(photo => <div className="mars-flight-entry" key={photo.id}>
          <FlybyImage image={photo} />
          <button type="button" className="quiet" onClick={() => onPhoto(photo)}>Replay {photo.title}</button>
          <p className="muted">{trackDate.format(new Date(photo.date))} UTC · {photo.instrument}</p>
        </div>)}
        {images.map(image => <FlybyImage key={image.id} image={image} />)}
        <p><a href={mission.source}>Mission source</a></p>
      </div>
  )
  if (solo) return body
  return (
    <details className="mission-entry" open={open || images.length > 0 || undefined}>
      <summary><strong>{mission.name}</strong> <small>{mission.year}</small></summary>
      {body}
    </details>
  )
}

function FlybyImage({ image }: { image: JupiterMissionImage }) {
  return (
    <figure>
      <MissionImage src={import.meta.env.BASE_URL + image.file} alt={image.alt} title={image.title} caption={<>
        <p>{image.caption}</p>
        <span>{image.credit} </span><a href={image.source}>Official image source</a>
      </>} />
      <figcaption>{image.credit} / <a href={image.source}>Image source</a></figcaption>
    </figure>
  )
}
