import { useState } from 'react'
import { AllMoonsToggle, MoonOrbitControls } from '../jupiter/JupiterMoonCatalog'
import { jupiterMoonGravity } from '../../scene/bodies/jupiterSystem'
import { otherSaturnMoons, saturnMoonIds, saturnMoonProfiles, saturnMoonRecord } from '../../scene/bodies/saturnSystem'
import type { SaturnMoonId } from '../../scene/bodies/saturnSystem'
import { saturnDiscoverySource, saturnElementsSource, saturnPhysicalSource } from './saturnMissions'
import { MoonGroupFilterControls, moonMatchesGroupFilter } from '../moonGroupFilter'
import type { MoonGroupFilter } from '../moonGroupFilter'
import { systemAuditCheckpoints } from '../systemAudit'

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })
const gravity = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 })

export function SaturnAllMoons({ pressed, onToggle }: { pressed: boolean; onToggle: () => void }) {
  return <>
    <AllMoonsToggle pressed={pressed} onToggle={onToggle} />
    <p className="muted">Draws {otherSaturnMoons.length + saturnMoonIds.length} moon paths. Hover the smaller moons for names and zoom out to see the distant orbits. The view stays on as you move between Saturn and its moons.</p>
  </>
}

export default function SaturnMoonCatalog({ onSelect, showAllMoons, onToggleAllMoons, hideMoonOrbits, onToggleHideMoonOrbits }: {
  onSelect: (id: SaturnMoonId) => void
  showAllMoons: boolean
  onToggleAllMoons: () => void
  hideMoonOrbits: boolean
  onToggleHideMoonOrbits: () => void
}) {
  const [query, setQuery] = useState('')
  const [groupFilter, setGroupFilter] = useState<MoonGroupFilter>('all')
  const filter = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')
  const matches = (name: string) => filter(name).includes(filter(query))
  const untracked = 'S/2009 S 1'
  const showMajor = groupFilter === 'all' || groupFilter === 'major'
  const showOther = groupFilter !== 'major'
  const saturnCheckpoint = systemAuditCheckpoints.find(item => item.system === 'Saturn')
  return (
    <>
      <h2 className="mission-subheading">Moons</h2>
      <MoonOrbitControls showAllMoons={showAllMoons} onToggleAllMoons={onToggleAllMoons}
        hideMoonOrbits={hideMoonOrbits} onToggleHideMoonOrbits={onToggleHideMoonOrbits} />
      <MoonGroupFilterControls value={groupFilter} onChange={setGroupFilter} />
      <p className="muted">Draws {otherSaturnMoons.length + saturnMoonIds.length} moon paths. Hover the smaller moons for names and zoom out to see the distant orbits. The view stays on as you move between Saturn and its moons.</p>
      {showMajor && saturnMoonIds.map(id => {
        const moon = saturnMoonRecord(id)
        return <button key={id} type="button" className="mission" style={{ color: saturnMoonProfiles[id].color }} onClick={() => onSelect(id)}>
          <span className="mission-dot" aria-hidden="true" />
          <span><strong>{moon.name}</strong><small>{number.format(moon.orbitKm)} km mean distance · {gravity.format(jupiterMoonGravity(moon)!)} m/s²</small></span>
        </button>
      })}
      {showOther && <details className="mission-group" open={groupFilter === 'inner' || groupFilter === 'irregular' || undefined}>
        <summary>Other recognized moons ({otherSaturnMoons.length + 1})</summary>
        <div className="mission-group-list">
          <label className="help-search">Moon name
            <input value={query} onChange={event => setQuery(event.currentTarget.value)} placeholder="Search names or designations" />
          </label>
          {(['inner', 'irregular'] as const).map(group => {
            if (!moonMatchesGroupFilter(groupFilter, group, false)) return null
            const moons = otherSaturnMoons.filter(moon => moon.group === group && matches(moon.name))
            const showUntracked = group === 'inner' && matches(untracked)
            if (!moons.length && !showUntracked) return null
            return <section key={group}>
              <h3>{group === 'inner' ? 'Inner moons' : 'Irregular moons'}</h3>
              {moons.map(moon => <p key={moon.id}><strong>{moon.name}</strong> <span className="muted">
                {number.format(moon.orbitKm)} km from Saturn · {number.format(moon.periodDays)} days · {moon.inclination > 90 ? 'Retrograde' : 'Prograde'}
                {moon.radiusKm == null ? '' : ' · ' + number.format(moon.radiusKm) + ' km mean radius'}
              </span></p>)}
              {showUntracked && <p><strong>{untracked}</strong> <span className="muted">B-ring moonlet · No JPL mean elements available</span></p>}
            </section>
          })}
          {!matches(untracked) && !otherSaturnMoons.some(moon => matches(moon.name)) && <p className="muted">No moon matches that name.</p>}
        </div>
      </details>}
      {saturnCheckpoint && <p className="muted">Audit checkpoint · {saturnCheckpoint.moon}</p>}
      <p className="sources"><a href={saturnDiscoverySource}>JPL confirmed moons</a><a href={saturnElementsSource}>JPL mean orbital elements</a><a href={saturnPhysicalSource}>JPL physical parameters</a><a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html">NASA ring data</a></p>
    </>
  )
}
