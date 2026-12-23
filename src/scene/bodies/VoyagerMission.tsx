import type { RefObject, ReactNode } from 'react'
import type { Vector3 } from 'three'
import { KM_PER_AU } from 'astronomy-engine'
import MissionImage from '../../missions/MissionImage'
import MissionMedia from '../../missions/MissionMedia'
import { goldenRecordClips } from '../../missions/missionAudioCatalog'
import { missionGroupTone } from '../../missions/missionGroupTone'
import { EARTH_RADIUS_KM, skyCoordinates } from '../skyGeometry'
import {
  voyagerCraft, voyagerCoverage, voyagerEphemerides, voyagerHorizonsSource, voyagerMissionSource, voyagerPhotos, voyagerStatusSource,
} from './voyagerTrajectory'
import { useDataset } from '../../lazyDataset'
import DrawerBack from '../../ui/DrawerBack'
import type { VoyagerId } from './voyagerTrajectory'

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const units = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 4 })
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

export default function VoyagerMission({ id, heading, position, sun, speed, available, selectedPhoto, onBack, onInspect, modelGuideActive, onModelGuide, onPath, onPhoto }: {
  id: VoyagerId
  heading: RefObject<HTMLHeadingElement | null>
  position: Vector3 | null
  sun: Vector3
  speed: number | null
  available: boolean
  selectedPhoto: string | null
  onBack: () => void
  onInspect: () => void
  modelGuideActive: boolean
  onModelGuide: () => void
  onPath: () => void
  onPhoto: (photoId: string) => void
}) {
  const craft = voyagerCraft[id]
  const ephemeris = useDataset(voyagerEphemerides)
  const photos = voyagerPhotos.filter(photo => photo.craft === id)
  const open = photos.find(photo => photo.id === selectedPhoto) ?? null
  const earthKm = position ? position.length() * EARTH_RADIUS_KM : null
  const sunKm = position ? position.distanceTo(sun) * EARTH_RADIUS_KM : null
  const sky = position ? skyCoordinates(position) : null
  return <>
    <DrawerBack><button type="button" className="quiet" onClick={onBack}>← Missions</button></DrawerBack>
    <p className="eyebrow">NASA deep-space probe</p>
    <h1 ref={heading} tabIndex={-1} style={{ color: craft.color }}>{craft.name}</h1>
    {id === 'voyager-1' ? <>
      <p>Voyager 1 launched on September 5, 1977. It flew past Jupiter on March 5, 1979 and Saturn on November 12, 1980, then climbed away from the planets. On February 14, 1990 it looked back and photographed Earth, the picture known as the Pale Blue Dot, and the cameras were shut off. In August 2012 it crossed into interstellar space. It is the most distant human-made object.</p>
      <p>A NASA instrument table updated April 17, 2026 lists the magnetometer and the plasma-wave subsystem as on. On December 8, 2026 the spacecraft resumed sending engineering data after a stop that began on November 14. While the team checks it, Voyager 1 is not returning science data.</p>
    </> : <>
      <p>Voyager 2 launched on August 20, 1977, before its twin, on a path that could continue past Saturn. It flew by Jupiter on July 9, 1979 and Saturn in August 1981, then became the only spacecraft to visit Uranus, on January 24, 1986, and Neptune, on August 25, 1989. It crossed into interstellar space on November 5, 2018.</p>
      <p>A NASA instrument table updated April 17, 2026 lists the cosmic-ray subsystem, the magnetometer, and the plasma-wave subsystem as on. The cameras were turned off in late 1989.</p>
    </>}
    <MissionMedia key={id} clips={goldenRecordClips} label="Golden Record audio">
      <p className="sources">
        <a href="https://science.nasa.gov/mission/voyager/golden-record-contents/greetings/">NASA playlist and translations for all 55 greetings</a>
        <a href="https://science.nasa.gov/mission/voyager/golden-record-contents/sounds/">NASA Sounds of Earth and music listings</a>
      </p>
    </MissionMedia>
    <div className="roadster-launch-chapters">
      <button type="button" className="quiet" disabled={!available} onClick={onInspect}>Inspect {craft.name}</button>
      <button type="button" className="quiet" disabled={!available} aria-pressed={modelGuideActive} onClick={onModelGuide}>
        Explore model parts
      </button>
      <button type="button" className="quiet" onClick={onPath} disabled={!available}>View path</button>
    </div>
    <h2 className="mission-subheading">Where it is</h2>
    {!ephemeris ? <p>Loading the trajectory…</p> : earthKm === null || sunKm === null || speed === null ? <p>Position unavailable at this clock time.</p> : <>
      <Fact label="Distance from the Sun">{distance(sunKm)} · {units.format(sunKm / KM_PER_AU)} AU</Fact>
      <Fact label="Speed relative to the Sun">{decimal.format(speed)} km/s · {whole.format(speed * 3600)} km/h · {whole.format(speed * 3600 / 1.609344)} mph</Fact>
      <Fact label="Distance from Earth">{distance(earthKm)} · {units.format(earthKm / KM_PER_AU)} AU · {lightTime(earthKm)} one-way light time</Fact>
      {sky && <Fact label="Direction from Earth (J2000)">RA {sky.ra.toFixed(2)}° / Dec {sky.dec >= 0 ? '+' : ''}{sky.dec.toFixed(2)}°</Fact>}
    </>}
    <p className="muted">These follow the clock at the top of the screen. The path is a daily JPL Horizons sample{ephemeris ? <>, {voyagerCoverage(id)},</> : ','} interpolated between samples. It leaves the solar system. It is not an orbit.</p>
    {id === 'voyager-1' && <>
      <h2 className="mission-subheading">Golden Record</h2>
      <p>Voyager 1 carries a 12-inch gold-plated copper disk, a phonograph record of Earth. It rides in an aluminum jacket with a cartridge and a needle. NASA describes it as a time capsule. A committee chaired by Carl Sagan selected the contents.</p>
      <MissionImage src={import.meta.env.BASE_URL + 'voyager/v1-golden-record.webp'} title="Voyager Golden Record"
        alt="The Voyager Golden Record beside its cover, which diagrams Earth’s place among pulsars"
        caption={<><span>The record and the cover that explains how to play it. </span><a href="https://science.nasa.gov/mission/voyager/voyager-golden-record-overview/">NASA</a></>} />
      <Fact label="What it carries">115 images, sounds such as surf, wind, thunder, birds, and whales, greetings in 55 languages, and about 90 minutes of music. The audio is meant to play at 16 2/3 revolutions per minute. Printed messages from President Carter and U.N. Secretary General Waldheim are included.</Fact>
      <Fact label="How a finder would play it">The cover says to play from the outside in. One turn is 3.6 seconds, counted in the hydrogen atom’s transition time, 0.70 billionths of a second. A map of 14 pulsars shows where the Sun is. A 2-centimeter spot of uranium-238, about 0.00026 microcuries, has a half-life of 4.51 billion years.</Fact>
    </>}
    <h2 className="mission-subheading">Pictures on the path</h2>
    <p className="muted">Choosing a picture sets the clock to when it was taken and frames the spacecraft with what it photographed. A date without a published hour is placed at 12:00 UTC. Now returns to the present.</p>
    <div className="featured-list">
      {photos.map(photo => (
        <button key={photo.id} type="button" className="featured" aria-pressed={selectedPhoto === photo.id} onClick={() => onPhoto(photo.id)}>
          <img src={import.meta.env.BASE_URL + photo.file.replace('.webp', '-thumb.webp')} alt="" loading="lazy" />
          <span><strong>{photo.title}</strong><small>{photo.taken}</small></span>
        </button>
      ))}
    </div>
    {open && <MissionImage src={import.meta.env.BASE_URL + open.file} title={open.title} alt={open.alt}
      caption={<><span>{open.summary} </span><a href={open.source}>{open.credit}</a></>} />}
    <details className="mission-group" data-tone={missionGroupTone('Fun facts')}>
      <summary>Mission notes</summary>
      <div className="mission-entry-body">
        <ul>
          <li>Both spacecraft launched on Titan IIIE-Centaur rockets from Cape Canaveral and carry a golden record of sounds and images from Earth.</li>
          <li>{craft.name} left Earth on {craft.launched}. Voyager 1 overtook Voyager 2 on December 15, 1977 because it was on the faster route to Jupiter.</li>
          {id === 'voyager-1'
            ? <li>On November 18, 2026 Voyager 1 reached one light-day from Earth, about 25.9 billion kilometers. A command now takes a day to arrive, and the reply another day to come back.</li>
            : <li>Only Voyager 2 has flown past Uranus and Neptune. Its cameras were turned off on October 10 and December 5, 1989.</li>}
        </ul>
      </div>
    </details>
    <p className="muted">The path view uses the NASA Voyager model already used for the Jupiter flybys. Both spacecraft are the same design, so they share that model.</p>
    <p className="sources">
      <a href={voyagerMissionSource}>NASA Voyager status</a>
      {id === 'voyager-1' && <a href="https://science.nasa.gov/mission/voyager/voyager-golden-record-overview/">NASA Golden Record</a>}
      {id === 'voyager-1' && <a href="https://science.nasa.gov/mission/voyager/golden-record-contents/">Record contents</a>}
      {id === 'voyager-1' && <a href="https://science.nasa.gov/mission/voyager/golden-record-cover/">Record cover</a>}
      {id === 'voyager-1' && <a href={voyagerStatusSource}>NASA, December 10, 2026</a>}
      <a href={craft.model}>NASA 3D model</a>
      <a href={voyagerHorizonsSource}>JPL Horizons · object {craft.horizons}</a>
    </p>
  </>
}
