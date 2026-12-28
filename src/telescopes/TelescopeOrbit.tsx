import { useEffect, useLayoutEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { telescopes } from './observation'
import type { TelescopeId } from './observation'
import { sceneColors } from '../scene/sceneColors'
import SceneMarker from '../scene/SceneMarker'
import { EARTH_RADIUS_KM, geocentricScenePosition } from '../scene/skyGeometry'
import { orbitLine } from '../scene/orbitLine'
import { interpolateTrajectory, orbitSampleIndex } from './trajectory'
import { lazyDataset, useDataset } from '../lazyDataset'
import type { IssOrbit } from './useIssOrbit'

export type AdditionalTelescope = Exclude<TelescopeId, 'roman'>
export const additionalTelescopes = ['hubble', 'webb', 'chandra', 'euclid', 'tess', 'spitzer', 'gaia', 'kepler', 'iss'] as const

// Sampled ephemerides for the other observatories. The file is large, so it loads as its own chunk.
export const telescopeTracks = lazyDataset(() => import('./telescope-ephemerides.json').then(module => module.default))

function samplesFor(id: AdditionalTelescope, issOrbit: IssOrbit | null) {
  return id === 'iss' ? issOrbit : telescopeTracks.get()?.[id]
}

export function telescopePosition(id: AdditionalTelescope, epoch: number, issOrbit: IssOrbit | null = null) {
  const samples = samplesFor(id, issOrbit)
  if (!samples?.length || epoch < samples[0][0] || epoch > samples.at(-1)![0]) return null
  const index = orbitSampleIndex(samples, epoch)
  if (index === 0 || samples[index][0] === epoch) return samples[index].slice(1, 4)
  const a = samples[index - 1]
  const b = samples[index]
  return interpolateTrajectory(a, b, (epoch - a[0]) / (b[0] - a[0]))
}

export function telescopeCoverage(id: AdditionalTelescope, issOrbit: IssOrbit | null = null) {
  const rows = samplesFor(id, issOrbit)
  if (!rows?.length) return null
  const format = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' })
  return format.formatRange(new Date(rows[0][0]), new Date(rows.at(-1)![0])) + ' UTC'
}

function TelescopePath({ id, samples, epoch }: {
  id: AdditionalTelescope; samples: readonly number[][]; epoch: number
}) {
  const subdivisions = id === 'webb' ? 4 : id === 'iss' ? 24 : 12
  const orbitPeriod = id === 'chandra' ? 63.5 * 3_600_000 : id === 'tess' ? 13.7 * 86_400_000 : null
  const line = useMemo(() => {
    const points = samples.flatMap((a, index) => {
      const b = samples[index + 1]
      return b ? Array.from({ length: subdivisions }, (_, part) =>
        geocentricScenePosition(interpolateTrajectory(a, b, part / subdivisions)),
      ) : [geocentricScenePosition(a.slice(1, 4))]
    })
    return orbitLine(points, sceneColors[id], {
      opacity: 0.75, fadeNear: 0.075,
      dash: orbitPeriod ? undefined : id === 'webb' || id === 'euclid' || id === 'spitzer' || id === 'gaia' || id === 'kepler' ? { size: 2, gap: 0.8 } : { size: 0.065, gap: 0.03 },
    })
  }, [id, orbitPeriod, samples, subdivisions])

  useLayoutEffect(() => {
    if (!orbitPeriod && id !== 'hubble' && id !== 'iss') return
    const window = orbitPeriod ?? 106 * 60_000
    const first = orbitPeriod
      ? Math.max(samples[0][0], Math.min(epoch - window / 2, samples.at(-1)![0] - window))
      : epoch - window / 2
    const start = Math.max(0, orbitSampleIndex(samples, first) - 1)
    const end = Math.min(samples.length - 1, orbitSampleIndex(samples, first + window))
    line.geometry.setDrawRange(start * subdivisions, (end - start) * subdivisions + 1)
  }, [epoch, id, line, orbitPeriod, samples, subdivisions])
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])
  return <primitive object={line} />
}

export default function TelescopeOrbit({ id, position, date, showPath, marker, issOrbit }: {
  id: AdditionalTelescope; position: number[] | null; date: Date; showPath: boolean; modelReady: boolean
  marker: RefObject<HTMLDivElement | null>; issOrbit: IssOrbit | null
}) {
  const tracks = useDataset(telescopeTracks)
  const samples = id === 'iss' ? issOrbit : tracks?.[id]
  const world = useMemo(() => position ? geocentricScenePosition(position) : null, [position])
  return <>
    {showPath && world && samples && samples.length > 1 && <TelescopePath id={id} samples={samples} epoch={date.getTime()} />}
    <SceneMarker id={id} position={world} anchor={marker} fadeWorldSize={telescopes[id].lengthKm / EARTH_RADIUS_KM} />
  </>
}
