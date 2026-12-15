import { useEffect, useRef } from 'react'
import MissionImage from '../MissionImage'
import { closeupDirectory } from '../PlanetCloseups'
import closeups from '../planet-closeups.json'
import { missionGroupTone } from '../missionGroupTone'
import { earthMissionGroups, earthMissions } from './earthMissions'
import type { EarthObservationPhoto } from './earthPhotos'

const dates = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC',
})

export default function EarthMissionCatalog({ initialSelection, onPhoto }: {
  initialSelection?: string
  onPhoto: (photo: EarthObservationPhoto) => void
}) {
  const anchor = useRef<HTMLElement>(null)
  useEffect(() => { anchor.current?.scrollIntoView({ block: 'nearest' }) }, [initialSelection])

  return <>
    <h2 className="mission-subheading">Earth missions</h2>
    {(Object.keys(earthMissionGroups) as (keyof typeof earthMissionGroups)[]).map(group => {
      const entries = earthMissions.filter(mission => mission.group === group)
      if (!entries.length) return null
      const open = entries.some(mission =>
        mission.id === initialSelection
        || mission.framedPhotos?.some(photo => photo.id === initialSelection)
        || mission.galleryIds?.includes(initialSelection ?? ''))
      return <details key={group} className="mission-group" data-tone={missionGroupTone(group)} open={open || undefined}>
        <summary>{earthMissionGroups[group]}</summary>
        <div className="mission-group-list">
          {entries.map(mission => {
            const selected = mission.id === initialSelection
              || mission.framedPhotos?.some(photo => photo.id === initialSelection)
              || mission.galleryIds?.includes(initialSelection ?? '')
            return <details key={mission.id} className="mission-entry" open={selected || undefined}>
              <summary ref={selected ? anchor : undefined}>
                <strong>{mission.name}</strong> <small>{mission.period}</small>
              </summary>
              <div className="mission-entry-body">
                <p>{mission.agency} · {mission.description}</p>
                {mission.orbit && <p className="muted">{mission.orbit}</p>}
                {mission.framedPhotos?.map(photo => (
                  <div className="mars-flight-entry" key={photo.id}>
                    <p>
                      <button type="button" className="quiet" onClick={() => onPhoto(photo)}>
                        Replay spacecraft viewpoint
                      </button>
                    </p>
                    <figure>
                      <MissionImage src={import.meta.env.BASE_URL + photo.file} alt={photo.alt} title={photo.title} caption={photo.credit} />
                      <figcaption>{photo.caption} <a href={photo.source}>Image source</a></figcaption>
                    </figure>
                    <p className="muted">{dates.format(new Date(photo.date))} UTC · {photo.instrument}</p>
                  </div>
                ))}
                {mission.galleryIds?.map(id => {
                  const photo = closeups.earth.find(item => item.id === id)
                  if (!photo) return null
                  return <figure key={id}>
                    <MissionImage src={closeupDirectory + photo.id + '.webp'} alt={photo.alt} title={photo.title} caption={photo.credit} />
                    <figcaption>{photo.caption} <a href={photo.source}>Image source</a></figcaption>
                  </figure>
                })}
                <p className="sources"><a href={mission.source}>Mission source</a></p>
              </div>
            </details>
          })}
        </div>
      </details>
    })}
  </>
}
