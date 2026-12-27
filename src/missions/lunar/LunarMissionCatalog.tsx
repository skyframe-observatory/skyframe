import GalleryMore, { galleryInitial } from '../../ui/GalleryMore'
import MissionImage from '../MissionImage'
import PlaybackIcon from '../../ui/PlaybackIcon'
import { useEffect, useRef, useState } from 'react'
import { apolloMissions, artemisMissions, departureSource, earthOrbitSource, landingPhotos, landingSource } from './lunarMissions'
import { roboticLunarMissions } from './roboticLunarMissions'
import type { LunarMission } from './lunarMissions'
import { historyEpoch, loadFlightTrack, playbackDuration, playbackElapsed, seekPlayback } from './LunarHistory'
import type { FlightTrack, LunarHistory, PlayableHistory } from './LunarHistory'
import { missionGroupTone } from '../missionGroupTone'
import InspectCraftButton from '../InspectCraftButton'
import { craftForMission } from '../craftModels'
import type { CraftId } from '../craftModels'

type SetView = (view: LunarHistory, refit?: boolean, play?: boolean) => void
type Playback = { playing: boolean; onTogglePlayback: () => void }

const dateLabel = (epoch: number) => new Date(epoch).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
const kilometers = (value: number) => Math.round(value).toLocaleString('en-US') + ' km'
const coordinate = (value: number, positive: string, negative: string) =>
  Math.abs(value).toFixed(5) + '° ' + (value < 0 ? negative : positive)

function FlightControls({ mission, history, onView, playing, onTogglePlayback, onInspectCraft }: {
  mission: LunarMission; history: LunarHistory | null; onView: SetView; onInspectCraft?: (id: CraftId) => void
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
  const view: PlayableHistory = active ? history : { kind: 'track', mission, track, index: track.nearestMoon }
  const sample = track.samples[view.index]
  const duration = playbackDuration(view)
  const beginning = track.samples[0].epoch
  const events = [
    { label: 'Archive start', epoch: beginning },
    { label: 'Closest lunar approach', epoch: track.samples[track.nearestMoon].epoch },
    ...(mission.track?.events?.entries.map(event => ({ label: event.label, epoch: Date.parse(event.date) })) ?? []),
    { label: 'Archive end', epoch: beginning + duration },
  ].filter(event => event.epoch >= beginning && event.epoch <= beginning + duration)
    .sort((left, right) => left.epoch - right.epoch)
  const jump = (epoch: number) => onView(seekPlayback(view, epoch - beginning), !active)
  const fitPath = () => onView({ ...view, follow: false, focusMoon: false })
  const zoomClosest = () => onView({ kind: 'track', mission, track, index: track.nearestMoon, focusMoon: true })

  return (
    <>
      <div className="lunar-actions lunar-flight-actions">
        <button type="button" className="quiet lunar-highlight playback-square"
          aria-label={active && playing ? 'Pause flight replay' : 'Play flight replay'}
          title={active && playing ? 'Pause flight replay' : 'Play flight replay'}
          onClick={active ? onTogglePlayback : () => onView({ kind: 'track', mission, track, index: 0, follow: true }, true, true)}>
          <PlaybackIcon kind={active && playing ? 'pause' : 'play'} />
        </button>
        <button type="button" className="quiet" onClick={fitPath}>{active ? 'Fit flight path' : 'View recorded flight path'}</button>
        <button type="button" className="quiet" onClick={zoomClosest}>Zoom to closest approach</button>
        {onInspectCraft && craftForMission({ missionId: mission.id }) && (
          <InspectCraftButton craftId={craftForMission({ missionId: mission.id })!} onInspect={onInspectCraft} />
        )}
      </div>
      <fieldset className="visit-picker">
        <legend>Recorded flight positions</legend>
        <label htmlFor="lunar-flight-time">Flight time</label>
        <input type="range" id="lunar-flight-time" min={0} max={1000} step={1} value={Math.round(playbackElapsed(view) / duration * 1000)}
          aria-valuetext={dateLabel(historyEpoch(view))}
          onChange={event => jump(beginning + Number(event.currentTarget.value) * duration / 1000)} />
        <div className="replay-events" role="group" aria-label="Flight timeline events">
          {events.map(event => (
            <button type="button" key={event.label} className="quiet" title={dateLabel(event.epoch)}
              onClick={() => jump(event.epoch)}>{event.label}</button>
          ))}
        </div>
        {mission.track?.events && <a className="replay-event-source" href={mission.track.events.source}>Mission event times</a>}
        <p>{dateLabel(historyEpoch(view))} · {kilometers(sample.moonRange)} from the Moon’s center</p>
      </fieldset>
      <p className="muted">The path is shown in a moving Earth–Moon frame, scaled to the separation at the selected time. Use Inspect Craft for the NASA spacecraft model. Playback begins at the first archived position, after launch.</p>
    </>
  )
}

export function LunarMissionDetails({ mission, history, onView, onBack, hideBack, playing, onTogglePlayback, onInspectCraft }: {
  mission: LunarMission; history: LunarHistory | null; onView: SetView; onBack: () => void; hideBack?: boolean; onInspectCraft?: (id: CraftId) => void
} & Playback) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (!hideBack) heading.current?.focus() }, [hideBack])
  const { departure, landing, orbits } = mission
  const robotic = roboticLunarMissions.includes(mission)
  const craftId = craftForMission({ missionId: mission.id })

  return (
    <section className="lunar-mission-detail" aria-label={mission.name}>
      {!hideBack && <button type="button" className="quiet" onClick={onBack}>Back</button>}
      {!hideBack && <h2 ref={heading} tabIndex={-1} className="mission-subheading">{mission.name}</h2>}
      {hideBack && <p className="muted">{mission.period} · {mission.status}</p>}
      {!hideBack && <p className="muted">{mission.period} · {mission.status}</p>}
      <p>{mission.description}</p>
      {!mission.track && craftId && onInspectCraft && <InspectCraftButton craftId={craftId} onInspect={onInspectCraft} />}
      {mission.track && <FlightControls mission={mission} history={history} onView={onView} playing={playing} onTogglePlayback={onTogglePlayback} onInspectCraft={onInspectCraft} />}
      {departure && <>
        <h3>Mission events</h3>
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
        <p className="muted">{coordinate(landing.lat, 'N', 'S')} · {coordinate(landing.lon, 'E', 'W')}<br />{landing.date.length === 10 ? landing.date + ' (date only)' : dateLabel(Date.parse(landing.date))}</p>
        <button type="button" className="quiet lunar-highlight" onClick={() => onView({ kind: 'site', mission, site: landing, epoch: Date.parse(landing.date) })}>Zoom to landing site</button>
        {!robotic && <figure>
          <MissionImage src={import.meta.env.BASE_URL + 'lunar-missions/' + mission.id + '-site.webp'}
            alt={'Lunar Reconnaissance Orbiter close-up of ' + landing.name} title={landing.name}
            caption={<a href={landingPhotos}>NASA Lunar Reconnaissance Orbiter imagery</a>} />
          <figcaption>Lunar Reconnaissance Orbiter imagery. <a href={landingPhotos}>NASA landing site imagery</a></figcaption>
        </figure>}
      </>}
      {mission.polar && <button type="button" className="quiet" onClick={() => onView({ kind: 'polar', mission, epoch: Date.now() })}>Explore south pole region</button>}
      {mission.image && <figure>
        <MissionImage src={import.meta.env.BASE_URL + (mission.image.archive ? 'mission-history/' + mission.image.file : 'lunar-missions/' + mission.image.file + '.webp')}
          alt={mission.image.alt} title={mission.name}
          caption={<>{mission.image.caption} <a href={mission.image.source}>NASA image source</a></>} />
        <figcaption>{mission.image.caption} <a href={mission.image.source}>NASA image source</a></figcaption>
      </figure>}
      <div className="sources lunar-mission-sources">
        <a href={mission.source}>NASA mission source</a>
        {mission.timelineSource && <a href={mission.timelineSource}>NASA flight timeline</a>}
        {mission.track && <a href={mission.track.source}>{mission.track.credit}</a>}
        {departure && <a href={departureSource}>NASA departure data</a>}
        {orbits && mission.departure && <a href={earthOrbitSource}>NASA Earth orbit data</a>}
        {landing && (robotic ? <a href={landing.photoSource}>Landing coordinates source</a> : <><a href={landingSource}>NASA landing coordinates</a><a href={landing.photoSource}>Apollo Lunar Surface Journal</a></>)}
      </div>
    </section>
  )
}

