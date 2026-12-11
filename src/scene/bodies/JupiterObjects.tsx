import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { Matrix4, Quaternion } from 'three'
import type { ReportSceneLoading } from '../SceneAssetPending'
import JupiterMoonModel from './JupiterMoonModel'
import { orbitLine } from '../orbitLine'
import SceneMarker from '../SceneMarker'
import { skyDirection } from '../skyGeometry'
import { galileanMoons, jupiterMoonIds, jupiterMoonOffset, jupiterMoonRadius, jupiterMoonRecord } from './jupiterSystem'
import type { JupiterMoonId } from './jupiterSystem'
import type { SolarSystemState } from './solarSystem'

export type JupiterMoonMarkers = Record<JupiterMoonId, RefObject<HTMLDivElement | null>>

export default function JupiterObjects({ system, markers, showOrbits, jupiterActive, reportSceneLoading }: {
  system: SolarSystemState
  markers: JupiterMoonMarkers | null
  showOrbits: boolean
  jupiterActive: boolean
  reportSceneLoading: ReportSceneLoading
}) {
  const jupiter = system.planets.jupiter.position
  return (
    <>
      {jupiterMoonIds.map(id => {
        const position = system.jupiterMoons[id]
        const radius = jupiterMoonRadius(id)
        const pole = jupiterMoonRecord(id).pole!
        const x = jupiter.clone().sub(position).normalize()
        const north = skyDirection(pole[0], pole[1])
        const z = x.clone().cross(north).normalize()
        const y = z.clone().cross(x)
        const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
        return (
          <group key={id}>
            <JupiterMoonModel id={id} position={position} sun={system.sun} active={jupiterActive}
              reportSceneLoading={reportSceneLoading} rotation={rotation} />
            {markers && <SceneMarker anchor={markers[id]} position={position} maxObjectDistance={4000}
              fadeWorldSize={radius * 2} avoid={[jupiter]} />}
          </group>
        )
      })}
      {(showOrbits || jupiterActive) && <group position={jupiter}><MoonPaths /></group>}
    </>
  )
}

function MoonPaths() {
  const lines = useMemo(() => jupiterMoonIds.map(id => {
    const span = jupiterMoonRecord(id).periodDays * 86_400_000
    const points = Array.from({ length: 721 }, (_, index) => jupiterMoonOffset(id, new Date(Date.UTC(2000, 0, 1, 12) + span * index / 720)))
    return orbitLine(points, galileanMoons[id].color, { opacity: 0.55, fadeNear: 0.2 })
  }), [])
  useEffect(() => () => {
    for (const line of lines) {
      line.geometry.dispose()
      line.material.dispose()
    }
  }, [lines])
  return lines.map((line, index) => <primitive key={jupiterMoonIds[index]} object={line} />)
}
