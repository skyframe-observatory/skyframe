import { useMemo, useState } from 'react'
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
import { clearUserModel, setUserModel, useUserModel, useUserModels } from './userModels'
import { craftSpeed, rowsRange, smallBodyDate, smallBodyRange, targetFacts, targetPhysical, targetSpeed } from './smallBodyTrajectory'
import type { SmallBodyData } from './smallBodyTrajectory'
import type { SmallBodyTargetState } from './SmallBodyLayer'

type Photo = { id: string; file: string; title: string; caption: string; credit: string; license: string; source: string }
/** A hosted video has a `file` and a length; a remote one streams from `url` (NASA or Wikimedia) and has neither. */
type Video = Omit<Photo, 'file'> & { file?: string; url?: string; seconds?: number; remote?: boolean }
/** A video too big to host here: the page links to the original. */
type VideoLink = { id: string; title: string; caption: string; credit: string; license: string; source: string }
const catalog = media as unknown as Record<string, { photos: Photo[]; videos: Video[]; links?: VideoLink[] }>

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
  <MissionVideo src={video.url ?? import.meta.env.BASE_URL + video.file} title={video.title} credit={video.credit + ' · ' + video.license}
    source={video.source} loop={(video.seconds ?? Infinity) < 4} caption={video.caption + (video.remote ? ' Streams from the source and needs a connection.' : '')} />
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

const kindLabel = { comet: 'comet', asteroid: 'asteroid', both: 'comet and asteroid', dwarf: 'dwarf planet' } as const

/** Where a person can load their own 3D model of a body, which stays in this browser tab. */
function ModelLoader({ targetKey, name }: { targetKey: string; name: string }) {
  const loaded = useUserModel(targetKey)
  const [problem, setProblem] = useState<string | null>(null)
  return <div className="model-loader">
    <label className="quiet model-file">
      {loaded ? 'Load a different model' : 'Load your own 3D model'}
      <input type="file" accept=".glb,.gltf,model/gltf-binary" hidden onChange={event => {
        const file = event.currentTarget.files?.[0]
        event.currentTarget.value = ''
        if (!file) return
        if (!/\.glb$/i.test(file.name)) { setProblem('Choose a binary glTF file, which ends in .glb.'); return }
        setProblem(null)
        setUserModel(targetKey, file)
      }} />
    </label>
    {loaded && <button type="button" className="quiet" onClick={() => clearUserModel(targetKey)}>Remove {loaded.name}</button>}
    {problem && <p className="muted" role="alert">{problem}</p>}
    <p className="muted">{loaded
      ? loaded.name + ' is shown in place of the built-in shape, scaled so its longest side matches the size of ' + name + '. It stays in this browser tab and is not uploaded anywhere.'
      : 'A .glb file from your computer replaces the shape for this session only. It is scaled so its longest side matches the real size, and it is not uploaded anywhere.'}</p>
  </div>
}

