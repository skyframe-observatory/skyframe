import { useEffect, useRef, useState } from 'react'
import { apolloMissions, artemisMissions, departureSource, earthOrbitSource, landingPhotos, landingSource } from './lunarMissions'
import type { LunarMission } from './lunarMissions'
import { loadFlightTrack } from './LunarHistory'
import type { FlightTrack, LunarHistory } from './LunarHistory'

type SetView = (view: LunarHistory, refit?: boolean) => void

const dateLabel = (epoch: number) => new Date(epoch).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
const kilometers = (value: number) => Math.round(value).toLocaleString('en-US') + ' km'
const coordinate = (value: number, positive: string, negative: string) =>
  Math.abs(value).toFixed(5) + '° ' + (value < 0 ? negative : positive)

function FlightControls({ mission, history, onView }: { mission: LunarMission; history: LunarHistory | null; onView: SetView }) {
  const [track, setTrack] = useState<FlightTrack | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    loadFlightTrack(mission.id, controller.signal).then(loaded => {
      if (!controller.signal.aborted) setTrack(loaded)
    }).catch(() => {
      if (!controller.signal.aborted) setError(true)
    })
    return () => controller.abort()
  }, [mission.id])

  if (!track) return <p role="status">{error ? 'The local flight data could not load. Open the NASA trajectory source for the archive.' : 'Loading archived flight positions…'}</p>

  const active = history?.kind === 'track' && history.mission.id === mission.id
  const index = active ? history.index : track.nearestMoon
  const sample = track.samples[index]
  const showSample = (next: number, refit = true, focusMoon = false) => onView({ kind: 'track', mission, track, index: next, focusMoon }, refit)

  return (
    <>
      <div className="lunar-actions">
        <button type="button" className="quiet" onClick={() => showSample(index)}>{active ? 'Fit flight path' : 'View recorded flight path'}</button>
        <button type="button" className="quiet" onClick={() => showSample(track.nearestMoon, true, true)}>Zoom to closest approach</button>
      </div>
      <fieldset className="visit-picker">
        <legend>Recorded flight positions</legend>
        <label htmlFor="lunar-flight-time">Flight time</label>
        <input type="range" id="lunar-flight-time" min={0} max={track.samples.length - 1} step={1} value={index}
          aria-valuetext={dateLabel(sample.epoch)} onChange={event => showSample(Number(event.currentTarget.value), !active)} />
        <p>{dateLabel(sample.epoch)} · {kilometers(sample.moonRange)} from the Moon’s center</p>
      </fieldset>
      <p className="muted">The path is shown in a moving Earth–Moon frame, scaled to the separation at the selected time. The dot marks the selected archived position.</p>
    </>
  )
}

