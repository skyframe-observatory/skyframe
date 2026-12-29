import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { MoonModel } from './JupiterMoonModel'
import { OtherMoons } from './JupiterObjects'
import SceneMarker from '../SceneMarker'
import type { ReportSceneLoading } from '../SceneAssetPending'
import { orbitLine } from '../orbitLine'
import { otherUranusMoons, uranusMoonIds, uranusMoonOffset, uranusMoonProfiles, uranusMoonRadius, uranusMoonRecord, uranusMoonRotation, uranusMoonSceneOffset, uranusOtherMoonColor } from './uranusSystem'
import { uranusRingMoonIdSet } from './ringMoons'
import type { UranusMoonId } from './uranusSystem'
import type { SolarSystemState } from './solarSystem'

export type UranusMoonMarkers = Record<UranusMoonId, RefObject<HTMLDivElement | null>>

export default function UranusObjects({ system, markers, uranusActive, showAllMoons, showRingMoons, hideMoonOrbits, date, selected, reportSceneLoading }: {
  system: SolarSystemState
  markers: UranusMoonMarkers | null
  uranusActive: boolean
  showAllMoons: boolean
  showRingMoons: boolean
  hideMoonOrbits: boolean
  date: Date
  selected: UranusMoonId | null
  reportSceneLoading: ReportSceneLoading
}) {
  const center = system.planets.uranus.position
  const swarm = useMemo(() => showRingMoons ? otherUranusMoons.filter(moon => !uranusRingMoonIdSet.has(moon.id)) : otherUranusMoons, [showRingMoons])
  return (
    <>
      {uranusMoonIds.map(id => {
        const position = system.uranusMoons[id]
        const radius = uranusMoonRadius(id)
        return (
          <group key={id}>
            <MoonModel id={id} file={id === 'puck' ? undefined : 'uranus/' + id + '.glb'} radius={radius} color={uranusMoonProfiles[id].color}
              position={position} sun={system.sun} rotation={uranusMoonRotation(id, system)}
              active={selected === id} reportSceneLoading={reportSceneLoading} partialMap />
            {markers && <SceneMarker id={id} anchor={markers[id]} position={position} maxObjectDistance={2100}
              fadeWorldSize={radius * 2} avoid={[center]} />}
          </group>
        )
      })}
      {(uranusActive || showAllMoons) && !hideMoonOrbits && <group position={center}><UranusMoonPaths /></group>}
      {showAllMoons && <group position={center}>
        <OtherMoons date={date} moons={swarm} offset={uranusMoonSceneOffset} colorFor={uranusOtherMoonColor}
          fadeRange={uranusSwarmFade} showPaths={!hideMoonOrbits} />
      </group>}
    </>
  )
}

const uranusSwarmFade: [number, number] = [350, 950]

function UranusMoonPaths() {
  const lines = useMemo(() => uranusMoonIds.map(id => {
    const { epochMs, periodDays } = uranusMoonRecord(id)
    const points = Array.from({ length: 361 }, (_, index) =>
      uranusMoonOffset(id, new Date(epochMs + periodDays * 86_400_000 * index / 360)))
    return orbitLine(points, uranusMoonProfiles[id].color, { opacity: 0.55, fadeNear: 0.2 })
  }), [])
  useEffect(() => () => {
    for (const line of lines) {
      line.geometry.dispose()
      line.material.dispose()
    }
  }, [lines])
  return lines.map((line, index) => <primitive key={uranusMoonIds[index]} object={line} />)
}
