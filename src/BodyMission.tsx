import { useState } from 'react'
import type { RefObject } from 'react'
import photos from './solar-photos.json'
import { formatDistance } from './observation'

import { isPlanetId, planetFactsSource, planets } from './planets'
import type { PlanetId } from './planets'

export type BodyId = 'earth' | 'moon' | 'sun' | PlanetId
export type EarthPhoto = typeof photos.earth[number]
type Photo = EarthPhoto | typeof photos.sun[number] | typeof photos.moon[number]

const bodyNames = { earth: 'Earth', moon: 'Moon', sun: 'Sun' } as const
export function bodyName(id: BodyId) { return isPlanetId(id) ? planets[id].name : bodyNames[id] }
const missions = {
  earth: {
    kind: 'Planet',
    description: 'Earth is the largest of the four rocky planets in our solar system.',
    facts: [
      ['Equatorial diameter', '12,756 km'],
      ['Day', 'About 24 hours'],
      ['Year', 'About 365.25 days'],
    ],
    factsSource: 'https://science.nasa.gov/earth/facts/',
    archive: 'https://epic.gsfc.nasa.gov/',
    credit: 'NASA EPIC / NOAA DSCOVR',
  },
  moon: {
    kind: 'Natural satellite',
    description: 'The Moon spins at nearly the same rate it orbits Earth, so the same side generally faces us.',
    facts: [
      ['Mean radius', '1,737.4 km'],
      ['Orbit around Earth', 'About 27.3 days'],
      ['Surface', 'Rocky, with impact craters'],
    ],
    factsSource: 'https://science.nasa.gov/moon/facts/',
    archive: 'https://www.lroc.im-ldi.com/images/',
    credit: 'Lunar Reconnaissance Orbiter Camera',
  },
  sun: {
    kind: 'Star',
    description: 'The Sun is a rotating star. Its equator spins faster than its poles.',
    facts: [
      ['Mean radius', '695,700 km'],
      ['Rotation at equator', 'About 25 Earth days'],
      ['Light travel time to Earth', 'About 8 minutes'],
    ],
    factsSource: 'https://science.nasa.gov/sun/facts/',
    archive: 'https://umbra.gsfc.nasa.gov/images/',
    credit: 'NASA / SDO / AIA',
  },
} as const

function asset(file: string) {
  return import.meta.env.BASE_URL + file
}

export function photoTime(date: string) {
  return date.slice(0, 19).replace('T', ' ') + ' UTC'
}

export function EpicPhoto({ photo }: { photo: EarthPhoto }) {
  return (
    <>
      <figure>
        <img src={asset(photo.file)} alt={photo.alt} />
        <figcaption>NASA EPIC / NOAA DSCOVR</figcaption>
      </figure>
      <p>The camera is at DSCOVR’s published location for this image, looking toward Earth.</p>
      <details>
        <summary>Capture details</summary>
        <dl>
          <div><dt>Captured</dt><dd>{photoTime(photo.date)}</dd></div>
          <div><dt>Range from Earth</dt><dd>{formatDistance(photo.position)}</dd></div>
          <div><dt>Position frame</dt><dd>Earth-centered J2000</dd></div>
        </dl>
      </details>
      <div className="sources"><a href={photo.source}>Official image</a><a href="https://epic.gsfc.nasa.gov/about/api">EPIC metadata</a></div>
    </>
  )
}

export default function BodyMission({ body, heading, onBack, onView, onEarthPhoto }: {
  body: BodyId
  heading: RefObject<HTMLHeadingElement | null>
  onBack: () => void
  onView: () => void
  onEarthPhoto: (photo: EarthPhoto) => void
}) {
  const [selected, setSelected] = useState<Photo | null>(null)
  if (isPlanetId(body)) {
    const planet = planets[body]
    return <>
      <button className="quiet back" onClick={onBack}>All missions</button>
      <p className="eyebrow">{planet.kind}</p>
      <h1 ref={heading} tabIndex={-1}>{planet.name}</h1>
      <p>{planet.fact}</p>
      <button className="quiet" onClick={onView}>View {planet.name}</button>
      <details open><summary>Facts</summary><dl>
        <div><dt>Equatorial radius</dt><dd>{planet.km.toLocaleString('en-US')} km</dd></div>
        <div><dt>Orbital period</dt><dd>{planet.period < 1000 ? planet.period.toLocaleString('en-US') + ' Earth days' : (planet.period / 365.25).toFixed(1) + ' Earth years'}</dd></div>
      </dl>
      {body === 'pluto' && <p className="muted">Dark gaps in the New Horizons map are areas without image coverage.</p>}
      <p className="sources"><a href={planetFactsSource(body)}>NASA facts and images</a></p></details>
      <p className="sources">{body === 'pluto' ? (
        <a href="https://science.nasa.gov/resource/pluto-global-color-map/">New Horizons map (NASA/JHUAPL/SwRI)</a>
      ) : <><a href="https://www.solarsystemscope.com/textures/">Planet textures (Solar System Scope)</a><a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></>}</p>
    </>
  }
  const mission = missions[body]
  return (
    <>
      <button className="quiet back" onClick={onBack}>All missions</button>
      <p className="eyebrow">{mission.kind}</p>
      <h1 ref={heading} tabIndex={-1}>{bodyNames[body]}</h1>
      <p>{mission.description}</p>
      <button className="quiet" onClick={onView}>View {bodyNames[body]}</button>
      <details>
        <summary>Facts</summary>
        <dl>{mission.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <p><a href={mission.factsSource}>NASA facts</a></p>
      </details>
      <h2 className="mission-subheading">Selected photos</h2>
      <div className="featured-list">
        {(photos[body] as Photo[]).map(photo => (
          <button key={photo.file} className="featured" aria-pressed={selected === photo || undefined}
            onClick={() => 'position' in photo ? onEarthPhoto(photo) : setSelected(photo)}>
            <img src={asset(photo.file)} alt="" loading="lazy" />
            <span><strong>{photo.title}</strong>
              <small>{'date' in photo ? photoTime(photo.date) : 'Published ' + photo.published}</small>
              {'position' in photo && <small>Replay spacecraft viewpoint</small>}
            </span>
          </button>
        ))}
      </div>
      {selected && (
        <figure>
          <img src={asset(selected.file)} alt={selected.alt} />
          <figcaption>{'credit' in selected ? selected.credit : mission.credit}
            {'wavelength' in selected && ' · ' + selected.wavelength}
            {' · '}<a href={selected.source}>Official image</a>
          </figcaption>
        </figure>
      )}
      <p className="sources"><a href={mission.archive}>Browse the official image archive</a></p>
    </>
  )
}
