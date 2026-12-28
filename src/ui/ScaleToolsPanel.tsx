import { KM_PER_AU } from 'astronomy-engine'
import { useEffect, useId, useMemo, useState } from 'react'
import type { PointerEvent } from 'react'
import { useDataset } from '../lazyDataset'
import type { LazyDataset } from '../lazyDataset'
import type { SolarSystemState } from '../scene/bodies/solarSystem'
import { exoplanetCatalog } from '../scene/exoplanets'
import { EARTH_RADIUS_KM, imageDirection } from '../scene/skyGeometry'
import { surfaceCatalog } from '../scene/surfaceFeatures'
import type { TelescopeId } from '../telescopes/observation'
import {
  KM_PER_LY, KM_PER_MILE, LIGHT_KM_S, SECONDS_PER_YEAR, amount, distanceDetails, exoplanetObject, formatAngle, formatDistance,
  formatDuration, formatSpeed, imageField, lightTime, scaleImageById, scaleImages, scaleObjectById, scaleObjects, scaleStart, spanAt, surfaceFeatureImage, surfaceObject, travelSpeeds,
} from './scaleData'
import type { ScaleContext, ScaleImage, ScaleObject, ScalePlace, ScaleView } from './scaleData'

export type ScaleToolsProps = ScaleView & {
  system: SolarSystemState
  epoch: number
  telescopes: Partial<Record<TelescopeId, number[] | null>>
}

type Choice = { id: string; name: string; group: string; detail?: string }

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim()
}

function useDatasets(first?: LazyDataset<unknown>, second?: LazyDataset<unknown>, third?: LazyDataset<unknown>) {
  const [, setLoaded] = useState(0)
  useEffect(() => {
    const stops = [first, second, third].flatMap(dataset => {
      if (!dataset) return []
      const stop = dataset.subscribe(() => setLoaded(count => count + 1))
      if (!dataset.get()) void dataset.load()
      return [stop]
    })
    return () => stops.forEach(stop => stop())
  }, [first, second, third])
}

