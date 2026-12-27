import { useLayoutEffect, useRef, useState } from 'react'
import MissionImage from '../MissionImage'
import MissionVideo from '../MissionVideo'
import { marsMissions, marsPhoto, missionSurvey, useRoverRoutes } from './marsMissions'
import { marsPhotoById } from './marsPhotos'
import { marsProbeModel, marsTracksReady, trackDuration, trackFor, useMarsTracks } from './marsTracks'
import type { MarsFlight } from './marsTracks'
import type { MarsFact } from './marsMissions'
import type { MarsPhoto } from './marsPhotos'
import { ingenuityPath } from './ingenuityFlights'
import type { MarsOverlay } from '../../scene/bodies/MarsObjects'
import type { MarsSite } from '../../scene/bodies/marsSystem'
import { missionGroupTone } from '../missionGroupTone'
import { marsFlightLabel } from '../replayLabels'
import InspectCraftButton from '../InspectCraftButton'
import { craftForMission } from '../craftModels'
import type { CraftId } from '../craftModels'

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

function siteAlongRoute(route: MarsSite[][], percent: number): MarsSite {
  const vertices = route.flat()
  if (vertices.length === 0) return [0, 0]
  const index = Math.round((percent / 100) * (vertices.length - 1))
  return vertices[Math.max(0, Math.min(vertices.length - 1, index))]
}

