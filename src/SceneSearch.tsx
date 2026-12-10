import { useId, useRef, useState } from 'react'
import { bodyName } from './BodyMission'
import type { BodyId, EarthPhoto, MoonPhoto } from './BodyMission'
import { apolloMissions, artemisMissions } from './lunarMissions'
import type { LunarMission } from './lunarMissions'
import { observations } from './observation'
import type { Observation } from './observation'
import { planetIds } from './planets'
import type { PlanetId } from './planets'
import closeups from './planet-closeups.json'
import photos from './solar-photos.json'

export type SearchTarget =
  | { kind: 'body'; body: BodyId }
  | { kind: 'roman' }
  | { kind: 'observation'; observation: Observation }
  | { kind: 'moon-photo'; photo: MoonPhoto }
  | { kind: 'earth-photo'; photo: EarthPhoto }
  | { kind: 'sun-photo'; photoId: string }
  | { kind: 'closeup'; body: PlanetId | 'earth'; photoId: string }
  | { kind: 'lunar-mission'; mission: LunarMission }

type Result = { id: string; title: string; context: string; keywords?: string; target: SearchTarget }

const bodies: BodyId[] = ['earth', 'moon', 'sun', ...planetIds]
const galleryBodies = ['earth', ...planetIds] as const
const results: Result[] = [
  ...bodies.map(body => ({ id: body, title: bodyName(body), context: 'Mission overview', target: { kind: 'body' as const, body } })),
  { id: 'roman', title: 'Nancy Grace Roman Space Telescope', context: 'Telescope mission', keywords: 'Roman NASA', target: { kind: 'roman' } },
  ...[...apolloMissions, ...artemisMissions].flatMap((mission): Result[] => {
    const target = { kind: 'lunar-mission' as const, mission }
    return [
      { id: mission.id, title: mission.name, context: 'Moon mission', keywords: mission.id + ' ' + mission.status + ' ' + mission.description, target },
      ...(mission.image ? [{ id: mission.id + '-image', title: mission.image.alt, context: mission.name + ' image', keywords: mission.image.caption, target }] : []),
      ...(mission.landing ? [{ id: mission.id + '-site', title: mission.landing.name, context: mission.name + ' landing site image', keywords: 'Moon LRO', target }] : []),
    ]
  }),
  ...observations.map(observation => ({
    id: observation.id, title: observation.name, context: 'Roman observation', keywords: observation.description,
    target: { kind: 'observation' as const, observation },
  })),
  ...photos.moon.map(photo => ({ id: photo.file, title: photo.title, context: 'Moon photo replay', keywords: photo.alt, target: { kind: 'moon-photo' as const, photo } })),
  ...photos.earth.map(photo => ({ id: photo.file, title: photo.title, context: 'Earth photo replay', keywords: 'DSCOVR EPIC ' + photo.alt, target: { kind: 'earth-photo' as const, photo } })),
  ...photos.sun.map(photo => ({ id: photo.file, title: photo.title, context: 'Sun photo', keywords: photo.alt + ' ' + photo.wavelength + ' SDO', target: { kind: 'sun-photo' as const, photoId: photo.file } })),
  ...galleryBodies.flatMap(body => closeups[body].map(photo => ({
    id: photo.id, title: photo.title, context: bodyName(body) + ' / ' + photo.mission, keywords: photo.caption + ' ' + photo.alt,
    target: { kind: 'closeup' as const, body, photoId: photo.id },
  }))),
]

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

export default function SceneSearch({ onSelect }: { onSelect: (target: SearchTarget) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const words = normalize(query).split(' ').filter(Boolean)
  const matches = words.length ? results.filter(item => {
    const text = normalize([item.title, item.context, item.keywords].join(' '))
    return words.every(word => text.includes(word))
  }) : results
  const titleQuery = normalize(query)
  const ranked = [...matches].sort((left, right) => {
    const score = (item: Result) => {
      const title = normalize(item.title)
      return title === titleQuery ? 0 : title.startsWith(titleQuery) ? 1 : title.includes(titleQuery) ? 2 : 3
    }
    return score(left) - score(right)
  })

  return <>
    <button type="button" className="quiet scene-search-toggle" aria-label="Search missions and images"
      title="Search missions and images" aria-haspopup="dialog" onClick={() => { dialog.current?.showModal(); input.current?.focus() }}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="10.5" cy="10.5" r="5.5" />
        <path d="m15 15 5 5" strokeLinecap="round" />
      </svg>
    </button>
    <dialog ref={dialog} className="scene-search-dialog" aria-labelledby={titleId}
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      <header className="help-header">
        <h2 id={titleId}>Search missions and images</h2>
        <button type="button" className="quiet" onClick={() => dialog.current?.close()}>Close</button>
      </header>
      <label className="help-search">
        Mission or image name
        <input ref={input} type="search" value={query} onChange={event => setQuery(event.currentTarget.value)} />
      </label>
      <div className="scene-search-results">
        {ranked.length ? ranked.map(item => (
          <button type="button" className="quiet scene-search-result" key={item.id} onClick={() => {
            dialog.current?.close()
            onSelect(item.target)
          }}>
            <strong>{item.title}</strong><small>{item.context}</small>
          </button>
        )) : <p role="status">No matching missions or images.</p>}
      </div>
    </dialog>
  </>
}
