import type { RefObject, ReactNode } from 'react'
import type { Vector3 } from 'three'
import { KM_PER_AU } from 'astronomy-engine'
import MissionImage from '../../missions/MissionImage'
import { missionGroupTone } from '../../missions/missionGroupTone'
import { EARTH_RADIUS_KM, skyCoordinates } from '../skyGeometry'
import {
  jupiterCruiseCoverage, jupiterCruiseCraft, jupiterCruiseDate, jupiterCruiseEphemerides, jupiterCruiseEventsFor,
  jupiterCruiseHorizonsSource,
} from './jupiterCruiseTrajectory'
import type { JupiterCruiseId } from './jupiterCruiseTrajectory'
import { useDataset } from '../../lazyDataset'
import DrawerBack from '../../ui/DrawerBack'
import CruiseStatus from '../../ui/CruiseStatus'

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

export default function JupiterCruiseMission({ id, heading, clock, position, sun, speed, available, selectedEvent, onBack, onInspect, onPath, onEvent, onOpenPlanet }: {
  id: JupiterCruiseId
  heading: RefObject<HTMLHeadingElement | null>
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
  onOpenPlanet: (body: 'jupiter' | 'mars' | 'venus', selection: string) => void

}) {
  const craft = jupiterCruiseCraft[id]
  const ephemeris = useDataset(jupiterCruiseEphemerides)
  const events = jupiterCruiseEventsFor(id)
  const open = events.find(event => event.id === selectedEvent) ?? null
  const earthKm = position ? position.length() * EARTH_RADIUS_KM : null
  const sunKm = position ? position.distanceTo(sun) * EARTH_RADIUS_KM : null
  const sky = position ? skyCoordinates(position) : null
  const now = Date.now()
  return <>
    <DrawerBack><button type="button" className="quiet" onClick={onBack}>← Missions</button></DrawerBack>
    <p className="eyebrow">{id === 'europa-clipper' ? 'NASA Jupiter mission' : 'ESA Jupiter mission'}</p>
    <h1 ref={heading} tabIndex={-1} style={{ color: craft.color }}>{craft.name}</h1>
    <CruiseStatus id={id} epoch={clock} variant="page" />
    {id === 'europa-clipper' ? <>
      <p>Europa Clipper launched on October 14, 2024 and is on its way to Jupiter. It flew past Mars on March 1, 2025 and past Earth on December 3, 2026. Arrival is planned for April 11, 2030. Once there it will make dozens of flybys of Europa, measuring the ice shell, the ocean beneath it, and the surface, to ask whether places below the ice could support life.</p>
      <p>The solar arrays span about 30.5 m, longer than a basketball court, because sunlight at Jupiter is about 25 times weaker than at Earth.</p>
    </> : <>
      <p>JUICE, ESA’s Jupiter Icy Moons Explorer, launched on April 14, 2023 and is on its way to Jupiter. It flew past the Moon on August 19, 2024 and Earth the next day, Venus on August 31, 2025, and Earth again on September 28, 2026. Another Earth flyby is planned for January 2029, and arrival for July 2031. It will study Ganymede, Callisto and Europa, and it is planned to go into orbit around Ganymede.</p>
      <p>The name is short for Jupiter Icy Moons Explorer. The cruise uses gravity assists, because a direct flight would need far more fuel.</p>
    </>}
    {id === 'europa-clipper' && <>
      <MissionImage src={import.meta.env.BASE_URL + 'jupiter/clipper-captures-crescent-earth.webp'} title="Crescent Earth from Europa Clipper"
        alt="A thin, bright crescent Earth against dark space"
        caption={<>After the December 2026 Earth gravity assist, a star tracker looked back and captured Earth’s sunlit limb. NASA / JPL-Caltech · <a href="https://science.nasa.gov/photojournal/nasas-europa-clipper-captures-crescent-earth/">Image source</a></>} />
      <MissionImage src={import.meta.env.BASE_URL + 'jupiter/clipper-palomar.webp'} title="Europa Clipper from Palomar"
        alt="A star field with a faint streak of light across the center"
        caption={<>About 36 hours after the December 3, 2026 Earth flyby, the WaSP camera on the 200-inch Hale Telescope at Palomar Observatory recorded Europa Clipper as a bright spot moving across the stars. This still is from that sequence. R. DeColibus / B. Buratti, NASA / JPL-Caltech / Palomar Observatory · <a href="https://science.nasa.gov/missions/europa-clipper/nasas-europa-clipper-spotted-by-palomar-observatory-hale-telescope">Image source</a></>} />
    </>}
    <div className="roadster-launch-chapters">
      <button type="button" className="quiet" disabled={!available} onClick={onInspect}>Inspect {craft.name}</button>
      <button type="button" className="quiet" onClick={onPath} disabled={!available}>View path</button>
    </div>
    <p className="destination-links">
      <button type="button" className="quiet" onClick={() => onOpenPlanet('jupiter', id === 'europa-clipper' ? 'europa-clipper' : 'juice')}>Open the Jupiter page</button>
      {id === 'europa-clipper' && <button type="button" className="quiet" onClick={() => onOpenPlanet('mars', 'Europa Clipper')}>Open the Mars page</button>}
      {id === 'juice' && <button type="button" className="quiet" onClick={() => onOpenPlanet('venus', 'venus-mission-juice')}>Open the Venus page</button>}
    </p>
    <h2 className="mission-subheading">Where it is</h2>
    {!ephemeris ? <p>Loading the trajectory…</p> : earthKm === null || sunKm === null || speed === null ? <p>Position unavailable at this clock time.</p> : <>
      <Fact label="Distance from the Sun">{distance(sunKm)} · {units.format(sunKm / KM_PER_AU)} AU</Fact>
      <Fact label="Speed relative to the Sun">{decimal.format(speed)} km/s · {whole.format(speed * 3600)} km/h · {whole.format(speed * 3600 / 1.609344)} mph</Fact>
      <Fact label="Distance from Earth">{distance(earthKm)} · {units.format(earthKm / KM_PER_AU)} AU · {lightTime(earthKm)} one-way light time</Fact>
      {sky && <Fact label="Direction from Earth (J2000)">RA {sky.ra.toFixed(2)}° / Dec {sky.dec >= 0 ? '+' : ''}{sky.dec.toFixed(2)}°</Fact>}
      <Fact label="Jupiter arrival">{craft.arrivalLabel}{craft.arrival > now ? ' (planned)' : ''}</Fact>
    </>}
    <p className="muted">These follow the clock at the top of the screen. The path is a JPL Horizons sample{ephemeris ? <>, {jupiterCruiseCoverage(id)},</> : ','} interpolated between samples. Dates after today come from the planned trajectory and can change after each flyby.</p>
    <h2 className="mission-subheading">Milestones on the path</h2>
    <p className="muted">Choosing one sets the clock to that moment and frames the spacecraft. Now returns to the present.</p>
    <div className="featured-list">
      {events.map(event => (
        <button key={event.id} type="button" className="featured" aria-pressed={selectedEvent === event.id} onClick={() => onEvent(event.id)}>
          <span><strong>{event.title}</strong><small>{jupiterCruiseDate(event.epoch)}{event.epoch > now ? ' · planned' : ''}</small></span>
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
        {id === 'europa-clipper' ? <ul>
          <li>Clipper will not land on Europa. From orbit around Jupiter it will fly past the moon dozens of times.</li>
          <li>The Earth flyby on December 3, 2026 was the last planetary gravity assist before Jupiter.</li>
          <li>The arrival date comes from the planned trajectory and can change.</li>
        </ul> : <ul>
          <li>JUICE is planned to become the first spacecraft to orbit a moon other than Earth’s Moon, when it enters orbit around Ganymede.</li>
          <li>The cruise uses the Moon, Earth, and Venus as gravity assists, then Earth again in January 2029.</li>
          <li>The arrival date comes from the planned trajectory and can change.</li>
        </ul>}
      </div>
    </details>
    <p className="muted">{id === 'europa-clipper'
      ? 'Inspect opens NASA’s Europa Clipper model at the spacecraft’s current place on the cruise.'
      : 'Inspect opens ESA’s JUICE model at the spacecraft’s current place on the cruise.'}</p>
    <p className="sources">
      <a href={craft.missionSource}>{id === 'europa-clipper' ? 'NASA mission page' : 'ESA mission page'}</a>
      {craft.model && <a href={craft.model}>{id === 'europa-clipper' ? 'NASA 3D model' : 'ESA 3D model'}</a>}
      <a href={jupiterCruiseHorizonsSource}>JPL Horizons · object {craft.horizons}</a>
    </p>
  </>
}
