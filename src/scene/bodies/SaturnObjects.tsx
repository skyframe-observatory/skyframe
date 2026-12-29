import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import EnceladusPlumes from './EnceladusPlumes'
import { LandingSiteProjection } from '../../missions/LandingSites'
import type { SiteMarkerRefs } from '../../missions/LandingSites'
import { MoonModel } from './JupiterMoonModel'
import { OtherMoons } from './JupiterObjects'
import { orbitLine } from '../orbitLine'
import SceneMarker from '../SceneMarker'
import type { ReportSceneLoading } from '../SceneAssetPending'
import { huygensSiteOffset, otherSaturnMoons, saturnMoonRotation, saturnMoonIds, saturnMoonOffset, saturnMoonProfiles, saturnMoonRadius, saturnMoonRecord, saturnMoonSceneOffset, saturnOtherMoonColor } from './saturnSystem'
import { saturnShepherdIdSet } from './ringMoons'
import type { SaturnMoonId } from './saturnSystem'
import type { SolarSystemState } from './solarSystem'

export type SaturnMoonMarkers = Record<SaturnMoonId, RefObject<HTMLDivElement | null>>

export default function SaturnObjects({ system, markers, saturnActive, showAllMoons, showShepherds, hideMoonOrbits, date, selected, landingAnchors, reportSceneLoading }: {
  system: SolarSystemState
  markers: SaturnMoonMarkers | null
  saturnActive: boolean
  showAllMoons: boolean
  showShepherds: boolean
  hideMoonOrbits: boolean
  date: Date
  selected: SaturnMoonId | null
  landingAnchors: SiteMarkerRefs
  reportSceneLoading: ReportSceneLoading
}) {
  const center = system.planets.saturn.position
  const swarm = useMemo(() => showShepherds ? otherSaturnMoons.filter(moon => !saturnShepherdIdSet.has(moon.id)) : otherSaturnMoons, [showShepherds])
  return (
    <>
      {saturnMoonIds.map(id => {
        const position = system.saturnMoons[id]
        const radius = saturnMoonRadius(id)
        const { color } = saturnMoonProfiles[id]
        const rotation = saturnMoonRotation(id, system)
        return (
          <group key={id}>
            <MoonModel id={id} file={'saturn/' + id + '.glb'} radius={radius} color={color} position={position}
              sun={system.sun} active={selected === id} reportSceneLoading={reportSceneLoading} rotation={rotation} />
            {selected === "enceladus" && id === selected && <group position={position} quaternion={rotation}>
              <EnceladusPlumes radius={radius} />
            </group>}
            {selected === "titan" && id === selected && <LandingSiteProjection anchors={landingAnchors} center={position}
              radius={radius} sites={[huygensSiteOffset(system)]} scaleRings />}
            {markers && <SceneMarker id={id} anchor={markers[id]} position={position} maxObjectDistance={5300}
              fadeWorldSize={radius * 2} avoid={[center]} />}
          </group>
        )
      })}
      {(saturnActive || showAllMoons) && !hideMoonOrbits && <group position={center}><SaturnMoonPaths /></group>}
      {showAllMoons && <group position={center}>
        <OtherMoons date={date} moons={swarm} offset={saturnMoonSceneOffset} colorFor={saturnOtherMoonColor}
          showPaths={!hideMoonOrbits} />
      </group>}
    </>
  )
}

function SaturnMoonPaths() {
  const lines = useMemo(() => saturnMoonIds.map(id => {
    const { epochMs, periodDays } = saturnMoonRecord(id)
    const points = Array.from({ length: 361 }, (_, index) =>
      saturnMoonOffset(id, new Date(epochMs + periodDays * 86_400_000 * index / 360)))
    return orbitLine(points, saturnMoonProfiles[id].color, { opacity: 0.55, fadeNear: 0.2 })
  }), [])
  useEffect(() => () => {
    for (const line of lines) {
      line.geometry.dispose()
      line.material.dispose()
    }
  }, [lines])
  return lines.map((line, index) => <primitive key={saturnMoonIds[index]} object={line} />)
}