function Picker({ label, value, choices, onPick, onSearch }: {
  label: string; value: string; choices: Choice[]; onPick: (id: string) => void; onSearch?: (searching: boolean) => void
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const groups = useMemo(() => [...new Set(choices.map(choice => choice.group))], [choices])
  const results = useMemo(() => {
    if (!open) return []
    const words = normalize(query).split(' ').filter(Boolean)
    const titleQuery = normalize(query)
    const found: { choice: Choice; score: number }[] = []
    for (const choice of choices) {
      if (group && choice.group !== group) continue
      const title = normalize(choice.name)
      if (words.length) {
        const text = normalize(choice.name + ' ' + choice.group + ' ' + (choice.detail ?? ''))
        if (!words.every(word => text.includes(word))) continue
      }
      const score = !titleQuery ? 3 : title === titleQuery ? 0 : title.startsWith(titleQuery) ? 1 : title.includes(titleQuery) ? 2 : 3
      found.push({ choice, score })
    }
    return found.sort((left, right) => left.score - right.score).slice(0, 60).map(item => item.choice)
  }, [open, query, group, choices])

  const toggle = (next: boolean) => {
    setOpen(next)
    onSearch?.(next)
    if (!next) setQuery('')
  }

  return <div className="scale-picker" onKeyDown={event => {
    if (open && event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); toggle(false) }
  }}>
    <span className="scale-label" id={id}>{label}</span>
    <button type="button" className="quiet scale-picker-button" aria-expanded={open} aria-labelledby={id + ' ' + id + '-value'} onClick={() => toggle(!open)}>
      <span id={id + '-value'}>{value}</span><span aria-hidden="true">{open ? '▴' : '▾'}</span>
    </button>
    {open && <div className="scale-picker-menu">
      <input type="search" autoFocus placeholder="Search" aria-label={'Search ' + label.toLowerCase()} value={query}
        onChange={event => setQuery(event.currentTarget.value)}
        onKeyDown={event => { if (event.key === 'Enter' && results[0]) { onPick(results[0].id); toggle(false) } }} />
      <select aria-label={label + ' category'} value={group} onChange={event => setGroup(event.currentTarget.value)}>
        <option value="">All categories</option>
        {groups.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
      <ul>
        {results.map(choice => <li key={choice.id}>
          <button type="button" className="quiet" onClick={() => { onPick(choice.id); toggle(false) }}>
            {choice.name}<small>{choice.detail ? choice.detail + ' · ' + choice.group : choice.group}</small>
          </button>
        </li>)}
        {!results.length && <li className="muted">No matches</li>}
      </ul>
      {results.length >= 60 && <small>Showing the first 60. Search to narrow the list.</small>}
    </div>}
  </div>
}

function Facts({ facts }: { facts: { label: string; value: string; detail?: string }[] }) {
  return <dl className="scale-facts">
    {facts.map((fact, index) => <div key={index}><dt>{fact.label}</dt><dd>{fact.value}{fact.detail && <small>{fact.detail}</small>}</dd></div>)}
  </dl>
}

const distanceUnits = [
  { id: 'km', label: 'km', km: 1 },
  { id: 'mi', label: 'mi', km: KM_PER_MILE },
  { id: 'au', label: 'AU', km: KM_PER_AU },
  { id: 'ly', label: 'light-years', km: KM_PER_LY },
]
const speedUnits = [
  { id: 'kmh', label: 'km/h', kmPerSecond: 1 / 3600 },
  { id: 'mph', label: 'mph', kmPerSecond: KM_PER_MILE / 3600 },
  { id: 'kms', label: 'km/s', kmPerSecond: 1 },
  { id: 'c', label: '% of light speed', kmPerSecond: LIGHT_KM_S / 100 },
]
const arrivalDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' })

function unitFor(distanceKm: number) {
  return distanceKm >= 0.1 * KM_PER_LY ? 'ly' : distanceKm >= 0.1 * KM_PER_AU ? 'au' : 'km'
}

function ImageScale({ image, onUse }: { image: ScaleImage; onUse: (distanceKm: number, label: string) => void }) {
  const [points, setPoints] = useState<[number, number][]>(() => image.wcs ? [[0, 0.5], [1, 0.5]] : [])
  const field = image.wcs ? imageField(image.wcs) : null
  const facts = image.facts?.() ?? []
  const angle = image.wcs && points.length === 2
    ? imageDirection(image.wcs, points[0][0], 1 - points[0][1]).angleTo(imageDirection(image.wcs, points[1][0], 1 - points[1][1])) * 180 / Math.PI * 60
    : null
  const measured = angle !== null && image.distanceKm ? spanAt(angle, image.distanceKm) : null

  const mark = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const point: [number, number] = [
      Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)),
      Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)),
    ]
    setPoints(current => current.length === 1 ? [current[0], point] : [point])
  }

  return <div className="scale-image">
    <div className="scale-image-frame" data-measurable={Boolean(image.wcs)} onPointerDown={image.wcs ? mark : undefined}>
      <img src={image.src} alt={image.title} draggable={false} />
      {points.length > 0 && <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {points.length === 2 && <line x1={points[0][0] * 100} y1={points[0][1] * 100} x2={points[1][0] * 100} y2={points[1][1] * 100} vectorEffect="non-scaling-stroke" />}
      </svg>}
      {points.map(([x, y], index) => <span key={index} className="scale-image-point" style={{ left: x * 100 + '%', top: y * 100 + '%' }} />)}
    </div>
    <div className="scale-image-info">
      <p className="scale-image-title">{image.title}<small>{image.detail}</small></p>
      <Facts facts={[
        ...(image.distanceKm ? [{ label: 'Distance from Earth', value: formatDistance(image.distanceKm), detail: lightTime(image.distanceKm) + ' light travel' }] : []),
        ...(field ? [{ label: 'Field of view', value: formatAngle(field.width) + ' × ' + formatAngle(field.height), detail: amount(field.width / 31) + '× the width of the full Moon' }] : []),
        ...(field && image.distanceKm ? [{ label: 'Approximate size of the view', value: formatDistance(spanAt(field.width, image.distanceKm)) + ' × ' + formatDistance(spanAt(field.height, image.distanceKm)) }] : []),
        ...facts.map(fact => ({ label: fact.label, value: formatDistance(fact.km), detail: lightTime(fact.km) + ' light travel' })),
      ]} />
      {image.wcs && <div className="scale-measure">
        <label className="scale-span">
          <span className="scale-label">Measure across the image, or click two points</span>
          <input type="range" min="0.01" max="1" step="0.01" value={points.length === 2 ? Math.max(0.01, Math.min(1, Math.hypot(points[1][0] - points[0][0], points[1][1] - points[0][1]))) : 0.01}
            onChange={event => { const span = Number(event.currentTarget.value); setPoints([[0.5 - span / 2, 0.5], [0.5 + span / 2, 0.5]]) }} />
        </label>
        <div aria-live="polite">
          {angle === null ? <p className="muted">Choose a second point on the image.</p> : <>
            <p><strong>{measured !== null ? formatDistance(measured) : formatAngle(angle)}</strong>
              <small>{measured !== null ? formatAngle(angle) + ' · ' + lightTime(measured) + ' light travel' : 'Angle on the sky'}</small></p>
            {measured !== null && measured > 0 && <button type="button" className="quiet" onClick={() => onUse(measured, 'Measured on ' + image.title)}>Use on the ruler</button>}
          </>}
        </div>
      </div>}
      {facts.length > 0 && <select aria-label="Put an image measurement on the ruler" value=""
        onChange={event => { const fact = facts[Number(event.currentTarget.value)]; if (fact) onUse(fact.km, fact.label) }}>
        <option value="" disabled>Put a measurement on the ruler…</option>
        {facts.map((fact, index) => <option key={fact.label} value={index}>{fact.label}</option>)}
      </select>}
      {image.note && <p className="muted">{image.note}</p>}
    </div>
  </div>
}

