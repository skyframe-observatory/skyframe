import { useMemo, useState } from 'react'
import { galileanMoons, jupiterMoonCatalog, jupiterMoonGravity, jupiterMoonIds, jupiterMoonRecord } from '../../scene/bodies/jupiterSystem'
import type { JupiterMoonId, JupiterMoonRecord } from '../../scene/bodies/jupiterSystem'
import { missionGroupTone } from '../missionGroupTone'
import { jupiterElementsSource, jupiterPhysicalSource } from './jupiterMissions'

const distance = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const precise = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 })

function orbitFact(moon: JupiterMoonRecord) {
  const period = moon.periodDays < 2
    ? precise.format(moon.periodDays * 24) + ' hours'
    : precise.format(moon.periodDays) + ' days'
  const direction = moon.inclination > 90 ? 'retrograde' : 'prograde'
  const radius = moon.radiusKm === null ? '' : ' Mean radius ' + precise.format(moon.radiusKm) + ' km.'
  return 'Mean orbit ' + distance.format(moon.orbitKm) + ' km from Jupiter · ' + period + ' · eccentricity ' + precise.format(moon.eccentricity) + ' · inclination ' + precise.format(moon.inclination) + '° (' + direction + ').' + radius
}

export default function JupiterMoonCatalog({ onSelect }: { onSelect: (id: JupiterMoonId) => void }) {
  const [query, setQuery] = useState('')
  const inner = jupiterMoonCatalog.filter(moon => moon.group === 'inner')
  const irregular = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return jupiterMoonCatalog.filter(moon => moon.group === 'irregular' && (!needle || moon.name.toLowerCase().includes(needle)))
  }, [query])

  return (
    <>
      <h2 className="mission-subheading">Moons</h2>
      <p className="muted">Io, Europa, Ganymede, and Callisto are in the scene. Their places use JPL mean elements and are approximate. Every other moon below is from the same JPL list.</p>
      {jupiterMoonIds.map(id => (
        <button key={id} type="button" className="mission" style={{ color: galileanMoons[id].color }} onClick={() => onSelect(id)}>
          <span className="mission-dot" aria-hidden="true" />
          <span><strong>{jupiterMoonRecord(id).name}</strong><small>Galilean moon · {distance.format(jupiterMoonRecord(id).orbitKm)} km from Jupiter · {precise.format(jupiterMoonGravity(jupiterMoonRecord(id))!)} m/s²</small></span>
        </button>
      ))}
      <details className="mission-group" data-tone={missionGroupTone('Orbit and flyby')}>
        <summary>Inner moons</summary>
        <div className="mission-group-list">
          {inner.map(moon => (
            <p key={moon.id}><strong>{moon.name}</strong> <span className="muted">{orbitFact(moon)}</span></p>
          ))}
        </div>
      </details>
      <details className="mission-group">
        <summary>Other recognized moons</summary>
        <div className="mission-group-list">
          <label className="help-search">
            Moon name
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search 107 moons" />
          </label>
          {irregular.map(moon => (
            <p key={moon.id}><strong>{moon.name}</strong> <span className="muted">{orbitFact(moon)}</span></p>
          ))}
          {!irregular.length && <p className="muted">No moon matches that name.</p>}
        </div>
      </details>
      <p className="sources">
        <a href={jupiterElementsSource}>JPL mean orbital elements</a>
        <a href={jupiterPhysicalSource}>JPL physical parameters</a>
      </p>
    </>
  )
}
