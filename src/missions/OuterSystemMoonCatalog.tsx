import { useState } from 'react'
import { AllMoonsToggle, MoonOrbitControls } from './jupiter/JupiterMoonCatalog'
import { jupiterMoonGravity } from '../scene/bodies/jupiterSystem'
import type { JupiterMoonRecord } from '../scene/bodies/jupiterSystem'
import { ringSources } from '../scene/bodies/planetRings'
import { MoonGroupFilterControls, moonMatchesGroupFilter } from './moonGroupFilter'
import type { MoonGroupFilter } from './moonGroupFilter'
import { systemAuditCheckpoints } from './systemAudit'

type OuterSystem = 'uranus' | 'neptune' | 'pluto'

const km = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 })

export function OuterSystemAllMoons({ host, count, pressed, onToggle }: { host: string; count: number; pressed: boolean; onToggle: () => void }) {
  return <>
    <AllMoonsToggle pressed={pressed} onToggle={onToggle} />
    <p className="muted">Draws {count} moon paths. Hover the smaller moons for their names and zoom out to see the distant orbits. The paths stay on while you explore {host} and its moons.</p>
  </>
}

export default function OuterSystemMoonCatalog<MoonId extends string>({ planet, host, moons, featured, onSelect, showAllMoons = false, onToggleAllMoons, hideMoonOrbits, onToggleHideMoonOrbits }: {
  planet: OuterSystem
  host: string
  moons: JupiterMoonRecord[]
  featured: { id: MoonId; color: string; moon: JupiterMoonRecord }[]
  onSelect: (id: MoonId) => void
  showAllMoons?: boolean
  onToggleAllMoons?: () => void
  hideMoonOrbits?: boolean
  onToggleHideMoonOrbits?: () => void
}) {
  const [query, setQuery] = useState('')
  const [groupFilter, setGroupFilter] = useState<MoonGroupFilter>('all')
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '')
  const other = moons.filter(moon => !featured.some(entry => entry.id === moon.id))
  const matches = other.filter(moon => normalize(moon.name).includes(normalize(query)))
  const showMajor = groupFilter === 'all' || groupFilter === 'major'
  const showOther = groupFilter !== 'major' && other.length > 0
  const checkpoint = systemAuditCheckpoints.find(item =>
    item.system.toLowerCase() === (planet === 'pluto' ? 'pluto' : planet))
  const useGroupFilter = planet !== 'pluto'
  return <>
    <h2 className="mission-subheading">Moons</h2>
    {onToggleHideMoonOrbits && <MoonOrbitControls showAllMoons={showAllMoons} onToggleAllMoons={onToggleAllMoons}
      hideMoonOrbits={Boolean(hideMoonOrbits)} onToggleHideMoonOrbits={onToggleHideMoonOrbits} />}
    {onToggleAllMoons && !onToggleHideMoonOrbits && <OuterSystemAllMoons host={host} count={moons.length} pressed={showAllMoons} onToggle={onToggleAllMoons} />}
    {onToggleAllMoons && onToggleHideMoonOrbits && <p className="muted">Draws {moons.length} moon paths. Hover the smaller moons for their names and zoom out to see the distant orbits. The paths stay on while you explore {host} and its moons.</p>}
    {useGroupFilter && <MoonGroupFilterControls value={groupFilter} onChange={setGroupFilter} />}
    {planet === 'pluto' && <p className="muted">Charon’s distance is measured from Pluto. The four smaller moons orbit the pair’s common center of mass.</p>}
    {showMajor && featured.map(({ id, color, moon }) => {
      const gravity = jupiterMoonGravity(moon)
      return <button key={id} type="button" className="mission" style={{ color }} onClick={() => onSelect(id)}>
        <span className="mission-dot" aria-hidden="true" />
        <span><strong>{moon.name}</strong><small>{km.format(moon.orbitKm)} km mean distance{gravity !== null && ' · ' + decimal.format(gravity) + ' m/s²'}</small></span>
      </button>
    })}
    {showOther && <details className="mission-group" open={groupFilter === 'inner' || groupFilter === 'irregular' || undefined}>
      <summary>Other recognized moons ({other.length})</summary>
      <div className="mission-group-list">
        <label className="help-search">Moon name
          <input value={query} onChange={event => setQuery(event.currentTarget.value)} placeholder="Search names or designations" />
        </label>
        {(['inner', 'irregular'] as const).map(group => {
          if (useGroupFilter && !moonMatchesGroupFilter(groupFilter, group, false)) return null
          const groupMoons = matches.filter(moon => moon.group === group)
          if (!groupMoons.length) return null
          return <section key={group}>
            <h3>{group === 'inner' ? 'Inner moons' : 'Irregular moons'}</h3>
            {groupMoons.map(moon => <p key={moon.id}><strong>{moon.name}</strong> <span className="muted">
              {km.format(moon.orbitKm)} km from {host} · {decimal.format(moon.periodDays)} days · {moon.inclination > 90 ? 'Retrograde' : 'Prograde'}
              {moon.radiusKm == null ? '' : ' · ' + decimal.format(moon.radiusKm) + ' km mean radius'}
            </span></p>)}
          </section>
        })}
        {!matches.length && <p className="muted">No moon matches that name.</p>}
      </div>
    </details>}
    {checkpoint && <p className="muted">Audit checkpoint · {checkpoint.moon}</p>}
    <p className="sources">
      <a href={'https://science.nasa.gov/' + (planet === 'pluto' ? 'dwarf-planets/pluto' : planet) + '/moons/'}>NASA moon catalog</a>
      <a href="https://ssd.jpl.nasa.gov/sats/elem/">JPL mean orbital elements</a>
      <a href="https://ssd.jpl.nasa.gov/sats/phys_par/">JPL physical parameters</a>
      {planet !== 'pluto' && <a href={ringSources[planet]}>NASA PDS ring data</a>}
    </p>
  </>
}