export default function MarsMissionCatalog({ onFocus, onFlight, onMarsPhoto, initialSelection, solo, onInspectCraft }: {
  onFocus: (overlay: MarsOverlay) => void; onFlight: (flight: MarsFlight) => void
  onMarsPhoto?: (photo: MarsPhoto) => void; initialSelection?: string; solo?: boolean
  onInspectCraft?: (id: CraftId) => void
}) {
  const selectedSummary = useRef<HTMLElement>(null)
  const selectedPhoto = useRef<HTMLElement>(null)
  const [traversePercent, setTraversePercent] = useState<Record<string, number>>({})
  useMarsTracks()
  useRoverRoutes()
  const selectedMission = marsMissions.find(mission => mission.name === initialSelection ||
    mission.pictures?.some(photo => photo.id === initialSelection) ||
    mission.surfacePhotos?.some(photo => photo.id === initialSelection))
  useLayoutEffect(() => {
    const target = selectedPhoto.current ?? selectedSummary.current
    target?.scrollIntoView({ block: 'nearest' })
  }, [initialSelection])

  return (
    <>
      {!solo && <h2 className="mission-subheading">Mars missions</h2>}
      {(solo && selectedMission ? [selectedMission.kind] : ['Surface', 'Orbit and flyby'] as const).map(kind => {
        const list = (
          <div className={solo ? undefined : "mission-group-list"}>
          {marsMissions.filter(mission => mission.kind === kind && (!solo || mission === selectedMission)).sort((a, b) => b.year - a.year).map(mission => {
            const { landing, flight } = mission
            const survey = missionSurvey(mission)
            const track = flight && marsTracksReady() ? trackFor(flight.id) : null
            const facts: MarsFact[] = survey
              ? [{ label: 'Distance driven through Sol ' + survey.latestSol, meters: survey.distanceMeters, source: mission.source }, ...mission.facts]
              : mission.facts
            const routeVertices = survey ? survey.route.flat() : []
            const scrub = traversePercent[mission.name] ?? 100
            const scrubSite = survey && routeVertices.length ? siteAlongRoute(survey.route, scrub) : null
            const ingenuityEnd = ingenuityPath[ingenuityPath.length - 1]
            const entry = (
                <div className="mission-entry-body">
                <p>{mission.agency} · {mission.description}</p>
                {facts.length > 0 && <>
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
                </>}
                {flight && (
                  <div className="mars-flight-entry">
                    <div className="mission-action-row">
                      <button type="button" className="quiet" onClick={() => onFlight({ ...flight, name: mission.name })}>
                        {marsFlightLabel(flight.kind)}
                      </button>
                      {onInspectCraft && craftForMission({ missionName: mission.name, flightId: flight.id }) && (
                        <InspectCraftButton
                          craftId={craftForMission({ missionName: mission.name, flightId: flight.id })!}
                          onInspect={onInspectCraft} />
                      )}
                    </div>
                    {track ? <>
                      <p className="muted">{trackDate.format(track.start)} UTC / {whole.format(trackDuration(flight.id) / 60000)} min of archived positions</p>
                      <p><a href="https://ssd.jpl.nasa.gov/horizons/">JPL Horizons</a> / <small>{track.solution} / ICRF, Mars-centered</small></p>
                    </> : <p className="muted">Loading archived Mars positions…</p>}
                    {marsProbeModel(flight.id) && (
                      <p><a href={marsProbeModel(flight.id)!.source}>NASA 3D model</a></p>
                    )}
                  </div>
                )}
                {!flight && onInspectCraft && craftForMission({ missionName: mission.name }) && (
                  <InspectCraftButton
                    craftId={craftForMission({ missionName: mission.name })!}
                    onInspect={onInspectCraft} />
                )}
                {landing && <>
                  <button type="button" className="quiet" onClick={() => onFocus({ name: landing.name, site: landing.site, route: survey?.route })}>
                    View landing site
                  </button>
                  <p className="muted">{landing.name} · {coordinates(landing.site)}</p>
                </>}
                {mission.sites?.map(landmark => {
                  const framed = landmark.photoId ? marsPhotoById[landmark.photoId] : undefined
                  return (
                    <div key={landmark.name}>
                      <button
                        type="button"
                        className="quiet"
                        onClick={() => {
                          if (framed && onMarsPhoto) onMarsPhoto(framed)
                          else onFocus({ name: landmark.name, site: landmark.site, showLocator: true })
                        }}
                      >
                        View {landmark.name}
                      </button>
                      <p className="muted">{landmark.name} · {coordinates(landmark.site)}</p>
                    </div>
                  )
                })}
                {mission.name === 'Ingenuity' && ingenuityEnd && (
                  <button type="button" className="quiet" onClick={() => onFocus({ name: mission.name, site: ingenuityEnd, route: [ingenuityPath], showLocator: true })}>
                    Show Ingenuity flight path
                  </button>
                )}
                {survey && <>
                  <button type="button" className="quiet" onClick={() => onFocus({ name: mission.name + ' · Sol ' + survey.latestSol, site: survey.latestSite, route: survey.route, showLocator: true })}>
                    Show rover and traverse
                  </button>
                  <label className="mars-traverse-scrub">
                    Scrub traverse{' '}
                    <input type="range" min={0} max={100} value={scrub}
                      onChange={event => {
                        const percent = Number(event.target.value)
                        setTraversePercent(current => ({ ...current, [mission.name]: percent }))
                        onFocus({ name: mission.name + ' · traverse scrub', site: siteAlongRoute(survey.route, percent), route: survey.route, showLocator: true })
                      }} />
                    {' '}{scrub}%
                  </label>
                  {scrubSite && <p className="muted">Scrub point · {coordinates(scrubSite)}. Timed playback is approximate along simplified vertices.</p>}
                  <p className="muted">Latest published waypoint in this snapshot · Sol {survey.latestSol} · {coordinates(survey.latestSite)}. The route is simplified for the globe.</p>
                </>}
                {mission.surfacePhotos?.map(photo => (
                  <div key={photo.id}>
                    {onMarsPhoto && (
                      <button type="button" className="quiet" onClick={() => onMarsPhoto(photo)}>
                        Replay spacecraft viewpoint
                      </button>
                    )}
                    <figure ref={initialSelection === photo.id ? selectedPhoto : undefined}>
                      <MissionImage src={import.meta.env.BASE_URL + photo.file} alt={photo.alt} title={photo.title} caption={photo.credit} />
                      <figcaption>{photo.caption} <a href={photo.source}>Image source</a></figcaption>
                    </figure>
                  </div>
                ))}
                {mission.videos?.map(video => (
                  <MissionVideo key={video.id}
                    src={import.meta.env.BASE_URL + video.file}
                    title={video.title} credit={video.credit} source={video.source} />
                ))}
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
            )
            if (solo) return <div key={mission.name}>{entry}</div>
            return (
              <details key={mission.name} className="mission-entry" open={mission === selectedMission || undefined}>
                <summary ref={mission.name === initialSelection ? selectedSummary : undefined}><strong>{mission.name}</strong> <small>{mission.year}</small></summary>
                {entry}
              </details>
            )
          })}
          </div>
        )
        if (solo) return <div key={kind}>{list}</div>
        return (
          <details key={kind} className="mission-group" data-tone={missionGroupTone(kind)} open={selectedMission?.kind === kind || undefined}>
            <summary>{kind} missions</summary>
            {list}
          </details>
        )
      })}
    </>
  )
}