import PlaybackIcon from './PlaybackIcon'
import { useEffect, useRef, useState } from 'react'
import { apolloMissions, artemisMissions, departureSource, earthOrbitSource, landingPhotos, landingSource } from './lunarMissions'
import type { LunarMission } from './lunarMissions'
import { historyEpoch, loadFlightTrack } from './LunarHistory'
import type { FlightTrack, LunarHistory } from './LunarHistory'

type SetView = (view: LunarHistory, refit?: boolean, play?: boolean) => void
type Playback = { playing: boolean; onTogglePlayback: () => void }

const dateLabel = (epoch: number) => new Date(epoch).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
const kilometers = (value: number) => Math.round(value).toLocaleString('en-US') + ' km'
const coordinate = (value: number, positive: string, negative: string) =>
  Math.abs(value).toFixed(5) + '° ' + (value < 0 ? negative : positive)

function FlightControls({ mission, history, onView, playing, onTogglePlayback }: {
  mission: LunarMission; history: LunarHistory | null; onView: SetView
} & Playback) {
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
      <div className="lunar-actions lunar-flight-actions">
        <button type="button" className="quiet lunar-highlight playback-square"
          aria-label={active && playing ? 'Pause flight replay' : 'Play flight replay'}
          title={active && playing ? 'Pause flight replay' : 'Play flight replay'}
          onClick={active ? onTogglePlayback : () => onView({ kind: 'track', mission, track, index: 0, follow: true }, true, true)}>
          <PlaybackIcon kind={active && playing ? 'pause' : 'play'} />
        </button>
        <button type="button" className="quiet" onClick={() => showSample(index)}>{active ? 'Fit flight path' : 'View recorded flight path'}</button>
        <button type="button" className="quiet" onClick={() => showSample(track.nearestMoon, true, true)}>Zoom to closest approach</button>
      </div>
      <fieldset className="visit-picker">
        <legend>Recorded flight positions</legend>
        <label htmlFor="lunar-flight-time">Flight time</label>
        <input type="range" id="lunar-flight-time" min={0} max={track.samples.length - 1} step={1} value={index}
          aria-valuetext={dateLabel(active ? historyEpoch(history) : sample.epoch)} onChange={event => showSample(Number(event.currentTarget.value), !active)} />
        <p>{dateLabel(active ? historyEpoch(history) : sample.epoch)} · {kilometers(sample.moonRange)} from the Moon’s center</p>
      </fieldset>
      <p className="muted">The path is shown in a moving Earth–Moon frame, scaled to the separation at the selected time. The Orion model is enlarged for visibility. Playback begins at the first archived position, after launch.</p>
    </>
  )
}

function MissionDetails({ mission, history, onView, onBack, playing, onTogglePlayback }: {
  mission: LunarMission; history: LunarHistory | null; onView: SetView; onBack: () => void
} & Playback) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  const { departure, landing, orbits } = mission

  return (
    <section className="lunar-mission-detail" aria-label={mission.name}>
      <button type="button" className="quiet" onClick={onBack}>Back</button>
      <h2 ref={heading} tabIndex={-1} className="mission-subheading">{mission.name}</h2>
      <p className="muted">{mission.period} · {mission.status}</p>
      <p>{mission.description}</p>
      {mission.track && <FlightControls mission={mission} history={history} onView={onView} playing={playing} onTogglePlayback={onTogglePlayback} />}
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
        <p className="muted">Earth departure marks the published injection position and shows the parking orbit for context. {mission.id === 'apollo-13'
          ? 'The flyby and return views highlight the Moon at the recorded times. No spacecraft position is plotted for those events.'
          : 'Lunar arrival and return show the published orbit shape with an illustrative spacecraft marker. The marker is not a recorded position.'}</p>
      </>}
      {orbits && <>
        <h3>Published orbit shapes</h3>
        <div className="lunar-orbit-list">
          {orbits.map(orbit => {
            const active = history?.kind === 'orbit' && history.mission.id === mission.id && history.orbit === orbit
            const pause = active && playing
            return (
            <button type="button" className="quiet orbit-playback" key={orbit.label}
              aria-label={(pause ? 'Pause ' : 'Play ') + orbit.label}
              onClick={active ? onTogglePlayback : () => onView({
              kind: 'orbit', mission, orbit, follow: true,
              epoch: Date.parse(orbit.center === 'earth' ? departure?.date ?? mission.reference! : mission.reference!),
            }, true, true)}>
              <strong><PlaybackIcon kind={pause ? 'pause' : 'play'} />{orbit.label}</strong>
              <small>{kilometers(orbit.nearKm)} to {kilometers(orbit.farKm)} altitude{orbit.inclination !== undefined && ' · ' + orbit.inclination + '° inclination'}</small>
            </button>
            )
          })}
        </div>
        <p className="muted">These ellipses use NASA’s published low and high altitudes and inclination where available. Their orientation is illustrative. Playback illustrates one orbit with an enlarged Apollo command and service module. The displayed positions are modeled.</p>
      </>}
      {landing && <>
        <h3>{landing.name}</h3>
        <p className="muted">{coordinate(landing.lat, 'N', 'S')} · {coordinate(landing.lon, 'E', 'W')}<br />{dateLabel(Date.parse(landing.date))}</p>
        <button type="button" className="quiet lunar-highlight" onClick={() => onView({ kind: 'site', mission, site: landing, epoch: Date.parse(landing.date) })}>Zoom to landing site</button>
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

export default function LunarMissionCatalog({ history, onView, selected, onSelect, playing, onTogglePlayback }: {
  history: LunarHistory | null
  onView: SetView
  selected: LunarMission | null
  onSelect: (mission: LunarMission | null) => void
} & Playback) {
  const openedFrom = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (selected === null) openedFrom.current?.focus()
  }, [selected])

  return (
    <>
      <section className="lunar-catalog" hidden={selected !== null}>
        <h2 className="mission-subheading">Lunar missions</h2>
        {[{ label: 'Apollo', list: apolloMissions }, { label: 'Artemis', list: artemisMissions }].map(program => (
          <details key={program.label} className="mission-menu">
            <summary>{program.label}</summary>
            {program.list.map(mission => (
              <button key={mission.id} type="button" className="mission" onClick={event => {
                openedFrom.current = event.currentTarget
                onSelect(mission)
              }}>
                <span className="mission-dot" aria-hidden="true" />
                <span><strong>{mission.name}</strong><small>{mission.period} - {mission.status}</small></span>
              </button>
            ))}
          </details>
        ))}
      </section>
      {selected && <MissionDetails key={selected.id} mission={selected} history={history} onView={onView}
        onBack={() => onSelect(null)} playing={playing} onTogglePlayback={onTogglePlayback} />}
    </>
  )
}
