import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useThree } from '@react-three/fiber'
import { Quaternion } from 'three'
import { MoonModel } from './JupiterMoonModel'
import SceneMarker from '../SceneMarker'
import type { ReportSceneLoading } from '../SceneAssetPending'
import { orbitLine } from '../orbitLine'
import { charonRotation, plutoBarycenter, plutoFrameDistance, plutoMoonExtent, plutoMoonIds, plutoMoonPath, plutoMoonProfiles, plutoMoonRadius } from './plutoSystem'
import type { PlutoMoonId } from './plutoSystem'
import type { SolarSystemState } from './solarSystem'

export type PlutoMoonMarkers = Record<PlutoMoonId, RefObject<HTMLDivElement | null>>
const smallMoonOrientation = new Quaternion()

export default function PlutoObjects({ system, markers, activeSystem, hideMoonOrbits, reportSceneLoading }: {
  system: SolarSystemState; markers: PlutoMoonMarkers | null
  activeSystem: boolean; hideMoonOrbits: boolean; reportSceneLoading: ReportSceneLoading
}) {
  const viewportAspect = useThree(({ size }) => size.width / Math.max(1, size.height))
  const center = system.planets.pluto.position
  const barycenter = plutoBarycenter(system)
  const lines = useMemo(() => plutoMoonIds.map(id =>
    orbitLine(plutoMoonPath(id), plutoMoonProfiles[id].color, { opacity: 0.55, fadeNear: 0.12 })), [])
  useEffect(() => () => {
    for (const line of lines) {
      line.geometry.dispose()
      line.material.dispose()
    }
  }, [lines])
  return <>{plutoMoonIds.map((id, index) => {
    const charon = id === 'charon'
    const visible = charon || activeSystem
    const position = system.plutoMoons[id]
    const radius = plutoMoonRadius(id)
    return <group key={id}>
      {visible && <MoonModel id={id} file={'pluto/' + id + '.glb'} radius={radius}
        modelRadius={plutoMoonExtent(id)}
        color={plutoMoonProfiles[id].color} position={position} sun={system.sun}
        rotation={charon ? charonRotation(system) : smallMoonOrientation}
        active={activeSystem}
        reportSceneLoading={reportSceneLoading} />}
      {visible && markers && <SceneMarker id={id} anchor={markers[id]} position={position} maxObjectDistance={Math.max(100, plutoFrameDistance(viewportAspect, 39) * 1.5)} fadeWorldSize={radius * 2} />}
      {activeSystem && !hideMoonOrbits && <group position={charon ? center : barycenter}>
        <primitive object={lines[index]} />
      </group>}
    </group>
  })}</>
}

