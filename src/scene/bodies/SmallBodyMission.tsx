import { useMemo } from 'react'
import type { ReactNode, RefObject } from 'react'
import type { Vector3 } from 'three'
import { KM_PER_AU } from 'astronomy-engine'
import MissionImage from '../../missions/MissionImage'
import MissionVideo from '../../missions/MissionVideo'
import { missionGroupTone } from '../../missions/missionGroupTone'
import media from '../../missions/smallBodies/small-body-media.json'
import DrawerBack from '../../ui/DrawerBack'
import { EARTH_RADIUS_KM } from '../skyGeometry'
import { horizonsSource, sbdbSource, smallBodyEventsFor } from './smallBodyMissions'
import type { SmallBodyEvent, SmallBodyMission as Mission } from './smallBodyMissions'
import { smallBodyModels } from './smallBodyModels'
import { craftSpeed, rowsRange, smallBodyDate, smallBodyRange, targetFacts, targetPhysical, targetSpeed } from './smallBodyTrajectory'
import type { SmallBodyData } from './smallBodyTrajectory'
import type { SmallBodyTargetState } from './SmallBodyLayer'

type Photo = { id: string; file: string; title: string; caption: string; credit: string; license: string; source: string }
type Video = Photo & { seconds: number }
const catalog = media as unknown as Record<string, { photos: Photo[]; videos: Video[] }>

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })
const units = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 })
const lightSpeedKmPerSecond = 299_792.458

