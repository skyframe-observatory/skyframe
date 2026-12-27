import { useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import DrawerBack from '../../ui/DrawerBack'
import GalleryMore, { galleryInitial } from '../../ui/GalleryMore'
import MissionImage from '../MissionImage'
import MissionMedia from '../MissionMedia'
import { shuttleClips } from '../missionAudioCatalog'
import { ShuttleLaunchReplay, ShuttleModelViewer } from './ShuttleVisuals'
import {
  enterpriseFreeFlights, enterpriseSource, flights, launchStamp, shuttleArchive, shuttleManifest,
  shuttleMilestones, shuttleOrbiters, shuttleTiming, shuttleVideos,
} from './shuttleCatalog'
import type { ShuttleFlight } from './shuttleCatalog'
import shuttleGallery from './shuttleGallery.json'
import shuttleFeaturedPhotos from './shuttleFeaturedPhotos.json'

const enterprisePhotoSource = 'https://www.nasa.gov/history/45-years-ago-space-shuttle-enterprise-arrives-at-nasas-kennedy-space-center/'
const base = import.meta.env.BASE_URL

function FlightEntry({ flight }: { flight: ShuttleFlight }) {
  const [open, setOpen] = useState(false)
  const photos = shuttleGallery[flight.id as keyof typeof shuttleGallery]
  const loss = flight.id === 'STS-51-L' || flight.id === 'STS-107'
  const landing = loss ? 'No landing · crew and orbiter lost'
    : flight.landing === 'Kennedy SLF' ? 'Kennedy Space Center Shuttle Landing Facility'
      : flight.landing === 'Edwards' ? 'Edwards Air Force Base' : flight.landing
  const facts = [
    ['Launch (UTC)', launchStamp(flight.launch)],
    ['Launch pad', flight.pad + ' · Kennedy Space Center'],
    ['Duration', flight.id === 'STS-51-L' ? '73 seconds' : flight.duration],
    ['Crew count' + (flight.crew.includes('/') ? ' · launch / landing' : ''), flight.crew],
    ['Landing site', landing],
    ['Touchdown (NASA local time)', loss ? null : flight.touchdown],
    ['Listed orbital altitude', flight.altitude],
    ['Orbital inclination', flight.inclination],
    ['Launch weight', flight.launchWeight],
    ['Revolutions', flight.revolutions],
  ]
  return <details className="mission-entry shuttle-flight" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary><strong>{flight.id}</strong> <small>{flight.orbiter} · {flight.launch.slice(0, 10)}</small></summary>
    {open && <div className="mission-entry-body">
      <p><strong>Mission purpose</strong><br />{flight.purpose}</p>
      {shuttleMilestones[flight.id] && <p>{shuttleMilestones[flight.id]}</p>}
      <dl className="mission-facts">
        {facts.map(([label, value]) => value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      {flight.crewNames.length > 0 && <p><strong>Crew</strong><br />{flight.crewNames.join(' · ')}</p>}
      <ShuttleLaunchReplay flight={flight} />
      <figure className="shuttle-archive-image">
        <MissionImage src={base + 'shuttle/photos/' + flight.id.toLowerCase() + '.webp'}
          alt={flight.photoAlt} title={flight.id + ' archive image'}
          caption={<a href={flight.source}>NASA mission archive</a>} />
        <figcaption>{flight.photoAlt} · NASA</figcaption>
      </figure>
      {photos && <section>
        <h3 className="mission-subheading">Flight photos</h3>
        <div className="shuttle-flight-photos">
          {photos.map(photo => <figure className="shuttle-archive-image" key={photo.file}>
            <MissionImage src={base + 'shuttle/gallery/' + photo.file}
              alt={photo.caption} title={photo.caption}
              caption={<>{photo.caption} <a href={photo.source}>NASA photo record</a></>} />
            <figcaption><strong>{photo.type}</strong> · {photo.caption}</figcaption>
          </figure>)}
        </div>
      </section>}
      <p className="sources">
        <a href={flight.source}>NASA mission details and media</a>
        {shuttleVideos[flight.id] && <a href={shuttleVideos[flight.id]}>Archival video · NASA</a>}
        <a href={shuttleTiming}>UTC launch chronology</a>
      </p>
    </div>}
  </details>
}

function EnterpriseTests({ tests }: { tests: typeof enterpriseFreeFlights }) {
  return <section>
    <h2 className="mission-subheading">Approach and Landing Tests</h2>
    <p><strong>Test purpose</strong><br />NASA used Enterprise to verify that a Shuttle could glide through its final approach and land on a runway without engine power. At Edwards in 1977, Enterprise progressed from taxi and captive flights on its carrier aircraft to five unpowered free flights.</p>
    <figure className="shuttle-archive-image">
      <MissionImage src={base + 'shuttle/photos/enterprise.webp'}
        title="Enterprise’s first free flight" alt="Enterprise just after release from its carrier aircraft at Edwards Air Force Base"
        caption={<a href={enterprisePhotoSource}>NASA · Enterprise history</a>} />
      <figcaption>Enterprise after release from the Shuttle Carrier Aircraft on August 12, 1977 · NASA</figcaption>
    </figure>
    <ol>
      {tests.map(test => <li key={test.date}><strong>{test.date}</strong> · {test.detail}</li>)}
    </ol>
    <p className="sources">
      <a href={enterpriseSource}>NASA test report</a>
      <a href="https://www.youtube.com/watch?v=6-lh3s3Rjro">Archived release footage</a>
    </p>
  </section>
}

function ShuttleFeaturedGallery() {
  const [visibleCount, setVisibleCount] = useState(galleryInitial)
  const [selected, setSelected] = useState<typeof shuttleFeaturedPhotos[number] | null>(null)
  const photoPath = base + 'shuttle/gallery/'

  return <section aria-labelledby="shuttle-selected-photos">
    <h2 id="shuttle-selected-photos" className="mission-subheading">Selected photos</h2>
    <div className="featured-list">
      {shuttleFeaturedPhotos.slice(0, visibleCount).map(photo => (
        <button key={photo.file} type="button" className="featured" aria-haspopup="dialog"
          onClick={() => setSelected(photo)}>
          <img src={photoPath + photo.thumb} alt="" loading="lazy" />
          <span><strong>{photo.title}</strong><small>{photo.orbiter} · {photo.mission}</small></span>
        </button>
      ))}
    </div>
    <GalleryMore remaining={shuttleFeaturedPhotos.length - visibleCount}
      moreLabel="Show more Shuttle photos"
      allLabel="Open all"
      onMore={count => setVisibleCount(countVisible => countVisible + count)}
      onAll={() => setVisibleCount(shuttleFeaturedPhotos.length)} />
    {selected && <MissionImage key={selected.file} src={photoPath + selected.file}
      alt={selected.caption} title={selected.title} onClose={() => setSelected(null)}
      caption={<>
        <p>{selected.caption}</p>
        <span>{selected.orbiter} · {selected.mission} · {selected.credit} · </span>
        <a href={selected.source}>Official photo</a>
      </>} />}
  </section>
}

export default function ShuttleMissions({ heading, onBack }: {
  heading: RefObject<HTMLHeadingElement | null>; onBack: () => void
}) {
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  const searching = words.length > 0
  const matches = (...parts: (string | undefined)[]) => {
    const text = parts.join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  }
  const groups = shuttleOrbiters.map(ship => ({
    ship,
    flights: flights.filter(flight => flight.orbiter === ship.name && matches(
      ship.name, ship.id, flight.id, flight.id.replaceAll('-', ''), flight.launch.slice(0, 10),
      ...flight.crewNames, flight.purpose, shuttleMilestones[flight.id],
    )),
    tests: ship.name === 'Enterprise'
      ? enterpriseFreeFlights.filter(test => matches(ship.name, ship.id, 'Approach and Landing Tests', test.date, test.detail))
      : [],
  })).filter(group => group.flights.length || group.tests.length)
  const matchCount = groups.reduce((total, group) => total + group.flights.length + group.tests.length, 0)

  return <>
    <DrawerBack><button type="button" className="quiet" onClick={onBack}>← Missions</button></DrawerBack>
    <h1 ref={heading} tabIndex={-1}>Space Shuttle</h1>
    <p>Browse NASA’s 135 Shuttle launches and the Enterprise atmospheric test flights.</p>
    <MissionMedia clips={Object.values(shuttleClips).flatMap(clips => clips ?? [])} label="Shuttle launch audio" />
    <label className="help-search">
      Search missions
      <input type="search" placeholder="Mission, orbiter, crew, or objective"
        value={query} onChange={event => setQuery(event.currentTarget.value)} />
    </label>
    {searching && <p className="muted" role="status">
      {matchCount === 0 ? 'No matching flights.' : `${matchCount} matching ${matchCount === 1 ? 'flight' : 'flights'}`}
    </p>}
    {groups.map(({ ship, flights: shipFlights, tests }) => {
      const count = shipFlights.length || tests.length
      const flightType = tests.length ? 'free flight' : 'launch'
      return <details key={ship.id + (searching ? '-search' : '')} className="mission-group shuttle-orbiter"
        style={{ '--mission-group-accent': ship.color } as CSSProperties} open={searching || undefined}>
        <summary>{ship.name} · {ship.id} <small>{count} {flightType}{count === 1 ? '' : 's'}</small></summary>
        <div className="mission-group-list">
          <p>{ship.description}</p>
          <ShuttleModelViewer orbiter={ship.name} />
          <p className="sources"><a href={ship.patchSource}>Accent source · NASA {ship.patch}</a></p>
          {tests.length > 0 && <EnterpriseTests tests={tests} />}
          {shipFlights.map(flight => <FlightEntry key={flight.id} flight={flight} />)}
        </div>
      </details>
    })}
    {!searching && <ShuttleFeaturedGallery />}
    <p className="muted">The launch animations use a time-compressed reference ascent profile. Mission timestamps come from the launch chronology.</p>
    <p className="sources">
      <a href={shuttleManifest}>NASA’s 135-flight manifest</a>
      <a href={shuttleArchive}>NASA Shuttle history and galleries</a>
    </p>
  </>
}
