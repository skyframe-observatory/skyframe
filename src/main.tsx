import { Component, createRef, StrictMode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import SpaceView from './SpaceView'
import type { ViewAction } from './SpaceView'
import {
  archiveSource, currentCoverage, currentRomanPosition, formatDistance, formatVisit, observations, trajectorySource,
} from './observation'
import type { Observation } from './observation'
import { sceneColors } from './sceneColors'
import BodyMission, { bodyName, EpicPhoto, photoTime } from './BodyMission'
import type { BodyId, EarthPhoto } from './BodyMission'
import { isPlanetId, planetIds, planetOrder, planets } from './planets'
import type { PlanetId } from './planets'
import type { PlanetMarkers } from './PlanetBodies'
import ObjectPopover from './ObjectPopover'
import './style.css'

type Stage = 'earth' | 'roman' | 'slew' | 'replay' | 'epic-flight' | 'epic'
type CameraPreset = 'earth' | 'moon' | 'solar' | 'wide' | 'inspect-roman' | 'inspect-moon' | 'inspect-sun' | 'system' | `planet-${PlanetId}`

const nearBodyPresets = { earth: 'earth', moon: 'inspect-moon', sun: 'inspect-sun' } as const
const bodyPreset = (body: BodyId): CameraPreset => isPlanetId(body) ? `planet-${body}` : nearBodyPresets[body]

const presets = [
  { id: 'earth', label: 'Earth' },
  { id: 'moon', label: 'Earth & Moon' },
  { id: 'inspect-moon', label: 'View Moon' },
  { id: 'solar', label: 'Earth & Sun' },
  { id: 'system', label: 'Solar system' },
  { id: 'inspect-sun', label: 'View Sun' },
  { id: 'wide', label: 'Roman orbit view' },
] as const

class ViewBoundary extends Component<{ children: ReactNode; onUnavailable: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onUnavailable() }
  render() {
    return this.state.failed
      ? <p className="canvas-fallback">3D is unavailable. Roman observations are still available in the side panel.</p>
      : this.props.children
  }
}

const keys: Partial<Record<string, ViewAction>> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  '+': 'zoom-in', '=': 'zoom-in', '-': 'zoom-out', Home: 'reset',
}

