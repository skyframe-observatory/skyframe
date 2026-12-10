import { useLayoutEffect, useRef } from 'react'
import MissionImage from '../MissionImage'
import { marsMissions, marsPhoto } from './marsMissions'
import type { MarsOverlay } from '../../scene/bodies/MarsObjects'
import type { MarsSite } from '../../scene/bodies/marsSystem'

function coordinates([lon, lat]: MarsSite) {
  return Math.abs(lat).toFixed(5) + (lat < 0 ? '° S' : '° N') + ', ' + Math.abs(lon).toFixed(5) + (lon < 0 ? '° W' : '° E')
}

export default function MarsMissionCatalog({ onFocus, initialSelection }: { onFocus: (overlay: MarsOverlay) => void; initialSelection?: string }) {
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
        <details key={kind} className="mission-group" data-tone={kind === 'Surface' ? 'warm' : 'cool'} open={kind === 'Surface' || selectedMission?.kind === kind}>
          <summary>{kind} missions</summary>
          <div className="mission-group-list">
          {marsMissions.filter(mission => mission.kind === kind).map(mission => {
            const { landing, survey } = mission
            return (
              <details key={mission.name} className="mission-entry" open={mission === selectedMission || undefined}>
                <summary ref={mission.name === initialSelection ? selectedSummary : undefined}><strong>{mission.name}</strong> <small>{mission.year}</small></summary>
                <div className="mission-entry-body">
                <p>{mission.agency} · {mission.description}</p>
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
                      <MissionImage src={marsPhoto(photo.id)} alt={photo.title} title={photo.title} caption={photo.credit} />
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
