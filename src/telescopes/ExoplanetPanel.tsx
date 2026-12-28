import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useDataset } from '../lazyDataset'
import MissionMedia from '../missions/MissionMedia'
import { imageClips } from '../missions/missionAudioCatalog'
import {
  countDiscoveries, exoplanetCatalog, exoplanetCoordinates, exoplanetGroups, exoplanetName, exoplanetRetrieved,
  exoplanetSource, exoplanetUrl, formatExoplanetDistance, keplerDiscoveries, planetCount, planetDiscovery,
  planetFacts, starFacts,
} from '../scene/exoplanets'
import type { ExoplanetSystem } from '../scene/exoplanets'
import GalleryMore, { galleryInitial } from '../ui/GalleryMore'
import { observations } from './observation'
import type { Observation } from './observation'

const keplerImages = new Map(observations.filter(item => item.telescope === 'kepler').map(item => [item.name, item]))

export function ExoplanetDetails({ system, onReplay, children }: {
  system: ExoplanetSystem; onReplay: (observation: Observation) => void; children?: ReactNode
}) {
  const name = exoplanetName(system)
  const { ra, dec } = exoplanetCoordinates(system)
  const star = starFacts(system)
  const image = keplerImages.get(name)
  return <>
    {system.note && <p>{system.note}</p>}
    <p className="muted">
      {[planetCount(system), system.ly !== undefined && formatExoplanetDistance(system.ly) + ' from Earth'].filter(Boolean).join(' · ')}
      {star && <><br />Host star: {star}</>}
      <br />Right ascension {ra} · Declination {dec}
    </p>
    <section aria-label={'Planets of ' + name}>
      <strong>Planets</strong>
      <ul className="exoplanet-list">
        {system.planets.map(planet => {
          const facts = planetFacts(planet)
          return <li key={planet.n}>
            <strong>{planet.n}</strong>
            {facts && <span>{facts}</span>}
            <small>{planetDiscovery(planet)}</small>
          </li>
        })}
      </ul>
    </section>
    {(image || children) && <div className="visit-actions">
      {children}
      {image && <button type="button" className="quiet" onClick={() => onReplay(image)}>Replay Kepler image</button>}
    </div>}
    <MissionMedia key={name} clips={imageClips(name)} label="Transit sonification" />
    <p className="sources"><a href={exoplanetUrl(system)}>{system.id} · NASA Exoplanet Archive</a></p>
  </>
}

export function ExoplanetCredit() {
  return <p className="sources">Confirmed planets from the <a href={exoplanetSource}>NASA Exoplanet Archive</a>, retrieved {exoplanetRetrieved}.</p>
}

export function KeplerDiscoveries({ viewAvailable, onView, onReplay }: {
  viewAvailable: boolean; onView: (system: ExoplanetSystem) => void; onReplay: (observation: Observation) => void
}) {
  const catalog = useDataset(exoplanetCatalog)
  const [limit, setLimit] = useState(galleryInitial)
  const counts = useMemo(() => catalog && {
    kepler: countDiscoveries(catalog, 'Kepler'),
    k2: countDiscoveries(catalog, 'K2'),
  }, [catalog])
  return <details className="mission-group" data-tone="observation" open>
    <summary>Planet discoveries</summary>
    <div className="mission-group-list">
      {counts && <p>
        The NASA Exoplanet Archive lists {counts.kepler.planets.toLocaleString('en-US')} confirmed planets found by Kepler
        around {counts.kepler.hosts.toLocaleString('en-US')} stars, and {counts.k2.planets.toLocaleString('en-US')} found by K2
        around {counts.k2.hosts.toLocaleString('en-US')} stars.
      </p>}
      <p className="muted">Open a system to see its planets, or view it on the sky.</p>
      {keplerDiscoveries.slice(0, limit).map(system => (
        <details key={system.id} className="mission-entry">
          <summary>
            <strong style={{ color: exoplanetGroups[system.group].color }}>{exoplanetName(system)}</strong>{' '}
            <small>{planetCount(system)}{system.ly !== undefined && ' · ' + formatExoplanetDistance(system.ly)}</small>
          </summary>
          <div className="mission-entry-body">
            <ExoplanetDetails system={system} onReplay={onReplay}>
              <button type="button" className="quiet" disabled={!viewAvailable} onClick={() => onView(system)}>View on the sky</button>
            </ExoplanetDetails>
          </div>
        </details>
      ))}
      <GalleryMore remaining={keplerDiscoveries.length - limit}
        onMore={count => setLimit(value => value + count)} onAll={() => setLimit(keplerDiscoveries.length)} />
      <ExoplanetCredit />
    </div>
  </details>
}