function distance(km: number) {
  return (km < 10 ? decimal.format(km) : whole.format(km)) + ' km / ' + (km < 10 ? decimal.format(km / 1.609344) : whole.format(km / 1.609344)) + ' mi'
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

function Photo({ photo }: { photo: Photo }) {
  return (
    <figure className="encounter-photo">
      <MissionImage src={import.meta.env.BASE_URL + photo.file} title={photo.title} alt={photo.title}
        caption={<><p>{photo.caption}</p><span>{photo.credit} · {photo.license} · </span><a href={photo.source}>Image source</a></>} />
      <figcaption>{photo.title}. {photo.caption} <span className="muted">{photo.credit} · {photo.license} · <a href={photo.source}>Source</a></span></figcaption>
    </figure>
  )
}

const Clip = ({ video }: { video: Video }) => (
  <MissionVideo src={import.meta.env.BASE_URL + video.file} title={video.title} credit={video.credit + ' · ' + video.license}
    source={video.source} loop={video.seconds < 4} caption={video.caption} />
)

function Media({ mission, ids }: { mission: string; ids: string[] }) {
  const list = catalog[mission]
  return <>
    {ids.map(id => {
      const video = list?.videos.find(item => item.id === id)
      if (video) return <Clip key={id} video={video} />
      const photo = list?.photos.find(item => item.id === id)
      return photo ? <Photo key={id} photo={photo} /> : null
    })}
  </>
}

const kindLabel = { comet: 'comet', asteroid: 'asteroid', both: 'comet and asteroid' } as const

export default function SmallBodyMission({ mission, heading, clock, data, craft, sun, targets, available, selectedEvent, onBack, onPath, onCraft, onTarget, onEvent }: {
  mission: Mission
  heading: RefObject<HTMLHeadingElement | null>
  /** The scene clock in Unix milliseconds. */
  clock: number
  data: SmallBodyData | null
  craft: Vector3 | null
  sun: Vector3
  targets: SmallBodyTargetState[]
  available: boolean
  selectedEvent: string | null
  onBack: () => void
  onPath: () => void
  onCraft: () => void
  onTarget: (key: string) => void
  onEvent: (eventId: string) => void
}) {
  const events = useMemo(() => smallBodyEventsFor(mission.id), [mission.id])
  const open = events.find(event => event.id === selectedEvent) ?? null
  const files = catalog[mission.id] ?? { photos: [], videos: [] }
  const now = Date.now()
  // A famous comet or asteroid has no spacecraft, so its own position is what the page reports.
  const subject = mission.object ? targets[0] ?? null : null
  const body = mission.object ? subject?.position ?? null : craft
  const earthKm = body ? body.length() * EARTH_RADIUS_KM : null
  const sunKm = body ? body.distanceTo(sun) * EARTH_RADIUS_KM : null
  const speed = mission.object ? targetSpeed(data, mission.targets[0].key, clock) : craftSpeed(data, clock)
  const coverage = data ? rowsRange(mission.object ? data.targets[mission.targets[0].key]?.rows ?? [] : data.craft) : null
  const eventMedia = open?.media ?? []
  const showTargetOnly = (event: SmallBodyEvent) => event.frame === 'target'
  return <>
    <DrawerBack><button type="button" className="quiet" onClick={onBack}>← Missions</button></DrawerBack>
    <p className="eyebrow">{mission.object ? 'Famous ' + kindLabel[mission.kind] + ' · ' + mission.agency + ' · ' + mission.years : mission.agency + ' · ' + kindLabel[mission.kind] + ' mission · ' + mission.years}</p>
    <h1 ref={heading} tabIndex={-1} style={{ color: mission.color }}>{mission.name}</h1>
    {mission.intro.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    <div className="roadster-launch-chapters">
      <button type="button" className="quiet" disabled={!available} onClick={onPath}>View route</button>
      {mission.object
        ? <button type="button" className="quiet" disabled={!available || !subject} onClick={() => onTarget(mission.targets[0].key)}>{subject ? 'View ' + mission.targets[0].name : 'Not in range at this clock time'}</button>
        : <button type="button" className="quiet" disabled={!available || !craft} onClick={onCraft}>Find the spacecraft</button>}
    </div>
    {files.videos.length > 0 && <>
      <h2 className="mission-subheading">Video</h2>
      <p className="muted">Real footage from the mission, with the credit and a link to the original under each clip.</p>
      {files.videos.map(video => <Clip key={video.id} video={video} />)}
    </>}
    <h2 className="mission-subheading">Where it is</h2>
    {!data ? <p>Loading the trajectory…</p> : earthKm === null || sunKm === null ? <p>{mission.object ? 'It has no position at this clock time' : 'The spacecraft has no position at this clock time'}{coverage ? <>, because its trajectory covers {smallBodyRange(coverage.first, coverage.last)}</> : null}. Choose a milestone below to jump to a covered moment.</p> : <>
      <Fact label="Distance from the Sun">{distance(sunKm)} · {units.format(sunKm / KM_PER_AU)} AU</Fact>
      {speed !== null && <Fact label="Speed relative to the Sun">{decimal.format(speed)} km/s · {whole.format(speed * 3600)} km/h</Fact>}
      <Fact label="Distance from Earth">{distance(earthKm)} · {units.format(earthKm / KM_PER_AU)} AU · {lightTime(earthKm)} one-way light time</Fact>
      {!mission.object && craft && targets.map(target => (
        <Fact key={target.key} label={'Distance from ' + target.name}>{distance(craft.distanceTo(target.position) * EARTH_RADIUS_KM)}</Fact>
      ))}
    </>}
    <p className="muted">These follow the clock at the top of the screen. The path is a JPL Horizons {mission.object ? 'orbit' : 'trajectory'}{coverage ? <>, {smallBodyRange(coverage.first, coverage.last)},</> : null} interpolated between samples. {mission.object ? 'Far from the dates of the best observations the position is less certain, and anything after today is a prediction.' : 'Positions of comets can be a few hundred kilometers off, and anything after today is a plan.'}</p>
    <h2 className="mission-subheading">Milestones</h2>
    <p className="muted">{mission.object ? 'Choosing one sets the clock to that moment and frames the object with Earth, the Sun or Jupiter.' : 'Choosing one sets the clock to that moment and frames the spacecraft with its target.'} Now returns to the present.</p>
    <div className="featured-list">
      {events.map(event => (
        <button key={event.id} type="button" className="featured" aria-pressed={selectedEvent === event.id} onClick={() => onEvent(event.id)}>
          <span><strong>{event.title}</strong><small>{smallBodyDate(event.epoch, event.dateOnly)}{event.planned || event.epoch > now ? ' · planned' : ''}{showTargetOnly(event) && !mission.object ? ' · target only' : ''}</small></span>
        </button>
      ))}
    </div>
    {open && <>
      <h3 className="mission-subheading">{open.title}</h3>
      <p>{open.summary}</p>
      <Media mission={mission.id} ids={eventMedia} />
      <p className="sources"><a href={open.source}>Source</a></p>
    </>}
    <h2 className="mission-subheading">{mission.targets.length > 1 ? 'The targets' : 'The target'}</h2>
    {mission.targets.map(target => {
      const facts = data?.targets[target.key] ? targetFacts(targetPhysical(data, target.key, target.extentKm)) : []
      const here = targets.some(item => item.key === target.key)
      const model = smallBodyModels[target.key]
      return (
        <details key={target.key} className="mission-group" data-tone={missionGroupTone('Fun facts')}>
          <summary>{target.name} <span className="muted">· {target.kind}</span></summary>
          <div className="mission-entry-body">
            <p>{target.blurb}</p>
            {facts.map(fact => <Fact key={fact.label} label={fact.label}>{fact.value}</Fact>)}
            {data && !facts.length && <p className="muted">No published size or orbit data was cached for this body.</p>}
            <div className="roadster-launch-chapters">
              <button type="button" className="quiet" disabled={!here} onClick={() => onTarget(target.key)}>{here ? 'View ' + target.name : 'Not in range at this clock time'}</button>
            </div>
            <p className="muted">Size and orbit come from the JPL Small-Body Database. {model ? <>The body is drawn from a real shape model at its real size, lit from the Sun. Model: {model.credit}. </> : <>No shape model has been published for this body, so it is drawn as a lumpy stand-in at its real size, lit from the Sun; its true shape is in the photos. </>}<a href={sbdbSource(target.name.replace(/^\d+\s+/, '').replace(/ \(.*/, ''))}>Small-Body Database</a></p>
          </div>
        </details>
      )
    })}
    {files.photos.length > 0 && <>
      <h2 className="mission-subheading">Photos</h2>
      {files.photos.map(photo => <Photo key={photo.id} photo={photo} />)}
    </>}
    <details className="mission-group" data-tone={missionGroupTone('Fun facts')}>
      <summary>Mission notes</summary>
      <div className="mission-entry-body">
        <ul>{mission.notes.map(note => <li key={note}>{note}</li>)}</ul>
      </div>
    </details>
    <p className="muted">{mission.object ? 'Comet tails are a sketch of where they point, not a model, and where a real shape model exists the body is drawn from it, and otherwise it is a stand-in at its published size. ' : 'Spacecraft are shown as a marker, not a model: at this scale a probe a few meters across is far smaller than a pixel. '}Photos and videos are credited to their sources, and each links to its original.</p>
    <p className="sources">
      {mission.sources.map(source => <a key={source.url} href={source.url}>{source.label}</a>)}
      <a href={horizonsSource}>{mission.horizons === null ? 'JPL Horizons · ' + mission.targets[0].name : 'JPL Horizons · object ' + mission.horizons}</a>
    </p>
  </>
}


