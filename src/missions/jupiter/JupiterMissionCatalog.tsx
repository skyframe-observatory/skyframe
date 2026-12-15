import MissionImage from '../MissionImage'
import { missionGroupTone } from '../missionGroupTone'
import { jupiterMissions } from './jupiterMissions'
import type { JupiterMission, JupiterMissionImage } from './jupiterMissions'
import { trackDuration, trackFor } from '../giantPlanetTracks'
import type { GiantPlanetFlight } from '../giantPlanetTracks'
import type { JupiterMoonId } from '../../scene/bodies/jupiterSystem'
import { giantPlanetFlightLabel } from '../replayLabels'

const kinds = ['Orbit and flyby', 'En route'] as const

const trackDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC', hourCycle: 'h23',
})

function archivedSpan(id: GiantPlanetFlight['id']) {
  const hours = trackDuration(id) / 3_600_000
  return hours >= 48 ? (hours / 24).toFixed(1) + ' days' : Math.round(hours) + ' hours'
}

export default function JupiterMissionCatalog({ initialSelection, moon, onFlight }: {
  initialSelection?: string
  moon?: JupiterMoonId
  onFlight: (flight: GiantPlanetFlight) => void
}) {
  return (
    <>
      <h2 className="mission-subheading">Jupiter missions</h2>
      {kinds.map(kind => {
        const entries = jupiterMissions.filter(mission => mission.kind === kind).sort((a, b) => b.year - a.year)
        if (!entries.length) return null
        return (
          <details key={kind} className="mission-group" data-tone={missionGroupTone(kind)} open={entries.some(mission => mission.id === initialSelection || mission.name === initialSelection || (moon && missionImages(mission, moon).length > 0)) || undefined}>
            <summary>{kind === 'En route' ? 'En route' : kind + ' missions'}</summary>
            <div className="mission-group-list">
              {entries.map(mission => <MissionEntry key={mission.id} mission={mission} moon={moon} onFlight={onFlight} open={mission.id === initialSelection || mission.name === initialSelection} />)}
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

function MissionEntry({ mission, moon, open, onFlight }: {
  mission: JupiterMission
  moon?: JupiterMoonId
  open?: boolean
  onFlight: (flight: GiantPlanetFlight) => void
}) {
  const images = missionImages(mission, moon)
  const flight = mission.flight
  const track = flight ? trackFor(flight.id) : null
  return (
    <details className="mission-entry" open={open || images.length > 0 || undefined}>
      <summary><strong>{mission.name}</strong> <small>{mission.year}</small></summary>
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
            <button type="button" className="quiet" onClick={() => onFlight({ ...flight, name: mission.name })}>
              {giantPlanetFlightLabel(flight.kind)}
            </button>
            <p className="muted">{trackDate.format(track.start)} UTC / {archivedSpan(flight.id)} of archived positions</p>
            <p><a href="https://ssd.jpl.nasa.gov/horizons/">JPL Horizons</a> / <small>{track.solution} / ICRF, Jupiter-centered</small></p>
            <p><a href={'https://science.nasa.gov/resource/' + (flight.id.startsWith('voyager') ? 'voyager' : flight.id) + '-3d-model/'}>NASA 3D model</a></p>
          </div>
        )}
        {images.map(image => <FlybyImage key={image.id} image={image} />)}
        <p><a href={mission.source}>Mission source</a></p>
      </div>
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
