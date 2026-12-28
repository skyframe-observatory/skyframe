import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { bodyName } from '../missions/BodyMission'
import MissionImage from '../missions/MissionImage'
import { formatSurfaceCoordinates, formatSurfaceSize, gazetteerSource, surfaceColor, surfaceSummary } from '../scene/surfaceFeatures'
import type { SurfaceCatalog, SurfaceFeature } from '../scene/surfaceFeatures'
import { surfaceBodies, surfaceRadiusKm } from '../scene/surfaceGeometry'
import type { SurfaceBody } from '../scene/surfaceGeometry'
import GalleryMore, { galleryInitial } from './GalleryMore'
import { SurfaceFeatureSearch } from './SceneSearch'
import { hasSurfaceMap, surfaceMapView } from './surfaceMap'
import type { SurfaceMapView } from './surfaceMap'
import { viewSources } from './viewSources'

const families: [string, readonly SurfaceBody[]][] = [
  ['Planets and the Moon', ['mercury', 'venus', 'moon', 'mars', 'pluto']],
  ['Moons of Jupiter', ['io', 'europa', 'ganymede', 'callisto']],
  ['Moons of Saturn', ['mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus']],
  ['Moons of Uranus', ['miranda', 'ariel', 'umbriel', 'titania', 'oberon']],
  ['Moons of Neptune and Pluto', ['triton', 'charon']],
]

const label = (body: SurfaceBody) => body === 'moon' ? 'Moon' : bodyName(body)

function SurfaceMap({ feature }: { feature: SurfaceFeature }) {
  const [view, setView] = useState<SurfaceMapView | null | undefined>(undefined)
  useEffect(() => {
    let active = true
    setView(undefined)
    surfaceMapView(feature, surfaceRadiusKm(feature.body)).then(
      result => { if (active) setView(result) },
      () => { if (active) setView(null) },
    )
    return () => { active = false }
  }, [feature])
  if (view === undefined) return <p className="muted" role="status">Loading map view…</p>
  if (!view) return null
  const source = viewSources({ kind: 'body', id: feature.body })[0]
  const caption = <>Map view about {formatSurfaceSize(view.spanKm)} wide. <a href={source.url}>{source.label}</a></>
  return <figure>
    <MissionImage src={view.src} alt={'Map view of ' + feature.name} title={feature.name} caption={caption} />
    <figcaption>{caption}</figcaption>
  </figure>
}

