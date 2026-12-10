import { useEffect, useLayoutEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { Vector3 } from 'three'
import { Line2 } from 'three/addons/lines/Line2.js'
import { LineGeometry } from 'three/addons/lines/LineGeometry.js'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'
import { EARTH_RADIUS_KM, geocentricScenePosition } from './skyGeometry'
import type { SolarSystemState } from './bodies/solarSystem'
import SceneMarker from './SceneMarker'

const earth = new Vector3()
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const estimate = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 })

const comparisons = {
  moon: { label: 'Earth to Moon', unit: 'school buses end to end', km: 0.012, basis: '12 m per bus' },
  solar: { label: 'Earth to Sun', unit: 'laps around Earth\'s equator', km: 2 * Math.PI * EARTH_RADIUS_KM },
  wide: { label: 'Earth to Roman', unit: 'back-to-back marathons', km: 42.195 },
  system: { label: 'Sun to Neptune', unit: 'years on a nonstop jet', km: 900 * 24 * 365.25, basis: '900 km/h' },
} as const

type Scale = { kind: keyof typeof comparisons; start: Vector3; end: Vector3; midpoint: Vector3; km: number }

export function overviewScale(preset: string, system: SolarSystemState, roman: number[] | null): Scale | null {
  if (preset !== 'moon' && preset !== 'solar' && preset !== 'wide' && preset !== 'system') return null
  const start = preset === 'system' ? system.sun : earth
  const end = preset === 'moon' ? system.moon : preset === 'solar' ? system.sun :
    preset === 'system' ? system.planets.neptune.position : roman ? geocentricScenePosition(roman) : null
  return end ? { kind: preset, start, end, midpoint: start.clone().lerp(end, 0.5), km: start.distanceTo(end) * EARTH_RADIUS_KM } : null
}

export function OverviewScaleLabel({ scale, anchor }: { scale: Scale; anchor: RefObject<HTMLDivElement | null> }) {
  const comparison: { label: string; unit: string; km: number; basis?: string } = comparisons[scale.kind]
  return (
    <div ref={anchor} className="overview-scale-label">
      <strong>{comparison.label}</strong>
      <span>{number.format(scale.km)} km / {number.format(scale.km / 1.609344)} mi</span>
      <small>About {estimate.format(scale.km / comparison.km)} {comparison.unit}{comparison.basis && ' (' + comparison.basis + ')'}</small>
    </div>
  )
}

export function OverviewScaleLine({ scale, anchor }: { scale: Scale; anchor: RefObject<HTMLDivElement | null> }) {
  const line = useMemo(() => new Line2(
    new LineGeometry().setPositions([0, 0, 0, 0, 0, 0]),
    new LineMaterial({ color: '#c3e5ff', linewidth: 2, transparent: true, opacity: 0.82, toneMapped: false, depthWrite: false }),
  ), [])
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])
  useLayoutEffect(() => {
    const { instanceStart, instanceEnd } = line.geometry.attributes
    instanceStart.setXYZ(0, scale.start.x, scale.start.y, scale.start.z)
    instanceEnd.setXYZ(0, scale.end.x, scale.end.y, scale.end.z)
    instanceStart.needsUpdate = true
    instanceEnd.needsUpdate = true
  }, [line, scale.start, scale.end])
  return <><primitive object={line} frustumCulled={false} /><SceneMarker anchor={anchor} position={scale.midpoint} /></>
}
