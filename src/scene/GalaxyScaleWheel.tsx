import { useRef } from 'react'
import type { PointerEvent, WheelEvent } from 'react'
import {
  clampVoyageAu, formatVoyageDistance, voyageAuFromWheelT, voyageRegion, voyageTicks, voyageWheelT,
} from './galaxy/galaxyScale'

export default function GalaxyScaleWheel({ distanceAu, onDistanceAu, onSolarSystem, onLeave }: {
  distanceAu: number
  onDistanceAu: (distanceAu: number) => void
  onSolarSystem: () => void
  onLeave: () => void
}) {
  const track = useRef<HTMLDivElement>(null)
  const t = voyageWheelT(distanceAu)
  const region = voyageRegion(distanceAu)

  const setFromClientY = (clientY: number) => {
    const box = track.current?.getBoundingClientRect()
    if (!box || box.height <= 0) return
    const nextT = 1 - ((clientY - box.top) / box.height - 0.08) / 0.84
    onDistanceAu(clampVoyageAu(voyageAuFromWheelT(nextT)))
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    setFromClientY(event.clientY)
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    setFromClientY(event.clientY)
  }
  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.preventDefault()
    const factor = event.deltaY > 0 ? 1.45 : 1 / 1.45
    onDistanceAu(clampVoyageAu(distanceAu * factor))
  }

  return (
    <aside className="galaxy-scale" aria-label="Voyage scale">
      <p className="galaxy-scale-kicker">Distance from the Sun</p>
      <p className="galaxy-scale-value">{formatVoyageDistance(distanceAu)}</p>
      <p className="galaxy-scale-region">{region}</p>
      <div
        ref={track}
        className="galaxy-scale-wheel"
        role="slider"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(t * 100)}
        aria-valuetext={`${formatVoyageDistance(distanceAu)}, ${region}`}
        aria-label="Camera distance from the Sun"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onWheel={onWheel}
        onKeyDown={event => {
          if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
            event.preventDefault()
            onDistanceAu(clampVoyageAu(distanceAu * 1.55))
          } else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
            event.preventDefault()
            onDistanceAu(clampVoyageAu(distanceAu / 1.55))
          }
        }}
      >
        <span className="galaxy-scale-rail" />
        {voyageTicks.map(tick => (
          <button
            key={tick.label}
            type="button"
            className="galaxy-scale-tick"
            style={{ bottom: `${8 + voyageWheelT(tick.au) * 84}%` }}
            onClick={() => onDistanceAu(clampVoyageAu(tick.au))}
          >
            {tick.label}
          </button>
        ))}
        <span className="galaxy-scale-thumb" style={{ bottom: `${8 + t * 84}%` }} />
      </div>
      <div className="galaxy-scale-actions">
        <button type="button" className="quiet" onClick={onSolarSystem}>Solar System</button>
        <button type="button" className="quiet" onClick={onLeave}>Back to Earth</button>
      </div>
    </aside>
  )
}
