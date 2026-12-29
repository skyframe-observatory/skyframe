import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { MoonModel } from './JupiterMoonModel'
import { OtherMoons } from './JupiterObjects'
import SceneMarker from '../SceneMarker'
import type { ReportSceneLoading } from '../SceneAssetPending'
import { orbitLine } from '../orbitLine'
import { EARTH_RADIUS_KM } from '../skyGeometry'
import { otherNeptuneMoons, neptuneMoonIds, neptuneMoonOffset, neptuneMoonProfiles, neptuneMoonRadius, neptuneMoonRecord, neptuneMoonRotation, neptuneMoonShapeRadii, neptuneMoonSceneOffset, neptuneOtherMoonColor } from './neptuneSystem'
import { neptuneRingMoonIdSet } from './ringMoons'
import type { NeptuneMoonId } from './neptuneSystem'
import type { SolarSystemState } from './solarSystem'

export type NeptuneMoonMarkers = Record<NeptuneMoonId, RefObject<HTMLDivElement | null>>

export default function NeptuneObjects({ system, markers, neptuneActive, showAllMoons, showRingMoons, hideMoonOrbits, date, selected, reportSceneLoading }: {
  system: SolarSystemState
  markers: NeptuneMoonMarkers | null
  neptuneActive: boolean
  showAllMoons: boolean
  showRingMoons: boolean
  hideMoonOrbits: boolean
  date: Date
  selected: NeptuneMoonId | null
  reportSceneLoading: ReportSceneLoading
}) {
  const center = system.planets.neptune.position
  const swarm = useMemo(() => showRingMoons ? otherNeptuneMoons.filter(moon => !neptuneRingMoonIdSet.has(moon.id)) : otherNeptuneMoons, [showRingMoons])
  return (
    <>
      {neptuneMoonIds.map(id => {
        const position = system.neptuneMoons[id]
        const radius = neptuneMoonRadius(id)
        return (
          <group key={id}>
            <MoonModel id={id} file={'neptune/' + id + '.glb'} radius={radius}
              modelRadius={id === 'larissa' || id === 'proteus' ? neptuneMoonShapeRadii[id][0] / EARTH_RADIUS_KM : radius} color={neptuneMoonProfiles[id].color}
              position={position} sun={system.sun} rotation={neptuneMoonRotation(id, system)}
              active={selected === id} reportSceneLoading={reportSceneLoading} partialMap={id === "triton"} />
            {markers && <SceneMarker id={id} anchor={markers[id]} position={position} maxObjectDistance={7800}
              fadeWorldSize={radius * 2} avoid={[center]} />}
          </group>
        )
      })}
      {(neptuneActive || showAllMoons) && !hideMoonOrbits && <group position={center}><NeptuneMoonPaths /></group>}
      {showAllMoons && <group position={center}>
        <OtherMoons date={date} moons={swarm} offset={neptuneMoonSceneOffset} colorFor={neptuneOtherMoonColor}
          fadeRange={neptuneSwarmFade} showPaths={!hideMoonOrbits} />
      </group>}
    </>
  )
}

const neptuneSwarmFade: [number, number] = [575, 1900]

function NeptuneMoonPaths() {
  const lines = useMemo(() => neptuneMoonIds.map(id => {
    const { epochMs, periodDays } = neptuneMoonRecord(id)
    const points = Array.from({ length: 361 }, (_, index) =>
      neptuneMoonOffset(id, new Date(epochMs + periodDays * 86_400_000 * index / 360)))
    return orbitLine(points, neptuneMoonProfiles[id].color, { opacity: 0.55, fadeNear: 0.2 })
  }), [])
  useEffect(() => () => {
    for (const line of lines) {
      line.geometry.dispose()
      line.material.dispose()
    }
  }, [lines])
  return lines.map((line, index) => <primitive key={neptuneMoonIds[index]} object={line} />)
}