export default function ScaleToolsPanel({ system, epoch, telescopes, ...view }: ScaleToolsProps) {
  const context: ScaleContext = { system, epoch, telescopes }
  const start = scaleStart(view, system)
  const [from, setFrom] = useState(start.from)
  const [to, setTo] = useState(start.to)
  const [custom, setCustom] = useState<{ value: string; unit: string; label: string } | null>(() => start.ruler
    ? { value: String(start.ruler.km), unit: 'km', label: start.ruler.label } : null)
  const [marker, setMarker] = useState(1)
  const [speedId, setSpeedId] = useState('voyager')
  const [customSpeed, setCustomSpeed] = useState('30')
  const [speedUnit, setSpeedUnit] = useState('kms')
  const [imageId, setImageId] = useState(() => start.image
    ?? scaleImages.find(item => item.object === start.to)?.id
    ?? (start.to.startsWith('scope:') ? scaleImages.find(item => item.group === 'Telescope images' && item.detail.startsWith(scaleObjectById.get(start.to)!.name + ' · '))?.id : undefined)
    ?? 'obs:' + view.observation.id)
  const [searching, setSearching] = useState(false)
  const catalog = useDataset(exoplanetCatalog, searching)
  const surfaces = useDataset(surfaceCatalog, searching || Boolean(view.surfaceFeature))
  const [extra] = useState(start.extra)

  const objects = useMemo(() => {
    const list = [...scaleObjects]
    if (extra && !scaleObjectById.has(extra.id)) list.unshift(extra)
    if (surfaces) for (const feature of surfaces.features) {
      if (extra?.id !== 'feature:' + feature.id) list.push(surfaceObject(feature))
    }
    if (catalog) for (const system of catalog) {
      if (system.ly !== undefined && !scaleObjectById.has('exo:' + system.id) && extra?.id !== 'exo:' + system.id) list.push(exoplanetObject(system))
    }
    return list
  }, [catalog, surfaces, extra])
  const byId = useMemo(() => new Map(objects.map(object => [object.id, object])), [objects])
  const find = (id: string): ScaleObject | undefined => id === start.extra?.id ? start.extra : byId.get(id) ?? scaleObjectById.get(id)
  const origin = find(from)
  const target = find(to)
  const images = useMemo(() => surfaces
    ? [...scaleImages, ...surfaces.features.flatMap(feature => surfaceFeatureImage(feature) ?? [])]
    : scaleImages, [surfaces])
  const imageById = useMemo(() => new Map(images.map(item => [item.id, item])), [images])
  const image = imageById.get(imageId)
  useDatasets(origin?.dataset, target?.dataset, image?.dataset)

  const place = (object?: ScaleObject): ScalePlace => object ? object.place(context) : { position: null }
  const a = place(origin)
  const b = place(target)
  const loading = [origin, target].some(object => object?.dataset && !object.dataset.get())
  const customKm = custom ? Number(custom.value) * distanceUnits.find(unit => unit.id === custom.unit)!.km : NaN
  const distance = custom ? (customKm > 0 ? customKm : null)
    : !loading && a.position && b.position ? a.position.distanceTo(b.position) * EARTH_RADIUS_KM : null
  const missing = [!a.position && origin, !b.position && target].filter((object): object is ScaleObject => Boolean(object))

  const fromName = custom ? 'Start' : origin?.name ?? 'Start'
  const toName = custom ? custom.label : target?.name ?? 'End'
  const marked = distance === null ? null : distance * marker

  const objectSpeeds = [
    ...(start.speed ? [{ id: 'view', ...start.speed }] : []),
    ...(!custom ? [[origin, a], [target, b]] as const : []).flatMap(([object, where]) =>
      object && where.speed && !(start.speed && object.id === 'current') ? [{ id: 'now:' + object.id, label: object.name + ' speed', kmPerSecond: where.speed }] : []),
  ]
  const speeds = [...objectSpeeds, ...travelSpeeds]
  const chosen = speedId === 'custom'
    ? { label: 'Custom speed', kmPerSecond: Number(customSpeed) * speedUnits.find(unit => unit.id === speedUnit)!.kmPerSecond }
    : speeds.find(speed => speed.id === speedId) ?? travelSpeeds[5]
  const trip = distance !== null && chosen.kmPerSecond > 0 ? distance / chosen.kmPerSecond : null
  const arrival = trip !== null && trip < 5000 * SECONDS_PER_YEAR ? arrivalDate.format(epoch + trip * 1000) : null

  const pick = (setter: (id: string) => void) => (id: string) => { setter(id); setCustom(null); setMarker(1) }
  const useDistance = (distanceKm: number, label: string) => {
    const unit = unitFor(distanceKm)
    setCustom({ unit, label, value: String(Number((distanceKm / distanceUnits.find(item => item.id === unit)!.km).toPrecision(4))) })
    setMarker(1)
  }
  const pickImage = (id: string) => {
    setImageId(id)
    const object = imageById.get(id)?.object
    if (object && (scaleObjectById.has(object) || byId.has(object))) {
      setFrom(object === 'body:earth' ? 'body:moon' : 'body:earth')
      setTo(object)
      setCustom(null)
      setMarker(1)
    }
  }
  const imageChoices = useMemo(() => images.map(item => ({ id: item.id, name: item.title, group: item.group, detail: item.detail })), [images])

  return <div className="scale-tools">
    {start.note && <p className="scale-note">{start.note}</p>}

    <section aria-labelledby="scale-ruler-title">
      <h3 id="scale-ruler-title">Distance and light travel</h3>
      <div className="scale-ends">
        <Picker label="From" value={origin?.name ?? 'Choose'} choices={objects} onPick={pick(setFrom)} onSearch={setSearching} />
        <button type="button" className="quiet scale-swap" aria-label="Swap from and to" title="Swap" onClick={() => { setFrom(to); setTo(from); setCustom(null) }}>⇄</button>
        <Picker label="To" value={target?.name ?? 'Choose'} choices={objects} onPick={pick(setTo)} onSearch={setSearching} />
      </div>
      <div className="scale-row">
        <button type="button" className="quiet mission-toggle" aria-pressed={Boolean(custom)}
          onClick={() => custom ? setCustom(null) : useDistance(distance || KM_PER_AU, 'Custom distance')}>Custom distance</button>
        {custom && <>
          <input type="number" min="0" step="any" aria-label="Custom distance" value={custom.value}
            onChange={event => setCustom({ ...custom, value: event.currentTarget.value, label: 'Custom distance' })} />
          <select aria-label="Distance unit" value={custom.unit} onChange={event => setCustom({ ...custom, unit: event.currentTarget.value })}>
            {distanceUnits.map(unit => <option key={unit.id} value={unit.id}>{unit.label}</option>)}
          </select>
        </>}
      </div>

      {distance === null ? <p className="muted">{custom ? 'Enter a distance greater than zero.'
        : loading ? 'Loading positions…'
        : 'No position is available for ' + missing.map(object => object.name).join(' and ') + ' at this date.'}</p>
        : <>
          <div className="scale-ruler">
            <div className="scale-ruler-ends"><span>{fromName}</span><span>{toName}</span></div>
            <input type="range" min="0" max="1" step="0.001" value={marker} aria-label="Ruler marker"
              aria-valuetext={formatDistance(marked!) + ', ' + lightTime(marked!) + ' light travel'}
              onChange={event => setMarker(Number(event.currentTarget.value))} />
            <div className="scale-ruler-ticks" aria-hidden="true">
              {[0, 0.25, 0.5, 0.75, 1].map(tick => <span key={tick}>{tick ? formatDistance(distance * tick) : '0'}</span>)}
            </div>
          </div>
          <Facts facts={[
            { label: marker === 1 ? 'Distance' : 'Distance at marker', value: formatDistance(marked!), detail: distanceDetails(marked!) },
            { label: marker === 1 ? 'Light travel time' : 'Light travel at marker', value: lightTime(marked!), detail: 'Round trip ' + lightTime(marked! * 2) },
            ...(marker < 1 ? [{ label: 'Full distance', value: formatDistance(distance), detail: lightTime(distance) + ' light travel' }] : []),
          ]} />
          {marker < 1 && <button type="button" className="quiet" onClick={() => setMarker(1)}>Reset marker</button>}
        </>}
    </section>

    <section aria-labelledby="scale-trip-title">
      <h3 id="scale-trip-title">How long to get there</h3>
      {distance === null ? <p className="muted">Choose a distance above to time a trip.</p> : <>
        <div className="scale-trip" aria-live="polite">
          <strong>{trip !== null ? formatDuration(trip) : 'Enter a speed'}</strong>
          <small>{chosen.label}{chosen.kmPerSecond > 0 ? ' · ' + formatSpeed(chosen.kmPerSecond) : ''}{arrival ? ' · arrives ' + arrival : ''}</small>
        </div>
        <div className="scale-speeds">
          {speeds.map(speed => <button key={speed.id} type="button" className="quiet mission-toggle" aria-pressed={speedId !== 'custom' && chosen === speed}
            onClick={() => setSpeedId(speed.id)}>
            <span>{speed.label}</span><small>{formatDuration(distance / speed.kmPerSecond)}</small>
          </button>)}
        </div>
        <div className="scale-row">
          <button type="button" className="quiet mission-toggle" aria-pressed={speedId === 'custom'} onClick={() => setSpeedId('custom')}>Custom speed</button>
          <input type="number" min="0" step="any" aria-label="Custom speed" value={customSpeed}
            onChange={event => { setCustomSpeed(event.currentTarget.value); setSpeedId('custom') }} />
          <select aria-label="Speed unit" value={speedUnit} onChange={event => { setSpeedUnit(event.currentTarget.value); setSpeedId('custom') }}>
            {speedUnits.map(unit => <option key={unit.id} value={unit.id}>{unit.label}</option>)}
          </select>
        </div>
        <p className="muted">Trips assume a straight line at a steady speed.</p>
      </>}
    </section>

    {(!custom || target?.group === 'Surface features') && (a.sizeKm || b.sizeKm) ? <section aria-labelledby="scale-size-title">
      <h3 id="scale-size-title">Size</h3>
      <Facts facts={[
        ...([[origin, a], [target, b]] as const).flatMap(([object, where]) => object && where.sizeKm
          ? [{ label: object.name + ' · ' + (where.sizeLabel ?? 'Size'), value: formatDistance(where.sizeKm), detail: lightTime(where.sizeKm) + ' light travel across' }] : []),
        ...(a.sizeKm && b.sizeKm && origin !== target ? [{
          label: 'Compared',
          value: a.sizeKm >= b.sizeKm ? origin!.name + ' is ' + amount(a.sizeKm / b.sizeKm) + '× ' + target!.name
            : target!.name + ' is ' + amount(b.sizeKm / a.sizeKm) + '× ' + origin!.name,
          detail: !custom && distance && b.sizeKm ? amount(distance / b.sizeKm) + ' ' + target!.name + ' widths fit between them' : undefined,
        }] : []),
      ]} />
      {[origin, target].map((object, index) => {
        const size = index === 0 ? a.sizeKm : b.sizeKm
        if (!object || !size || object.group !== 'Surface features' || (index === 1 && object === origin)) return null
        return <button key={object.id} type="button" className="quiet"
          onClick={() => useDistance(size, object.name + ' size')}>Put {object.name}’s size on the ruler</button>
      })}
    </section> : null}

    <section aria-labelledby="scale-image-title">
      <h3 id="scale-image-title">Image scale</h3>
      <Picker label="Image" value={image?.title ?? 'Choose an image'} choices={imageChoices} onPick={pickImage} onSearch={setSearching} />
      {image ? <ImageScale key={image.id} image={image} onUse={useDistance} />
        : <p className="muted">Pick a telescope, planet, or spacecraft image to see how far away it is and how much it covers.</p>}
    </section>
  </div>
}
