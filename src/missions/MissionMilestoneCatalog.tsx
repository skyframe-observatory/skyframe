import { useEffect, useRef } from 'react'
import type { BodyId } from './BodyMission'
import MissionImage from './MissionImage'
import { marsPhoto } from './mars/marsMissions'
import { upcomingMissions } from './upcomingMissions'
import { spaceXMissions } from './spaceXMissions'

export function missionMilestoneGroups(body: BodyId) {
  return [
    {
      title: body === 'mercury' ? 'Upcoming mission milestones' : 'Upcoming missions',
      key: 'upcoming',
      entries: upcomingMissions[body] ?? [],
    },
    { title: 'SpaceX missions and launches', key: 'spacex', entries: spaceXMissions[body] ?? [] },
  ].filter(group => group.entries.length > 0)
}

export function missionMilestoneKey(body: BodyId, group: string, missionId: string) {
  return body + '-' + group + '-' + missionId
}

export default function MissionMilestoneCatalog({ body, initialSelection }: { body: BodyId; initialSelection?: string }) {
  const selection = useRef<HTMLElement>(null)

  useEffect(() => {
    selection.current?.scrollIntoView({ block: 'nearest' })
  }, [initialSelection])

  return missionMilestoneGroups(body).map(group => {
    const selected = group.entries.find(mission => missionMilestoneKey(body, group.key, mission.id) === initialSelection)
    return <details key={group.key} className="mission-group" data-tone="cool" open={selected ? true : undefined}>
      <summary>{group.title}</summary>
      <div className="mission-group-list">
        {group.entries.map(mission => (
          <details key={mission.id} className="mission-entry" open={mission === selected ? true : undefined}>
            <summary ref={mission === selected ? selection : undefined}><strong>{mission.name}</strong></summary>
            <div className="mission-entry-body">
              <p className="muted">{mission.milestone}</p>
              <p>{mission.description}</p>
              {mission.marsImage && (
                <MissionImage src={marsPhoto(mission.marsImage.id)} title={mission.marsImage.title}
                  alt={mission.marsImage.alt} caption={mission.marsImage.credit} />
              )}
              <p><a href={mission.source}>Mission source</a> <small className="muted">&middot; {mission.agency}</small></p>
            </div>
          </details>
        ))}
      </div>
    </details>
  })
}