function App() {
  const [stage, setStage] = useState<Stage>('earth')
  const [bodyMission, setBodyMission] = useState<BodyId | null>(null)
  const [earthPhoto, setEarthPhoto] = useState<EarthPhoto | null>(null)
  const [time, setTime] = useState(() => new Date())
  const [preset, setPreset] = useState<CameraPreset>('earth')
  const [command, setCommand] = useState<{ action: ViewAction } | null>(null)
  const [viewAvailable, setViewAvailable] = useState(true)
  const [observation, setObservation] = useState<Observation>(observations[0])
  const [showRomanPath, setShowRomanPath] = useState(true)
  const [showNaturalPaths, setShowNaturalPaths] = useState(false)
  const romanMarker = useRef<HTMLDivElement>(null)
  const earthMarker = useRef<HTMLDivElement>(null)
  const moonMarker = useRef<HTMLDivElement>(null)
  const sunMarker = useRef<HTMLDivElement>(null)
  const planetMarkers = useMemo(() => Object.fromEntries(planetIds.map(id => [id, createRef<HTMLDivElement>()])) as PlanetMarkers, [])
  const [visitIndex, setVisitIndex] = useState<number | null>(null)
  const viewport = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const technical = useRef<HTMLDetailsElement>(null)
  const focusNext = useRef(false)
  const earthReplay = stage === 'epic-flight' || stage === 'epic'
  const slewing = stage === 'slew' || stage === 'epic-flight'
  const replay = earthReplay || stage === 'slew' || stage === 'replay'
  const activeVisit = visitIndex === null ? null : observation.visits[visitIndex]
  const originVisit = activeVisit ?? observation.visits[0]
  const replayStamp = earthReplay && earthPhoto ? earthPhoto.date : originVisit.start
  const replayDate = useMemo(() => new Date(replayStamp), [replayStamp])
  const currentPosition = useMemo(() => replay ? null : currentRomanPosition(time.getTime()), [replay, time])
  const viewedId = preset.startsWith('planet-') ? preset.slice(7) : ''
  const viewedPlanet = isPlanetId(viewedId) ? planets[viewedId] : null
  const bodyView = viewedPlanet?.name ?? (preset === 'inspect-moon' ? 'Moon' : preset === 'inspect-sun' ? 'Sun' : null)
  const trackRoman = !replay && (preset === 'wide' || preset === 'inspect-roman') && currentPosition !== null
  const arrive = useCallback(() => {
    if (document.activeElement?.id === 'skip') focusNext.current = true
    setStage(current => current === 'epic-flight' ? 'epic' : 'replay')
  }, [])

  const changeStage = (next: Stage) => {
    focusNext.current = true
    if (next === 'earth') setPreset('earth')
    setCommand(next === 'earth' ? { action: 'reset' } : null)
    setStage(next)
  }
  useEffect(() => {
    if (replay) return
    setTime(new Date())
    const timer = window.setInterval(() => setTime(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [replay])
  useEffect(() => {
    if (focusNext.current) {
      heading.current?.focus()
      focusNext.current = false
    }
  }, [stage, bodyMission])

  const startReplay = (item: Observation) => {
    setEarthPhoto(null)
    setObservation(item)
    setPreset('earth')
    setVisitIndex(null)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    changeStage(reduced || !viewAvailable ? 'replay' : 'slew')
  }

  useEffect(() => {
    if (!replay && !currentPosition && preset === 'inspect-roman') {
      setPreset('earth')
      setCommand({ action: 'reset' })
    }
  }, [currentPosition, preset, replay])

  const choosePreset = (requested: CameraPreset, toggle = true) => {
    if (replay) {
      if (requested === 'earth') changeStage('earth')
      return
    }
    const next = toggle && requested === preset ? 'earth' : requested
    setPreset(next)
    setCommand({ action: next === 'earth' ? 'reset' : next })
  }

  const jumpToBody = (body: BodyId) => {
    choosePreset(bodyPreset(body), false)
    viewport.current?.focus()
  }

  const openBodyMission = (body: BodyId | null) => {
    focusNext.current = true
    if (body === bodyMission && stage === 'earth') heading.current?.focus()
    setBodyMission(body)
    if (replay) changeStage('earth')
    else setStage('earth')
  }

  const startEarthPhoto = (photo: EarthPhoto) => {
    setEarthPhoto(photo)
    setPreset('earth')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    changeStage(reduced || !viewAvailable ? 'epic' : 'epic-flight')
  }

  const onViewKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return
    const action = keys[event.key]
    if (!action || slewing || !viewAvailable) return
    event.preventDefault()
    if (action === 'reset' && !replay) choosePreset('earth')
    else setCommand({ action })
  }

  const updateVisit = (index: number | null) => {
    setCommand(null)
    setVisitIndex(index)
  }

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand"><span aria-hidden="true" className="brand-mark" />Skyframe</span>
        <div className="clock">
          <span className={replay ? 'mode replay' : 'mode'}>{replay ? 'Replay' : 'Now'}</span>
          <span>{replay ? (earthReplay && earthPhoto ? photoTime(earthPhoto.date) : activeVisit ? formatVisit(activeVisit) : observation.window) : time.toISOString().slice(11, 19) + ' UTC'}</span>
        </div>
        {replay && <button className="quiet" onClick={() => { setBodyMission(null); changeStage('earth') }}>Return to Now</button>}
      </header>
      <main className="workspace">
        <section ref={viewport} className="viewport" aria-label={earthReplay ? 'Earth from DSCOVR' : replay ? observation.name + ' sky view' : trackRoman ? 'Roman spacecraft view' : (preset === 'system' ? 'Solar system' : bodyView ?? 'Earth') + ' view'}
          aria-describedby="view-help" tabIndex={0} onKeyDown={onViewKey}>
          <ViewBoundary onUnavailable={() => { setViewAvailable(false); if (replay) arrive() }}>
            <SpaceView observation={replay && !earthReplay ? observation : null} originVisit={replay && !earthReplay ? originVisit : null}
              earthPhotoPosition={earthReplay ? earthPhoto?.position ?? null : null}
              selectedVisit={replay && !earthReplay ? activeVisit : null} currentRoman={currentPosition} trackRoman={trackRoman}
              showRomanPath={showRomanPath} showNaturalPaths={showNaturalPaths} romanMarker={romanMarker}
              bodyMarkers={{ earth: earthMarker, moon: moonMarker, sun: sunMarker }} planetMarkers={planetMarkers}
              date={replay ? replayDate : time} slewing={slewing} command={command}
              onArrive={arrive} onFrame={() => {
                if (technical.current) {
                  technical.current.open = true
                  technical.current.querySelector('summary')?.focus()
                }
              }}
            />
          </ViewBoundary>
          {!replay && <>
            <ObjectPopover anchor={romanMarker} name="Roman" kind="Telescope" color={sceneColors.roman} locator
              onView={() => { changeStage('roman'); choosePreset('inspect-roman', false) }} onMission={() => changeStage('roman')} />
            <ObjectPopover anchor={earthMarker} name="Earth" kind="Planet" color={sceneColors.earth}
              onView={() => jumpToBody('earth')} onMission={() => openBodyMission('earth')} />
            <ObjectPopover anchor={moonMarker} name="Moon" kind="Natural satellite" color={sceneColors.moon}
              onView={() => jumpToBody('moon')} onMission={() => openBodyMission('moon')} />
            <ObjectPopover anchor={sunMarker} name="Sun" kind="Star" color={sceneColors.sun}
              onView={() => jumpToBody('sun')} onMission={() => openBodyMission('sun')} />
            {planetIds.map(id => <ObjectPopover key={id} anchor={planetMarkers[id]} name={planets[id].name}
              kind={planets[id].kind} color={planets[id].color} onView={() => jumpToBody(id)} onMission={() => openBodyMission(id)} />)}
          </>}
          <div className="view-label">
            {earthReplay ? (slewing ? 'Flying to DSCOVR' : 'DSCOVR viewpoint') : stage === 'slew' ? 'Flying to Roman' : replay ? 'Roman viewpoint · ICRS' : trackRoman ? 'Roman telescope' : viewedPlanet ? viewedPlanet.name + ' (' + viewedPlanet.kind.toLowerCase() + ')' : preset === 'system' ? 'Solar system' : bodyView === 'Moon' ? 'Moon (natural satellite)' : bodyView === 'Sun' ? 'Sun (star)' : 'Earth (planet)'}
            {preset === 'wide' && trackRoman && <small>Scroll in to inspect the telescope</small>}
            {trackRoman && <small>Predicted position · model orientation illustrative</small>}
            <small>{replay ? 'Illustrative background stars' : 'Earth: NASA Earth Observatory · Moon: NASA/GSFC/LROC'}</small>
          </div>
          {slewing && <button id="skip" className="skip" onClick={arrive}>Skip camera move</button>}
          {stage === 'epic' && <p className="frame-note">3D view from the recorded spacecraft position</p>}
          {stage === 'replay' && <p className="frame-note">{activeVisit ? 'Marker shows the visit pointing center' : 'Release image aligned from embedded sky coordinates'}</p>}
          <div className="view-footer">
            <div className="view-navigation">
              <span id="view-help">Drag or use arrow keys · Scroll or use + / − to zoom</span>
              <div className="view-buttons" role="group" aria-label="Zoom controls">
                <button onClick={() => setCommand({ action: 'zoom-out' })} disabled={!viewAvailable || slewing} aria-label="Zoom out">−</button>
                <button onClick={() => setCommand({ action: 'zoom-in' })} disabled={!viewAvailable || slewing} aria-label="Zoom in">+</button>
              </div>
            </div>
            <div className="view-options">
              {!replay && <div className="orbit-options" role="group" aria-label="Orbit paths">
                <button className="quiet orbit-toggle" disabled={!viewAvailable} aria-pressed={showRomanPath}
                  title={currentCoverage} onClick={() => setShowRomanPath(shown => !shown)}>Telescope paths</button>
                <button className="quiet orbit-toggle natural-path-toggle" disabled={!viewAvailable} aria-pressed={showNaturalPaths}
                  title="Planet and Pluto orbits around the Sun, and the Moon around Earth" onClick={() => setShowNaturalPaths(shown => !shown)}>Planet &amp; Moon paths</button>
              </div>}
              {!replay && showNaturalPaths && <div className="orbit-legend" aria-label="Planet and Moon path colors">
                {planetOrder.map(id => <span key={id} style={{ color: id === 'earth' ? sceneColors.earth : planets[id].color }}>{bodyName(id)}</span>)}
                <span style={{ color: sceneColors.moon }}>Moon</span>
              </div>}
              <div className="view-buttons" role="group" aria-label="Camera views">
                {presets.filter(item => !replay || item.id === 'earth').map(item => (
                  <button key={item.id} disabled={!viewAvailable && !replay}
                    aria-pressed={!replay && preset === item.id} onClick={() => choosePreset(item.id)}>
                    {item.label}
                  </button>
                ))}
                {replay && <button onClick={() => setCommand({ action: 'reset' })} disabled={!viewAvailable || slewing}>Reset image view</button>}
              </div>
            </div>
          </div>
        </section>
        <aside className="panel">
          {earthReplay && earthPhoto ? (
            <>
              <button className="quiet back" onClick={() => openBodyMission('earth')}>Back to Earth mission</button>
              <p className="eyebrow">Earth photo replay</p>
              <h1 ref={heading} tabIndex={-1}>{earthPhoto.title}</h1>
              <EpicPhoto photo={earthPhoto} />
            </>
          ) : stage === 'earth' && bodyMission ? (
            <BodyMission key={bodyMission} body={bodyMission} heading={heading} onBack={() => openBodyMission(null)}
              onView={() => choosePreset(bodyPreset(bodyMission), false)} onEarthPhoto={startEarthPhoto} />
          ) : stage === 'earth' ? (
            <>
              <h1 ref={heading} tabIndex={-1}>Missions</h1>
              <details open className="mission-menu">
                <summary>Telescopes</summary>
                <button className="mission" onClick={() => changeStage('roman')}>
                  <span className="mission-dot" aria-hidden="true" style={{ background: sceneColors.roman }} />
                  <span><strong>Roman</strong><small>Nancy Grace Roman Space Telescope</small></span>
                </button>
              </details>
              <details open className="mission-menu">
                <summary>Planets &amp; Pluto</summary>
                {planetOrder.map(body => <button key={body} className="mission" onClick={() => { openBodyMission(body); choosePreset(bodyPreset(body), false) }}>
                  <span className="mission-dot" aria-hidden="true" style={{ background: body === 'earth' ? sceneColors.earth : planets[body].color }} />
                  <span><strong>{bodyName(body)}</strong>{body === 'pluto' && <small>Dwarf planet</small>}</span>
                </button>)}
              </details>
              <details className="mission-menu">
                <summary>Sun &amp; Moon</summary>
                {(['moon', 'sun'] as const).map(body => <button key={body} className="mission" onClick={() => openBodyMission(body)}>
                  <span className="mission-dot" aria-hidden="true" style={{ background: sceneColors[body] }} />
                  <span><strong>{bodyName(body)}</strong><small>{body === 'moon' ? 'Natural satellite' : 'Star'}</small></span>
                </button>)}
              </details>
            </>
          ) : stage === 'roman' ? (
            <>
              <button className="quiet back" onClick={() => changeStage('earth')}>← Missions</button>
              <h1 ref={heading} tabIndex={-1}>Roman</h1>
              <p className="muted">
                {currentPosition ? formatDistance(currentPosition) + ' from Earth’s center · predicted' : 'Current position outside the published sample window.'}
                <br /><small>JPL trajectory samples · {currentCoverage}</small>
              </p>
              <button className="quiet inspect" disabled={!viewAvailable || !currentPosition}
                aria-pressed={preset === 'inspect-roman'} onClick={() => choosePreset('inspect-roman')}>Inspect telescope</button>
              <small className="model-credit"><a href="https://science.nasa.gov/mission/roman-space-telescope/roman-observatory/">3D model · NASA Goddard / Conceptual Image Lab</a></small>
              <p className="muted">Featured observations</p>
              <div className="featured-list">
                {observations.map(item => (
                  <button key={item.id} className="featured" onClick={() => startReplay(item)}>
                    <img src={item.image} alt="" loading="lazy" />
                    <span><strong>{item.name}</strong><small>Replay observation →</small></span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <button className="quiet back" onClick={() => changeStage('roman')}>← Roman gallery</button>
              <p className="eyebrow">Observation replay</p>
              <h1 ref={heading} tabIndex={-1}>{observation.name}</h1>
              <p>{observation.description}</p>
              <figure>
                <img src={observation.image} alt={'Roman release image of ' + observation.name} />
                <figcaption>NASA, STScI, Caltech/IPAC · processing credits in the official release</figcaption>
              </figure>
              {observation.visits.length > 1 && (
                <fieldset className="visit-picker" disabled={stage === 'slew'}>
                  <legend>{observation.id === 'carina' ? 'Explore archive visits' : 'Archive visits'}</legend>
                  <button className="quiet" onClick={() => updateVisit(null)} disabled={visitIndex === null}>
                    {observation.id === 'carina' ? 'Full mosaic' : 'Full image'}
                  </button>
                  <label htmlFor="visit-slider">Visit {visitIndex === null ? 'overview' : visitIndex + 1 + ' of ' + observation.visits.length}</label>
                  <input id="visit-slider" type="range" min="-1" max={observation.visits.length - 1}
                    value={visitIndex ?? -1} aria-valuetext={activeVisit ? formatVisit(activeVisit) : 'Full image'}
                    onChange={event => updateVisit(event.currentTarget.value === "-1" ? null : Number(event.currentTarget.value))} />
                  <label htmlFor="visit-list">Jump to a visit</label>
                  <select id="visit-list" value={visitIndex ?? ''} onChange={event => updateVisit(event.currentTarget.value === '' ? null : Number(event.currentTarget.value))}>
                    <option value="">Full image</option>
                    {observation.visits.map((visit, index) => <option key={visit.id} value={index}>{formatVisit(visit)} · {visit.filters}</option>)}
                  </select>
                  {activeVisit && <p role="status">{formatVisit(activeVisit)} · {activeVisit.filters}</p>}
                  <small>Visit pointings are shown against the full release image. Each visit may contain multiple exposures.</small>
                </fieldset>
              )}
              <details ref={technical}>
                <summary>Technical details</summary>
                <dl>
                  <div><dt>Observing window</dt><dd>{observation.window}</dd></div>
                  <div><dt>Camera reference</dt><dd>{activeVisit ? 'Selected visit start' : 'First listed visit start'}<br />{formatVisit(originVisit)}</dd></div>
                  <div><dt>Roman from Earth’s center</dt><dd>{formatDistance(originVisit.position)}</dd></div>
                  <div><dt>Instrument</dt><dd>Wide Field Instrument</dd></div>
                  <div><dt>Program</dt><dd>{observation.program}</dd></div>
                  {activeVisit && <div><dt>Visit ID</dt><dd>{activeVisit.id}</dd></div>}
                  <div><dt>Filters</dt><dd>{observation.filters}</dd></div>
                  {'color' in observation && <div><dt>Release colors</dt><dd>{observation.color}</dd></div>}
                </dl>
              </details>
              <div className="sources"><a href={observation.source}>Official image release ↗</a><a href={archiveSource}>STScI archive ↗</a><a href={trajectorySource}>JPL Horizons ↗</a></div>
            </>
          )}
        </aside>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