function SurfaceDetails({ feature, onScale }: { feature: SurfaceFeature; onScale?: (feature: SurfaceFeature) => void }) {
  const photo = feature.photo
  const caption = photo && <>{photo.title} · {photo.credit} · <a href={photo.source}>Image source</a></>
  const facts = [
    { label: 'World', value: label(feature.body) },
    { label: 'Type', value: feature.kind === feature.type || feature.landed ? feature.kind : feature.kind + ' (' + feature.type + ')' },
    ...(feature.sizeKm ? [{ label: 'Size', value: formatSurfaceSize(feature.sizeKm) + ' · ' + (feature.sizeKm / 1.609344).toLocaleString('en-US', { maximumFractionDigits: feature.sizeKm < 16 ? 1 : 0 }) + ' mi' }] : []),
    { label: 'Location', value: formatSurfaceCoordinates(feature) },
    ...(feature.landed ? [{ label: 'Arrived', value: feature.landed }] : []),
    ...(feature.named ? [{ label: 'Name approved', value: String(feature.named) }] : []),
  ]
  return <section aria-label={feature.name} className="sky-event-details surface-details" style={{ '--mission-group-accent': surfaceColor(feature) } as CSSProperties}>
    <strong style={{ color: surfaceColor(feature) }}>{feature.name}</strong>
    <p>{feature.description}</p>
    {photo ? <figure>
      <MissionImage src={import.meta.env.BASE_URL + photo.file} alt={photo.title} title={photo.title} caption={caption} />
      <figcaption>{caption}</figcaption>
    </figure> : hasSurfaceMap(feature.body) && <SurfaceMap feature={feature} />}
    <dl className="mission-facts">
      {facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
    </dl>
    {feature.origin && <p><strong>Name origin:</strong> {feature.origin}</p>}
    {onScale && feature.sizeKm && <button type="button" className="quiet" onClick={() => onScale(feature)}>Measure in Scale tools</button>}
    <p className="sources"><a href={feature.source.url}>{feature.source.label}</a></p>
  </section>
}

export default function SurfaceAtlasPanel({ catalog, choice, viewed, fixedBody, viewAvailable, onChoose, onView, onScale }: {
  catalog: SurfaceCatalog | null
  choice: SurfaceFeature | null
  viewed: SurfaceBody | null
  fixedBody?: SurfaceBody
  viewAvailable: boolean
  onChoose: (feature: SurfaceFeature) => void
  onView: (feature: SurfaceFeature) => void
  onScale?: (feature: SurfaceFeature) => void
}) {
  const [picked, setPicked] = useState<SurfaceBody | null>(null)
  const body = fixedBody ?? picked ?? choice?.body ?? viewed ?? 'mars'
  const [kind, setKind] = useState('')
  const [highlightsOnly, setHighlightsOnly] = useState(true)
  const [limit, setLimit] = useState(galleryInitial)
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!choice) return
    setPicked(choice.body)
    setKind(current => current === choice.type ? current : '')
    setLimit(galleryInitial)
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    top.current?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
  }, [choice])

  const features = catalog?.byBody[body]
  const kinds = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>()
    for (const feature of features ?? []) {
      const entry = counts.get(feature.type)
      if (entry) entry.count++
      else counts.set(feature.type, { name: feature.landed ? feature.type : feature.kind, count: 1 })
    }
    return [...counts].sort((a, b) => b[1].count - a[1].count)
  }, [features])
  const type = kinds.some(([name]) => name === kind) ? kind : ''
  const listed = useMemo(() => {
    if (!features) return []
    if (type) return features.filter(feature => feature.type === type)
    const highlights = features.filter(feature => feature.highlight)
    return highlightsOnly && highlights.length ? highlights : features
  }, [features, type, highlightsOnly])

  if (!catalog || !features) return <div className="visit-picker"><p role="status">Loading surface features…</p></div>

  const typeSelect = <select id="surface-kind" value={type} onChange={event => { setKind(event.currentTarget.value); setLimit(galleryInitial) }}>
    <option value="">All types</option>
    {kinds.map(([id, { name, count }]) => <option key={id} value={id}>{name} ({count.toLocaleString('en-US')})</option>)}
  </select>

  return <div ref={top} className="visit-picker sky-events-panel">
    {choice && choice.body === body && <>
      <button type="button" className="quiet" disabled={!viewAvailable} onClick={() => onView(choice)}>Fly to this place</button>
      <SurfaceDetails key={choice.id} feature={choice} onScale={onScale} />
    </>}
    {!fixedBody && <>
      <label htmlFor="surface-body">World</label>
      <div className="constellation-picker">
        <select id="surface-body" value={body} onChange={event => { setPicked(event.currentTarget.value as SurfaceBody); setKind(''); setLimit(galleryInitial) }}>
          {families.map(([family, bodies]) => <optgroup key={family} label={family}>
            {bodies.map(id => <option key={id} value={id}>{label(id)} ({catalog.byBody[id].length.toLocaleString('en-US')})</option>)}
          </optgroup>)}
        </select>
        <SurfaceFeatureSearch features={catalog.features} onSelect={onChoose} />
      </div>
    </>}
    <label htmlFor="surface-kind">Type</label>
    {fixedBody ? <div className="constellation-picker">
      {typeSelect}
      <SurfaceFeatureSearch features={features} onSelect={onChoose} />
    </div> : typeSelect}
    {!type && <div className="visit-actions">
      <button type="button" className="quiet mission-toggle" aria-pressed={highlightsOnly}
        onClick={() => { setHighlightsOnly(true); setLimit(galleryInitial) }}>Highlights</button>
      <button type="button" className="quiet mission-toggle" aria-pressed={!highlightsOnly}
        onClick={() => { setHighlightsOnly(false); setLimit(galleryInitial) }}>All features</button>
    </div>}
    <p className="muted">{listed.length.toLocaleString('en-US')} places on {body === 'moon' ? 'the Moon' : label(body)}</p>
    <ul className="sky-event-list">
      {listed.slice(0, limit).map(feature => (
        <li key={feature.id}>
          <button type="button" className="quiet sky-event-row" aria-pressed={choice?.id === feature.id} onClick={() => onChoose(feature)}>
            <strong style={{ color: surfaceColor(feature) }}>{feature.name}</strong>
            <small>{surfaceSummary(feature)}</small>
          </button>
        </li>
      ))}
    </ul>
    {listed.length - limit <= 400
      ? <GalleryMore remaining={listed.length - limit} onMore={count => setLimit(value => value + count)} onAll={() => setLimit(listed.length)} />
      : <div className="gallery-more-row">
        <button type="button" className="quiet gallery-more" onClick={() => setLimit(value => value + 20)}>
          Load more ({(listed.length - limit).toLocaleString('en-US')} remaining)
        </button>
      </div>}
    {fixedBody
      ? <p>Choose a place to fly there.{(fixedBody === 'venus' || fixedBody === 'titan') && ' ' + label(fixedBody) + ' hides its surface under ' + (fixedBody === 'venus' ? 'clouds' : 'haze') + ', so labels mark where each place lies below.'}</p>
      : <p>{catalog.features.length.toLocaleString('en-US')} named places on {surfaceBodies.length} planets and moons. Choose one to fly there. Venus and Titan hide their surfaces under clouds and haze, so their labels mark where each place lies below.</p>}
    <p className="sources">Names, locations, and sizes come from the <a href={gazetteerSource.url}>{gazetteerSource.label}</a>. Photos come from the <a href="https://images.nasa.gov/">NASA Image and Video Library</a> and mission archives.</p>
  </div>
}
