import { useEffect, useRef } from 'react'
import MissionImage from './MissionImage'
import { closeupDirectory } from './PlanetCloseups'
import closeups from './planet-closeups.json'
import { innerMissionGroups, innerMissionKey, innerPlanetMissions } from './innerPlanetMissions'
import type { InnerPlanetId, InnerPlanetSite } from './innerPlanetMissions'
import { missionGroupTone } from './missionGroupTone'

export default function InnerPlanetMissionCatalog({ body, initialSelection, onViewSite }: {
  body: InnerPlanetId
  initialSelection?: string
  onViewSite: (body: InnerPlanetId, site: InnerPlanetSite) => void
}) {
  const selectedSummary = useRef<HTMLElement>(null)
  const missions = innerPlanetMissions[body]
  const selected = missions.find(mission => innerMissionKey(body, mission.id) === initialSelection)

  useEffect(() => {
    selectedSummary.current?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  return <>
    <h2 className="mission-subheading">{body === 'mercury' ? 'Mercury' : 'Venus'} missions</h2>
    {innerMissionGroups.map(group => {
      const entries = missions.filter(mission => mission.group === group)
        .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
      if (entries.length === 0) return null

      return <details key={group} className="mission-group" data-tone={missionGroupTone(group)}
        open={selected?.group === group || undefined}>
        <summary>{group === 'Mission attempts' ? group : group + ' missions'}</summary>
        <div className="mission-group-list">
          {entries.map(mission => {
            const { site } = mission
            return (
            <details key={mission.id} className="mission-entry" open={selected === mission || undefined}>
              <summary ref={selected === mission ? selectedSummary : undefined}>
                <strong>{mission.name}</strong>{mission.year !== null && <> <small>{mission.year}</small></>}
              </summary>
              <div className="mission-entry-body">
                <p>{mission.description}</p>
                {site && <>
                  <button type="button" className="quiet" onClick={() => onViewSite(body, site)}>
                    View {site.label.toLowerCase()}
                  </button>
                  <p className="muted"><a href={site.source}>Site coordinates source</a></p>
                </>}
                {closeups[body].filter(photo => mission.photos?.includes(photo.id)).map(photo => (
                  <figure key={photo.id}>
                    <MissionImage src={closeupDirectory + photo.id + '.webp'} alt={photo.alt} title={photo.title} caption={photo.credit} />
                    <figcaption>{photo.caption} <a href={photo.source}>Image source</a></figcaption>
                  </figure>
                ))}
                <p><a href={mission.source}>Mission source</a> <small className="muted">&middot; {mission.agency}</small></p>
              </div>
            </details>
            )
          })}
        </div>
      </details>
    })}
  </>
}