export default function SmallBodyMission({ mission, heading, clock, data, craft, sun, targets, focusKey, available, selectedEvent, onBack, onPath, onCraft, onTarget, onEvent }: {
  mission: Mission
  heading: RefObject<HTMLHeadingElement | null>
  /** The scene clock in Unix milliseconds. */
  clock: number
  data: SmallBodyData | null
  craft: Vector3 | null
  sun: Vector3
  targets: SmallBodyTargetState[]
  focusKey: string
  available: boolean
  selectedEvent: string | null
  onBack: () => void
  onPath: () => void
  onCraft: () => void
  onTarget: (key: string) => void
  onEvent: (eventId: string) => void
}) {
  const uploads = useUserModels()
  const events = useMemo(() => smallBodyEventsFor(mission.id), [mission.id])
  const open = events.find(event => event.id === selectedEvent) ?? null
  const files = catalog[mission.id] ?? { photos: [], videos: [] }
  const now = Date.now()
  // A famous comet or asteroid has no spacecraft, so its own position is what the page reports.
  const subject = mission.object ? targets[0] ?? null : null
  const body = mission.object ? subject?.position ?? null : craft
  const earthKm = body ? body.length() * EARTH_RADIUS_KM : null
  const sunKm = body ? body.distanceTo(sun) * EARTH_RADIUS_KM : null
  // Shoemaker–Levy 9 has a target for each fragment, and each is only in range until it hits Jupiter.
  const subjectKey = subject?.key ?? mission.targets[0].key
  const speed = mission.object ? targetSpeed(data, subjectKey, clock) : craftSpeed(data, clock)
  const coverage = data ? mission.object
    ? mission.targets.map(target => rowsRange(data.targets[target.key]?.rows ?? [])).reduce<{ first: number; last: number } | null>(
      (all, range) => range ? { first: Math.min(all?.first ?? range.first, range.first), last: Math.max(all?.last ?? range.last, range.last) } : all, null)
    : rowsRange(data.craft) : null
  const eventMedia = open?.media ?? []
  const showTargetOnly = (event: SmallBodyEvent) => event.frame === 'target'
  const focusTarget = mission.targets.find(target => target.key === focusKey)
  if (focusTarget?.kind === 'moon') {
    const parent = mission.targets[0]
    const moon = targets.find(target => target.key === focusTarget.key) ?? null
    const host = targets.find(target => target.key === parent.key) ?? null
    const moonKm = moon ? moon.position.distanceTo(sun) * EARTH_RADIUS_KM : null
    const earthMoonKm = moon ? moon.position.length() * EARTH_RADIUS_KM : null
    const fromParentKm = moon && host ? moon.position.distanceTo(host.position) * EARTH_RADIUS_KM : null
    const physical = targetPhysical(data, focusTarget.key, focusTarget.extentKm, focusTarget.published)
    const measured = data?.targets[focusTarget.key] ? targetFacts(physical) : []
    const moonEvents = events.filter(event => event.target === focusTarget.key || event.title.includes(focusTarget.name) || event.summary.includes(focusTarget.name))
    const moonPhotos = files.photos.filter(photo => photo.title.includes(focusTarget.name) || photo.caption.includes(focusTarget.name))
    const moonVideos = files.videos.filter(video => video.title.includes(focusTarget.name) || video.caption.includes(focusTarget.name) || moonEvents.some(event => event.media?.includes(video.id)))
    return <>
      <DrawerBack>
        <button type="button" className="quiet" onClick={() => onTarget(parent.key)}>← {mission.name}</button>
        <button type="button" className="quiet" onClick={onBack}>← Missions</button>
      </DrawerBack>
      <p className="eyebrow">Moon of {mission.name}</p>
      <h1 ref={heading} tabIndex={-1} style={{ color: mission.color }}>{focusTarget.name}</h1>
      <p>{focusTarget.blurb}</p>
      <div className="roadster-launch-chapters">
        <button type="button" className="quiet" disabled={!available || !moon} onClick={() => onTarget(focusTarget.key)}>{moon ? 'View ' + focusTarget.name : 'Not in range at this clock time'}</button>
      </div>
      <h2 className="mission-subheading">Where it is</h2>
      {!data ? <p>Loading the trajectory…</p> : moonKm === null || earthMoonKm === null ? <p>{focusTarget.name} is shown from January 1, 2000 through December 31, 2029. Choose a milestone below, or move the clock into those years.</p> : <>
        {fromParentKm !== null && <Fact label={'Distance from ' + mission.name}>{distance(fromParentKm)}</Fact>}
        <Fact label="Distance from the Sun">{distance(moonKm)} · {units.format(moonKm / KM_PER_AU)} AU</Fact>
        <Fact label="Distance from Earth">{distance(earthMoonKm)} · {units.format(earthMoonKm / KM_PER_AU)} AU · {lightTime(earthMoonKm)} one-way light time</Fact>
      </>}
      <h2 className="mission-subheading">Facts</h2>
      {measured.map(fact => <Fact key={fact.label} label={fact.label}>{fact.value}</Fact>)}
      {focusTarget.facts?.map(fact => <Fact key={fact.label} label={fact.label}>{fact.value}</Fact>)}
      {data && !measured.length && !focusTarget.facts?.length && <p className="muted">No published size or orbit data was cached for this moon.</p>}
      <ModelLoader targetKey={focusTarget.key} name={focusTarget.name} />
      <p className="muted">The size is an estimate, and the moon is drawn as a sphere at that size, lit from the Sun. Its real shape is not known. It is shown from January 1, 2000 through December 31, 2029. <a href={focusTarget.key === 'dysnomia' ? horizonsSource : 'https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/tno/'}>{focusTarget.key === 'dysnomia' ? 'JPL Horizons' : 'JPL satellite kernel'}</a></p>
      {moonEvents.length > 0 && <>
        <h2 className="mission-subheading">Milestones</h2>
        <p className="muted">Choosing one sets the clock to that moment and frames {focusTarget.name}. Now returns to the present.</p>
        <div className="featured-list">
          {moonEvents.map(event => (
            <button key={event.id} type="button" className="featured" aria-pressed={selectedEvent === event.id} onClick={() => onEvent(event.id)}>
              <span><strong>{event.title}</strong><small>{smallBodyDate(event.epoch, event.dateOnly)}{event.planned || event.epoch > now ? ' · planned' : ''}</small></span>
            </button>
          ))}
        </div>
        {open && moonEvents.some(event => event.id === open.id) && <>
          <h3 className="mission-subheading">{open.title}</h3>
          <p>{open.summary}</p>
          <Media mission={mission.id} ids={eventMedia} />
          <p className="sources"><a href={open.source}>Source</a></p>
        </>}
      </>}
      {(moonVideos.length > 0 || moonPhotos.length > 0) && <>
        <h2 className="mission-subheading">Photos</h2>
        {moonVideos.map(video => <Clip key={video.id} video={video} />)}
        {moonPhotos.map(photo => <Photo key={photo.id} photo={photo} />)}
      </>}
      <p className="sources">
        {mission.sources.map(source => <a key={source.url} href={source.url}>{source.label}</a>)}
      </p>
    </>
  }
  return <>
    <DrawerBack><button type="button" className="quiet" onClick={onBack}>← Missions</button></DrawerBack>
    <p className="eyebrow">{mission.kind === 'dwarf' ? 'Dwarf planet · ' + mission.agency + ' · ' + mission.years : mission.object ? 'Famous ' + kindLabel[mission.kind] + ' · ' + mission.agency + ' · ' + mission.years : mission.agency + ' · ' + kindLabel[mission.kind] + ' mission · ' + mission.years}</p>
    <h1 ref={heading} tabIndex={-1} style={{ color: mission.color }}>{mission.name}</h1>
    {mission.intro.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    <div className="roadster-launch-chapters">
      <button type="button" className="quiet" disabled={!available} onClick={onPath}>View route</button>
      {mission.object
        ? <button type="button" className="quiet" disabled={!available || !subject} onClick={() => onTarget(subjectKey)}>{subject ? 'View ' + subject.name : 'Not in range at this clock time'}</button>
        : <button type="button" className="quiet" disabled={!available || !craft} onClick={onCraft}>Find the spacecraft</button>}
    </div>
    {(files.videos.length > 0 || files.links?.length) && <>
      <h2 className="mission-subheading">Video</h2>
      {files.videos.map(video => <Clip key={video.id} video={video} />)}
      {files.links?.map(link => (
        <p key={link.id}><a href={link.source}><strong>{link.title}</strong></a> (opens NASA’s site)<br />{link.caption} <span className="muted">{link.credit} · {link.license}</span></p>
      ))}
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
    {mission.targets.some(target => target.kind === 'moon') && <>
      <h2 className="mission-subheading">Moons</h2>
      {mission.targets.filter(target => target.kind === 'moon').map(moon => (
        <button key={moon.key} type="button" className="mission" style={{ color: mission.color }} onClick={() => onTarget(moon.key)}>
          <span className="mission-dot" aria-hidden="true" />
          <span><strong>{moon.name}</strong><small>Moon of {mission.name}</small></span>
        </button>
      ))}
    </>}
    <h2 className="mission-subheading">{mission.targets.filter(target => target.kind !== 'moon').length > 1 ? 'The targets' : 'The target'}</h2>
    {mission.targets.filter(target => mission.kind !== 'dwarf' || target.kind !== 'moon').map(target => {
      const physical = targetPhysical(data, target.key, target.extentKm, target.published)
      const facts = data?.targets[target.key] ? targetFacts(physical) : []
      const measured = Boolean(physical.extent || physical.diameter || physical.H)
      const here = targets.some(item => item.key === target.key)
      const model = smallBodyModels[target.key]
      const userModel = uploads[target.key] ?? null
      return (
        <details key={target.key} className="mission-group" data-tone={missionGroupTone('Fun facts')}>
          <summary>{target.name} <span className="muted">· {target.kind}</span></summary>
          <div className="mission-entry-body">
            <p>{target.blurb}</p>
            {facts.map(fact => <Fact key={fact.label} label={fact.label}>{fact.value}</Fact>)}
            {target.facts?.map(fact => <Fact key={fact.label} label={fact.label}>{fact.value}</Fact>)}
            {data && !facts.length && <p className="muted">No published size or orbit data was cached for this body.</p>}
            <div className="roadster-launch-chapters">
              <button type="button" className="quiet" disabled={!here} onClick={() => onTarget(target.key)}>{here ? 'View ' + target.name : 'Not in range at this clock time'}</button>
            </div>
            <ModelLoader targetKey={target.key} name={target.name} />
            <p className="muted">{target.kind === 'moon' ? <>The size is an estimate, and the moon is drawn as a sphere at that size, lit from the Sun. Its real shape is not known. It is shown from January 1, 2000 through December 31, 2029. </> : <>Size and orbit come from the JPL Small-Body Database{target.published ? ', with the published sizes and reflectivities that it lacks' : ''}. {userModel ? <>Your own model is shown instead of the built-in shape. </> : model ? <>The body is drawn from a real shape model at its real size, lit from the Sun. Model: {model.credit}. </> : target.kind === 'dwarf' ? <>No spacecraft has seen this dwarf planet up close, so it is drawn as a smooth {target.extentKm ? 'ellipsoid' : 'sphere'} at its measured size, colored to match how it looks in telescopes, and lit from the Sun. Its real surface is not known. </> : measured ? <>No shape model has been published for this body, so it is drawn as a lumpy stand-in at its real size, lit from the Sun; its true shape is in the photos. </> : <>The nucleus has never been measured, so a plain 2 km placeholder is drawn, lit from the Sun. It is not its real size or shape. </>}</>}{target.kind === 'moon' ? <a href={target.key === 'dysnomia' ? horizonsSource : 'https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/tno/'}>{target.key === 'dysnomia' ? 'JPL Horizons' : 'JPL satellite kernel'}</a> : <a href={sbdbSource(target.name.replace(/^\d+\s+/, '').replace(/ \(.*/, ''))}>Small-Body Database</a>}</p>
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
    <p className="muted">{mission.object ? 'Comet tails are a sketch of where they point, not a model. Where a real shape model exists the body is drawn from it, and otherwise it is a plain stand-in at its published size.' : 'Spacecraft are shown as a marker, not a model: at this scale a probe a few meters across is far smaller than a pixel.'}</p>
    <p className="sources">
      {mission.sources.map(source => <a key={source.url} href={source.url}>{source.label}</a>)}
      <a href={horizonsSource}>{mission.horizons === null ? 'JPL Horizons · ' + mission.targets[0].name : 'JPL Horizons · object ' + mission.horizons}</a>
    </p>
  </>
}


