import { Body, HelioVector } from 'astronomy-engine'
import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { BufferGeometry, Line, LineDashedMaterial, Matrix4, Quaternion, Vector3 } from 'three'
import { telescopes } from './observation'
import type { TelescopeId } from './observation'
import { sceneColors } from '../scene/sceneColors'
import SceneMarker from '../scene/SceneMarker'
import { EARTH_RADIUS_KM, geocentricScenePosition, skyDirection } from '../scene/skyGeometry'
import tracks from './telescope-ephemerides.json'
import type { IssOrbit } from './useIssOrbit'

export type AdditionalTelescope = Exclude<TelescopeId, 'roman'>
export const additionalTelescopes = ['hubble', 'webb', 'iss'] as const

const eclipticNorth = skyDirection(270, 66.56)

function solarRotation(antiSun: Vector3) {
  const along = antiSun.clone().normalize()
  const across = along.clone().cross(eclipticNorth).normalize()
  const north = across.clone().cross(along)
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(along, north, across))
}

export function telescopePosition(id: AdditionalTelescope, epoch: number, issOrbit: IssOrbit | null = null) {
  const samples = id === 'iss' ? issOrbit : tracks[id]
  if (!samples?.length) return null
  if (epoch < samples[0][0] || epoch > samples.at(-1)![0]) return null
  const index = samples.findIndex(row => row[0] >= epoch)
  if (index === 0) return samples[0].slice(1, 4)
  const a = samples[index - 1]
  const b = samples[index]
  const step = (b[0] - a[0]) / 1000
  const t = (epoch - a[0]) / (b[0] - a[0])
  const t2 = t * t
  const t3 = t2 * t
  return [1, 2, 3].map(axis => (2 * t3 - 3 * t2 + 1) * a[axis] + (t3 - 2 * t2 + t) * step * a[axis + 3]
    + (-2 * t3 + 3 * t2) * b[axis] + (t3 - t2) * step * b[axis + 3])
}

export function telescopeCoverage(id: AdditionalTelescope, issOrbit: IssOrbit | null = null) {
  const rows = id === 'iss' ? issOrbit : tracks[id]
  if (!rows?.length) return null
  const format = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' })
  return format.formatRange(new Date(rows[0][0]), new Date(rows.at(-1)![0])) + ' UTC'
}

function webbPath() {
  return tracks.webbOrbit.map(([epoch, x, y, z]) => {
    const earth = HelioVector(Body.Earth, new Date(epoch))
    const rotation = solarRotation(new Vector3(earth.x, earth.z, -earth.y)).invert()
    return geocentricScenePosition([x, y, z]).applyQuaternion(rotation)
  })
}

export default function TelescopeOrbit({ id, position, date, sun, showPath, modelReady, marker, issOrbit }: {
  id: AdditionalTelescope; position: number[] | null; date: Date; sun: Vector3; showPath: boolean; modelReady: boolean
  marker: RefObject<HTMLDivElement | null>; issOrbit: IssOrbit | null
}) {
  const epoch = date.getTime()
  const samples = id === 'iss' ? issOrbit : tracks[id]
  const step = id === 'iss' ? 240_000 : 120_000
  const pathPoints = id === 'iss' ? 25 : 50
  const sample = samples?.length ? Math.floor((epoch - samples[0][0]) / step) : 0
  const hasPosition = position !== null
  const firstPathSample = id === 'webb' ? 0 : Math.max(0, Math.min((samples?.length ?? 0) - pathPoints, sample - Math.floor(pathPoints / 2)))
  const line = useMemo(() => {
    if (!showPath || !hasPosition || !samples || samples.length < pathPoints) return null
    const points = id === 'webb' ? webbPath() : id === 'hubble'
      ? samples.slice(firstPathSample, firstPathSample + pathPoints).map(row => geocentricScenePosition(row.slice(1, 4)))
      : Array.from({ length: (pathPoints - 1) * 4 + 1 }, (_, i) => {
        const start = samples[firstPathSample][0]
        const end = samples[firstPathSample + pathPoints - 1][0]
        return geocentricScenePosition(telescopePosition(id, start + (end - start) * i / ((pathPoints - 1) * 4), issOrbit)!)
      })
    const geometry = new BufferGeometry().setFromPoints(points)
    const material = new LineDashedMaterial({
      color: sceneColors[id], dashSize: id !== 'webb' ? 0.065 : 2,
      gapSize: id !== 'webb' ? 0.03 : 0.8, transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false,
    })
    const path = new Line(geometry, material)
    path.computeLineDistances()
    return path
  }, [id, firstPathSample, showPath, hasPosition, pathPoints, samples, issOrbit])
  useEffect(() => () => { line?.geometry.dispose(); line?.material.dispose() }, [line])
  const world = useMemo(() => position ? geocentricScenePosition(position) : null, [position])

  return <>
    {line && <group quaternion={id === 'webb' ? solarRotation(sun.clone().negate()) : undefined}>
      <primitive object={line} />
    </group>}
    <SceneMarker position={world} anchor={marker} fadeWorldSize={modelReady ? telescopes[id].lengthKm / EARTH_RADIUS_KM : 0} />
  </>
}