function MissionDetails({ mission, history, onView, onBack }: { mission: LunarMission; history: LunarHistory | null; onView: SetView; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  const { departure, landing, orbits } = mission

  return (
    <section className="lunar-mission-detail" aria-label={mission.name}>
      <button type="button" className="quiet" onClick={onBack}>All lunar missions</button>
      <h2 ref={heading} tabIndex={-1} className="mission-subheading">{mission.name}</h2>
      <p className="muted">{mission.period} · {mission.status}</p>
      <p>{mission.description}</p>
      {mission.track && <FlightControls mission={mission} history={history} onView={onView} />}
      {departure && <>
        <h3>Earth to Moon</h3>
        <div className="lunar-actions">
          <button type="button" className="quiet" onClick={() => onView({ kind: 'departure', mission, departure, epoch: Date.parse(departure.date) })}>Earth departure</button>
          {mission.reference && <button type="button" className="quiet" onClick={() => onView({
            kind: 'phase', mission, phase: mission.id === 'apollo-13' ? 'Lunar flyby' : 'Arrival at Moon', epoch: Date.parse(mission.reference!),
          })}>{mission.id === 'apollo-13' ? 'Lunar flyby' : 'Arrival at Moon'}</button>}
          {mission.returnBurn && <button type="button" className="quiet" onClick={() => onView({
            kind: 'phase', mission, phase: 'Return burn', epoch: Date.parse(mission.returnBurn!),
          })}>Return burn</button>}
        </div>
        <p className="muted">The departure marker shows the published translunar injection position. Arrival and return show where Earth and the Moon were at those milestones. See the NASA timeline for the full flight sequence.</p>
      </>}
      {orbits && <>
        <h3>Published orbit shapes</h3>
        <div className="lunar-orbit-list">
          {orbits.map(orbit => (
            <button type="button" className="quiet" key={orbit.label} onClick={() => onView({
              kind: 'orbit', mission, orbit,
              epoch: Date.parse(orbit.center === 'earth' ? departure?.date ?? mission.reference! : landing?.date ?? mission.reference!),
            })}>
              <strong>{orbit.label}</strong>
              <small>{kilometers(orbit.nearKm)} to {kilometers(orbit.farKm)} altitude{orbit.inclination !== undefined && ' · ' + orbit.inclination + '° inclination'}</small>
            </button>
          ))}
        </div>
        <p className="muted">These ellipses use NASA’s published low and high altitudes and inclination where available. Their orientation is illustrative. They represent orbit shapes, with no time-stamped spacecraft position.</p>
      </>}
      {landing && <>
        <h3>{landing.name}</h3>
        <p className="muted">{coordinate(landing.lat, 'N', 'S')} · {coordinate(landing.lon, 'E', 'W')}<br />{dateLabel(Date.parse(landing.date))}</p>
        <button type="button" className="quiet" onClick={() => onView({ kind: 'site', mission, site: landing, epoch: Date.parse(landing.date) })}>Zoom to landing site</button>
        <figure>
          <img src={import.meta.env.BASE_URL + 'lunar-missions/' + mission.id + '-site.webp'}
            alt={'Lunar Reconnaissance Orbiter close-up of ' + landing.name} loading="lazy" />
          <figcaption>Lunar Reconnaissance Orbiter imagery. <a href={landingPhotos}>NASA landing site imagery</a></figcaption>
        </figure>
      </>}
      {mission.polar && <button type="button" className="quiet" onClick={() => onView({ kind: 'polar', mission, epoch: Date.now() })}>Explore south pole region</button>}
      {mission.image && <figure>
        <img src={import.meta.env.BASE_URL + 'lunar-missions/' + mission.image.file + '.webp'} alt={mission.image.alt} loading="lazy" />
        <figcaption>{mission.image.caption} <a href={mission.image.source}>NASA image source</a></figcaption>
      </figure>}
      <div className="sources lunar-mission-sources">
        <a href={mission.source}>NASA mission source</a>
        {mission.timelineSource && <a href={mission.timelineSource}>NASA flight timeline</a>}
        {mission.track && <a href={mission.track.source}>{mission.track.credit}</a>}
        {departure && <a href={departureSource}>NASA departure data</a>}
        {orbits && mission.departure && <a href={earthOrbitSource}>NASA Earth orbit data</a>}
        {landing && <><a href={landingSource}>NASA landing coordinates</a><a href={landing.photoSource}>Apollo Lunar Surface Journal</a></>}
      </div>
    </section>
  )
}

export default function LunarMissionCatalog({ history, onView }: { history: LunarHistory | null; onView: SetView }) {
  const [selected, setSelected] = useState<LunarMission | null>(null)
  const group = useRef<HTMLHeadingElement>(null)
  const backToList = useRef(false)

  useEffect(() => {
    if (selected === null && backToList.current) {
      group.current?.focus()
      backToList.current = false
    }
  }, [selected])

  if (selected) return <MissionDetails key={selected.id} mission={selected} history={history} onView={onView}
    onBack={() => { backToList.current = true; setSelected(null) }} />

  return (
    <section className="lunar-catalog">
      <h2 ref={group} tabIndex={-1} className="mission-subheading">Lunar missions</h2>
      {[{ label: 'Apollo', list: apolloMissions }, { label: 'Artemis', list: artemisMissions }].map(program => (
        <details key={program.label} className="mission-menu">
          <summary>{program.label}</summary>
          {program.list.map(mission => (
            <button key={mission.id} type="button" className="mission" onClick={() => setSelected(mission)}>
              <span className="mission-dot" aria-hidden="true" />
              <span><strong>{mission.name}</strong><small>{mission.period} · {mission.status}</small></span>
            </button>
          ))}
        </details>
      ))}
    </section>
  )
}
