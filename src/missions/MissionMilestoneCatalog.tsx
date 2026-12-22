import { useEffect, useRef } from 'react'
import type { BodyId } from './BodyMission'
import MissionImage from './MissionImage'
import { marsPhoto } from './mars/marsMissions'
import { milestoneIsCurrent, upcomingMissions } from './upcomingMissions'
import type { MissionMilestone } from './upcomingMissions'
import { historicalMissionGroups } from './historicalMissionGroups'
import type { MarsTrackId } from './mars/marsTracks'
import { spaceXMissions } from './spaceXMissions'
import { missionGroupTone } from './missionGroupTone'
import solarPhotos from './solar-photos.json'

export function missionMilestoneGroups(body: BodyId) {
  const historical = historicalMissionGroups[body]
  return [
    ...(historical ? [{ ...historical, key: 'history' }] : []),
    {
      title: body === 'mercury' ? 'Upcoming mission milestones' : 'Upcoming missions',
      key: 'upcoming',
      entries: (upcomingMissions[body] ?? []).filter(mission => milestoneIsCurrent(mission)),
    },
    { title: 'SpaceX missions and launches', key: 'spacex', entries: spaceXMissions[body] ?? [] },
  ].filter(group => group.entries.length > 0)
}

export function missionMilestoneKey(body: BodyId, group: string, missionId: string) {
  return body + '-' + group + '-' + missionId
}

export default function MissionMilestoneCatalog({ body, initialSelection, onMarsFlight, onSolarProbe }: {
  body: BodyId; initialSelection?: string; onMarsFlight?: (id: MarsTrackId) => void
  onSolarProbe?: (id: NonNullable<MissionMilestone['probeId']>) => void
}) {
  const selection = useRef<HTMLElement>(null)

  useEffect(() => {
    selection.current?.scrollIntoView({ block: 'nearest' })
  }, [initialSelection])

  return missionMilestoneGroups(body).map(group => {
    const selected = group.entries.find(mission => missionMilestoneKey(body, group.key, mission.id) === initialSelection)
    return <details key={group.key} className="mission-group" data-tone={missionGroupTone(group.key)} open={selected ? true : undefined}>
      <summary>{group.title}</summary>
      <div className="mission-group-list">
        {group.entries.map(mission => (
          <details key={mission.id} className="mission-entry" open={mission === selected ? true : undefined}>
            <summary ref={mission === selected ? selection : undefined}><strong>{mission.name}</strong></summary>
            <div className="mission-entry-body">
              <p className="muted">{mission.milestone}</p>
              <p>{mission.description}</p>
              {mission.image && (
                <MissionImage src={import.meta.env.BASE_URL + 'mission-history/' + mission.image.file}
                  title={mission.image.title} alt={mission.image.title}
                  caption={<>{mission.image.credit} · <a href={mission.image.source}>Image source</a></>} />
              )}
              {mission.marsImage && (
                <MissionImage src={marsPhoto(mission.marsImage.id)} title={mission.marsImage.title}
                  alt={mission.marsImage.alt} caption={mission.marsImage.credit} />
              )}
              {mission.marsFlightId && onMarsFlight && (
                <button type="button" className="quiet" onClick={() => onMarsFlight(mission.marsFlightId!)}>
                  Replay Mars encounter
                </button>
              )}
              {mission.probeId && onSolarProbe && (
                <button type="button" className="quiet" onClick={() => onSolarProbe(mission.probeId!)}>
                  View orbit and 3D model
                </button>
              )}
              {body === 'sun' && solarPhotos.sun.filter(photo => photo.missionId === mission.id).map(photo => (
                <figure className="encounter-photo" key={photo.file}>
                  <MissionImage src={import.meta.env.BASE_URL + photo.file} title={photo.title} alt={photo.alt}
                    caption={<>
                      <p>{photo.caption}</p>
                      <span>{photo.credit} · </span><a href={photo.source}>Official image</a>
                      {photo.licence && <p>{photo.licence} · Resized for this gallery</p>}
                    </>} />
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
              <p><a href={mission.source}>Mission source</a> <small className="muted">&middot; {mission.agency}</small></p>
            </div>
          </details>
        ))}
      </div>
    </details>
  })
}