export default function LunarMissionCatalog({ history, onView, selected, onSelect, playing, onTogglePlayback, onInspectCraft }: {
  history: LunarHistory | null
  onView: SetView
  selected: LunarMission | null
  onSelect: (mission: LunarMission | null) => void
  onInspectCraft?: (id: CraftId) => void
} & Playback) {
  const openedFrom = useRef<HTMLButtonElement | null>(null)
  const [visible, setVisible] = useState({ Apollo: galleryInitial, Artemis: galleryInitial, 'Robotic missions': galleryInitial })

  useEffect(() => {
    if (selected === null) openedFrom.current?.focus()
  }, [selected])

  return (
    <>
      <section className="lunar-catalog" hidden={selected !== null}>
        <h2 className="mission-subheading">Lunar missions</h2>
        {([{ label: 'Apollo', list: apolloMissions }, { label: 'Artemis', list: artemisMissions }, { label: 'Robotic missions', list: roboticLunarMissions }] as const).map(program => (
          <details key={program.label} className="mission-group" data-tone={missionGroupTone(program.label)}>
            <summary>{program.label}</summary>
            <div className="mission-group-list">
            {program.list.slice(0, visible[program.label]).map(mission => (
              <button key={mission.id} type="button" className="mission mission-entry" onClick={event => {
                openedFrom.current = event.currentTarget
                onSelect(mission)
              }}>
                <span className="mission-dot" aria-hidden="true" />
                <span><strong>{mission.name}</strong><small>{mission.period} - {mission.status}</small></span>
              </button>
            ))}
            <GalleryMore remaining={program.list.length - visible[program.label]}
              moreLabel="Load More"
              moreAria={'Load more ' + program.label}
              allAria={'Open all ' + program.label}
              onMore={count => setVisible(counts => ({ ...counts, [program.label]: counts[program.label] + count }))}
              onAll={() => setVisible(counts => ({ ...counts, [program.label]: program.list.length }))} />
            </div>
          </details>
        ))}
      </section>
      {selected && <LunarMissionDetails key={selected.id} mission={selected} history={history} onView={onView}
        onBack={() => onSelect(null)} playing={playing} onTogglePlayback={onTogglePlayback} onInspectCraft={onInspectCraft} />}
    </>
  )
}
