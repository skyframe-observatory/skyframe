import { useMemo } from 'react'
import type { RefObject, ReactNode } from 'react'
import type { Vector3 } from 'three'
import { KM_PER_AU } from 'astronomy-engine'
import MissionImage from '../../missions/MissionImage'
import { historicalMissionGroups } from '../../missions/historicalMissionGroups'
import { missionGroupTone } from '../../missions/missionGroupTone'
import { EARTH_RADIUS_KM, skyCoordinates } from '../skyGeometry'
import {
  solarOrbiterFlybySource, solarProbeCoverage, solarProbeCraft, solarProbeDate, solarProbeEphemerides, solarProbeEvents,
  solarProbeHorizonsSource, solarProbePerihelionAround, sunRadiusKm,
} from './solarProbeTrajectory'
import type { SolarProbeId } from './solarProbeTrajectory'
import { useDataset } from '../../lazyDataset'
import DrawerBack from '../../ui/DrawerBack'

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const units = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 })
const lightSpeedKmPerSecond = 299_792.458

function distance(km: number) {
  return whole.format(km) + ' km / ' + whole.format(km / 1.609344) + ' mi'
}

function lightTime(km: number) {
  const rounded = Math.round(km / lightSpeedKmPerSecond)
  const hours = Math.floor(rounded / 3600)
  const minutes = Math.floor(rounded % 3600 / 60)
  const seconds = rounded % 60
  if (hours > 0) return hours + ' h ' + minutes + ' min'
  if (minutes > 0) return minutes + ' min ' + seconds + ' s'
  return seconds + ' s'
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return <p><span className="eyebrow">{label}</span><br />{children}</p>
}

