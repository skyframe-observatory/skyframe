import { useLayoutEffect, useRef } from 'react'
import MissionImage from '../MissionImage'
import { marsMissions, marsPhoto } from './marsMissions'
import { trackDuration, trackFor } from './marsTracks'
import type { MarsFlight } from './marsTracks'
import type { MarsFact } from './marsMissions'
import type { MarsOverlay } from '../../scene/bodies/MarsObjects'
import type { MarsSite } from '../../scene/bodies/marsSystem'
import { missionGroupTone } from '../missionGroupTone'

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

function factValue(fact: MarsFact) {
  if ('value' in fact) return fact.value
  const { meters } = fact
  if (meters < 1000) return whole.format(meters) + ' m / ' + whole.format(meters / 0.3048) + ' ft'
  return decimal.format(meters / 1000) + ' km / ' + decimal.format(meters / 1609.344) + ' mi'
}

const trackDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
})

function coordinates([lon, lat]: MarsSite) {
  return Math.abs(lat).toFixed(5) + (lat < 0 ? '° S' : '° N') + ', ' + Math.abs(lon).toFixed(5) + (lon < 0 ? '° W' : '° E')
}

export default function MarsMissionCatalog({ onFocus, onFlight, initialSelection }: {
  onFocus: (overlay: MarsOverlay) => void; onFlight: (flight: MarsFlight) => void; initialSelection?: string
}) {
  const selectedSummary = useRef<HTMLElement>(null)
  const selectedPhoto = useRef<HTMLElement>(null)
  const selectedMission = marsMissions.find(mission => mission.name === initialSelection ||
    mission.pictures?.some(photo => photo.id === initialSelection))
  useLayoutEffect(() => {
    const target = selectedPhoto.current ?? selectedSummary.current
    target?.scrollIntoView({ block: 'nearest' })
  }, [initialSelection])

  return (
    <>
      <h2 className="mission-subheading">Mars missions</h2>
      {(['Surface', 'Orbit and flyby'] as const).map(kind => (
        <details key={kind} className="mission-group" data-tone={missionGroupTone(kind)} open={selectedMission?.kind === kind || undefined}>
          <summary>{kind} missions</summary>
          <div className="mission-group-list">
          {marsMissions.filter(mission => mission.kind === kind).sort((a, b) => b.year - a.year).map(mission => {
            const { landing, survey, flight } = mission
            const track = flight ? trackFor(flight.id) : null
            const facts: MarsFact[] = survey
              ? [{ label: 'Distance driven through Sol ' + survey.latestSol, meters: survey.distanceMeters, source: mission.source }, ...mission.facts]
              : mission.facts
            return (
              <details key={mission.name} className="mission-entry" open={mission === selectedMission || undefined}>
                <summary ref={mission.name === initialSelection ? selectedSummary : undefined}><strong>{mission.name}</strong> <small>{mission.year}</small></summary>
                <div className="mission-entry-body">
                <p>{mission.agency} · {mission.description}</p>
                <h3 className="mission-facts-title">Highlights</h3>
                <dl className="mission-facts">
                  {facts.map(fact => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{factValue(fact)}
                        {fact.source && <small><a href={fact.source} aria-label={'Source for ' + fact.label}>Source</a></small>}
                      </dd>
                    </div>
                  ))}
                </dl>
                {flight && track && (
                  <div className="mars-flight-entry">
                    <button type="button" className="quiet" onClick={() => onFlight({ ...flight, name: mission.name })}>
                      {flight.kind === 'orbit' ? 'Replay orbit' : flight.kind === 'flyby' ? 'Replay Mars flyby' : 'Replay approach'}
                    </button>
                    <p className="muted">{trackDate.format(track.start)} UTC / {whole.format(trackDuration(flight.id) / 60000)} min of archived positions</p>
                    <p><a href="https://ssd.jpl.nasa.gov/horizons/">JPL Horizons</a> / <small>{track.solution} / ICRF, Mars-centered</small></p>
                  </div>
                )}
                {landing && <>
                  <button type="button" className="quiet" onClick={() => onFocus({ name: landing.name, site: landing.site, route: survey?.route })}>
                    View landing site
                  </button>
                  <p className="muted">{landing.name} · {coordinates(landing.site)}</p>
                </>}
                {survey && <>
                  <button type="button" className="quiet" onClick={() => onFocus({ name: mission.name + ' · Sol ' + survey.latestSol, site: survey.latestSite, route: survey.route, showLocator: true })}>
                    Show rover and traverse
                  </button>
                  <p className="muted">Latest published waypoint in this snapshot · Sol {survey.latestSol} · {coordinates(survey.latestSite)}. The route is simplified for the globe.</p>
                </>}
                {mission.pictures?.map(photo => {
                  const waypoint = photo.sol !== undefined ? survey?.photoSites[photo.sol] : undefined
                  return (
                    <figure key={photo.id} ref={initialSelection === photo.id ? selectedPhoto : undefined}>
                      <MissionImage src={photo.archiveFile ? import.meta.env.BASE_URL + 'mission-history/' + photo.archiveFile : marsPhoto(photo.id)} alt={photo.title} title={photo.title} caption={photo.credit} />
                      <figcaption>{photo.sol !== undefined && ('Sol ' + photo.sol + ' / ')}{photo.credit} / <a href={photo.article}>Image source</a></figcaption>
                      {waypoint && <button type="button" className="quiet mars-waypoint-button" onClick={() => onFocus({ name: mission.name + ' waypoint / Sol ' + waypoint.sol, site: waypoint.site, route: survey?.route, showLocator: true })}>
                        {waypoint.sol === photo.sol ? 'View same-sol waypoint' : 'View nearby waypoint / Sol ' + waypoint.sol}
                      </button>}
                    </figure>
                  )
                })}
                <p><a href={mission.source}>{survey ? 'NASA rover location map' : 'Mission source'}</a></p>
                </div>
              </details>
            )
          })}
          </div>
        </details>
      ))}
    </>
  )
}