export default function SolarProbeMission({ id, heading, clock, position, sun, speed, available, selectedEvent, onBack, onInspect, onPath, onEvent }: {
  id: SolarProbeId
  heading: RefObject<HTMLHeadingElement | null>
  /** The scene clock in Unix milliseconds. */
  clock: number
  position: Vector3 | null
  sun: Vector3
  speed: number | null
  available: boolean
  selectedEvent: string | null
  onBack: () => void
  onInspect: () => void
  onPath: () => void
  onEvent: (eventId: string) => void
}) {
  const craft = solarProbeCraft[id]
  const ephemeris = useDataset(solarProbeEphemerides)
  const events = useMemo(() => solarProbeEvents(id), [id, ephemeris])
  const open = events.find(event => event.id === selectedEvent) ?? null
  const around = useMemo(() => solarProbePerihelionAround(id, clock), [id, clock, ephemeris])
  const earthKm = position ? position.length() * EARTH_RADIUS_KM : null
  const sunKm = position ? position.distanceTo(sun) * EARTH_RADIUS_KM : null
  const sky = position ? skyCoordinates(position) : null
  const entry = historicalMissionGroups.sun?.entries.find(item => item.id === id)
  const now = Date.now()
  return <>
    <DrawerBack><button type="button" className="quiet" onClick={onBack}>← Missions</button></DrawerBack>
    <p className="eyebrow">{id === 'parker' ? 'NASA solar probe' : 'ESA and NASA solar observatory'}</p>
    <h1 ref={heading} tabIndex={-1} style={{ color: craft.color }}>{craft.name}</h1>
    {id === 'parker' ? <>
      <p>Parker Solar Probe launched on August 12, 2018 and made seven flybys of Venus between 2018 and 2024. Each one slowed it a little, so it fell into a tighter orbit around the Sun. In April 2021 it became the first spacecraft to fly through the corona, the Sun’s upper atmosphere.</p>
      <p>On December 24, 2024 it passed about 6.1 million km above the visible surface, moving at about 190 km/s, the closest approach and the fastest speed of any spacecraft. It has repeated that orbit every 88 days since. A carbon-composite shield 11.4 cm thick keeps the instruments in shadow while its Sun-facing side reaches nearly 1,400 °C.</p>
    </> : <>
      <p>Solar Orbiter is an ESA mission with NASA taking part. It launched on the night of February 9, 2020 and carries ten instruments that look at the Sun and sample the solar wind. Gravity assists at Venus and Earth have pulled its orbit in to about 0.29 AU, inside the orbit of Mercury.</p>
      <p>Venus flybys also tilt the orbit out of the plane of the planets, so the cameras can look at the Sun’s poles, which Earth never sees. The February 18, 2025 flyby raised the tilt from about 7.7° to about 17°. Solar Orbiter flew past Venus again on December 24, 2026. ESA’s plan for that flyby was to raise the tilt to about 24° and start the high-latitude part of the mission. Later flybys are planned to reach 33°.</p>
    </>}
    {entry?.image && (
      <MissionImage src={import.meta.env.BASE_URL + 'mission-history/' + entry.image.file} title={entry.image.title} alt={entry.image.title}
        caption={<>{entry.image.credit} · <a href={entry.image.source}>Image source</a></>} />
    )}
    <div className="roadster-launch-chapters">
      <button type="button" className="quiet" disabled={!available} onClick={onInspect}>Inspect {craft.name}</button>
      <button type="button" className="quiet" onClick={onPath} disabled={!available}>View path</button>
    </div>
    <h2 className="mission-subheading">Where it is</h2>
    {!ephemeris ? <p>Loading the trajectory…</p> : earthKm === null || sunKm === null || speed === null ? <p>Position unavailable at this clock time.</p> : <>
      <Fact label="Distance from the Sun">{distance(sunKm)} · {units.format(sunKm / KM_PER_AU)} AU · {units.format(sunKm / sunRadiusKm)} solar radii from the center, {distance(Math.max(0, sunKm - sunRadiusKm))} above the visible surface</Fact>
      <Fact label="Speed relative to the Sun">{decimal.format(speed)} km/s · {whole.format(speed * 3600)} km/h · {whole.format(speed * 3600 / 1.609344)} mph</Fact>
      <Fact label="Distance from Earth">{distance(earthKm)} · {units.format(earthKm / KM_PER_AU)} AU · {lightTime(earthKm)} one-way light time</Fact>
      {sky && <Fact label="Direction from Earth (J2000)">RA {sky.ra.toFixed(2)}° / Dec {sky.dec >= 0 ? '+' : ''}{sky.dec.toFixed(2)}°</Fact>}
      {(around.previous || around.next) && <Fact label="Perihelion, the closest point to the Sun">
        {around.previous && <>Last: {solarProbeDate(around.previous.epoch)} at {units.format(around.previous.distanceKm / KM_PER_AU)} AU{around.next ? <br /> : null}</>}
        {around.next && <>Next: {solarProbeDate(around.next.epoch)} at {units.format(around.next.distanceKm / KM_PER_AU)} AU{around.next.epoch > now ? ' (predicted)' : ''}</>}
      </Fact>}
    </>}
    <p className="muted">These follow the clock at the top of the screen. The path is a JPL Horizons sample{ephemeris ? <>, {solarProbeCoverage(id)},</> : ','} interpolated between samples. Dates after today come from the agencies’ planned trajectories and can change.</p>
    <h2 className="mission-subheading">Milestones on the path</h2>
    <p className="muted">Choosing one sets the clock to that moment and frames the spacecraft. Now returns to the present.</p>
    <div className="featured-list">
      {events.map(event => (
        <button key={event.id} type="button" className="featured" aria-pressed={selectedEvent === event.id} onClick={() => onEvent(event.id)}>
          <span><strong>{event.title}</strong><small>{solarProbeDate(event.epoch)}{event.epoch > now ? ' · planned' : ''}</small></span>
        </button>
      ))}
    </div>
    {open && <>
      <h3 className="mission-subheading">{open.title}</h3>
      <p>{open.summary}</p>
      <p className="sources"><a href={open.source}>Source</a></p>
    </>}
    <details className="mission-group" data-tone={missionGroupTone('Fun facts')}>
      <summary>Mission notes</summary>
      <div className="mission-entry-body">
        {id === 'parker' ? <ul>
          <li>The mission is named for Eugene N. Parker, who predicted the solar wind in the 1950s. In 2018 he became the first person to watch the launch of a spacecraft named for him.</li>
          <li>The closest orbit is not a circle: it swings out to about the orbit of Venus and back every 88 days.</li>
          <li>In this viewer the model keeps its heat shield turned toward the Sun, as the real spacecraft does.</li>
        </ul> : <ul>
          <li>The spacecraft keeps a heat shield between its instruments and the Sun. Its cameras look out through small doors in the shield.</li>
          <li>The orbit is tied to Venus. The spacecraft returns to Venus every few orbits, and each flyby changes both its tilt and its distance from the Sun.</li>
          <li>In 2025 Solar Orbiter imaged the Sun’s south pole from south of the solar equator.</li>
        </ul>}
      </div>
    </details>
    <p className="muted">{id === 'parker'
      ? 'The 3D model is NASA’s Parker Solar Probe model.'
      : 'The 3D model is ESA’s Solar Orbiter model from SciFleet.'}</p>
    <p className="sources">
      <a href={craft.missionSource}>{craft.agency === 'NASA' ? 'NASA mission page' : 'NASA Solar Orbiter page'}</a>
      {id === 'solar-orbiter' && <a href={solarOrbiterFlybySource}>ESA perihelia and flybys</a>}
      {craft.model && <a href={craft.model}>{id === 'parker' ? 'NASA 3D model' : 'ESA SciFleet 3D model'}</a>}
      <a href={solarProbeHorizonsSource}>JPL Horizons · object {craft.horizons}</a>
    </p>
  </>
}
