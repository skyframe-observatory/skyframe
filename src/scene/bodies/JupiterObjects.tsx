import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, LineBasicMaterial, MathUtils, Matrix4, PointsMaterial, Quaternion, Vector3 } from 'three'
import type { Line } from 'three'
import type { ReportSceneLoading } from '../SceneAssetPending'
import JupiterMoonModel from './JupiterMoonModel'
import { orbitLine } from '../orbitLine'
import SceneMarker from '../SceneMarker'
import { skyDirection } from '../skyGeometry'
import { galileanMoons, jupiterMoonIds, jupiterMoonOffset, jupiterMoonRadius, jupiterMoonRecord, jupiterMoonSceneOffset, jupiterOtherMoonColor, otherJupiterMoons } from './jupiterSystem'
import type { JupiterMoonId, JupiterMoonRecord } from './jupiterSystem'
import type { SolarSystemState } from './solarSystem'

export type JupiterMoonMarkers = Record<JupiterMoonId, RefObject<HTMLDivElement | null>>

export function jupiterMoonRotation(id: JupiterMoonId, system: SolarSystemState) {
  const pole = jupiterMoonRecord(id).pole!
  const x = system.planets.jupiter.position.clone().sub(system.jupiterMoons[id]).normalize()
  const north = skyDirection(pole[0], pole[1])
  const z = x.clone().cross(north).normalize()
  const y = z.clone().cross(x)
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
}

export default function JupiterObjects({ system, markers, showAllMoons, hideMoonOrbits, date, jupiterActive, reportSceneLoading }: {
  system: SolarSystemState
  markers: JupiterMoonMarkers | null
  showAllMoons: boolean
  hideMoonOrbits: boolean
  date: Date
  jupiterActive: boolean
  reportSceneLoading: ReportSceneLoading
}) {
  const jupiter = system.planets.jupiter.position
  return (
    <>
      {jupiterMoonIds.map(id => {
        const position = system.jupiterMoons[id]
        const radius = jupiterMoonRadius(id)
        const rotation = jupiterMoonRotation(id, system)
        return (
          <group key={id}>
            <JupiterMoonModel id={id} position={position} sun={system.sun} active={jupiterActive}
              reportSceneLoading={reportSceneLoading} rotation={rotation} />
            {markers && <SceneMarker id={id} anchor={markers[id]} position={position} maxObjectDistance={4000}
              fadeWorldSize={radius * 2} avoid={[jupiter]} />}
          </group>
        )
      })}
      {(jupiterActive || showAllMoons) && !hideMoonOrbits && <group position={jupiter}><MoonPaths /></group>}
      {showAllMoons && <group position={jupiter}><OtherMoons date={date} moons={otherJupiterMoons} offset={jupiterMoonSceneOffset}
        colorFor={jupiterOtherMoonColor} showPaths={!hideMoonOrbits} /></group>}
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

export function OtherMoons({ date, moons, offset, colorFor, fadeRange, showPaths = true }: {
  date: Date
  moons: JupiterMoonRecord[]
  offset: (moon: JupiterMoonRecord, date: Date) => Vector3
  colorFor: (moon: JupiterMoonRecord) => string
  fadeRange?: [number, number]
  showPaths?: boolean
}) {
  const lines = useMemo(() => moons.map(moon => {
    const span = moon.periodDays * 86_400_000
    const points = Array.from({ length: 181 }, (_, index) => offset(moon, new Date(Date.UTC(2000, 0, 1, 12) + span * index / 180)))
    const line = orbitLine(points, colorFor(moon), { opacity: moon.group === 'inner' ? 0.32 : 0, fadeNear: 0.2 })
    return line
  }), [moons, offset, colorFor])
  const outerLines = useMemo(() => lines.filter((_, index) => moons[index].group !== 'inner'), [lines, moons])
  const points = useMemo(() => {
    const geometry = new BufferGeometry()
    const positions = new Float32Array(moons.length * 3)
    const colors = new Float32Array(moons.length * 3)
    moons.forEach((moon, index) => {
      const color = new Color(colorFor(moon))
      colors.set([color.r, color.g, color.b], index * 3)
    })
    geometry.setAttribute('position', new BufferAttribute(positions, 3))
    geometry.setAttribute('color', new BufferAttribute(colors, 3))
    return geometry
  }, [moons, colorFor])
  const material = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 64
    const context = canvas.getContext('2d')!
    const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32)
    glow.addColorStop(0, 'rgba(255,255,255,1)')
    glow.addColorStop(0.16, 'rgba(255,255,255,1)')
    glow.addColorStop(0.34, 'rgba(255,255,255,0.42)')
    glow.addColorStop(1, 'rgba(255,255,255,0)')
    context.fillStyle = glow
    context.fillRect(0, 0, 64, 64)
    return new PointsMaterial({
      map: new CanvasTexture(canvas), size: 16, sizeAttenuation: false, vertexColors: true,
      transparent: true, depthWrite: false, toneMapped: false,
    })
  }, [])
  useLayoutEffect(() => {
    const position = points.getAttribute('position')
    moons.forEach((moon, index) => {
      const point = offset(moon, date)
      position.setXYZ(index, point.x, point.y, point.z)
    })
    position.needsUpdate = true
    points.computeBoundingSphere()
  }, [date, points, moons, offset])
  useEffect(() => () => {
    for (const line of lines) {
      line.geometry.dispose()
      line.material.dispose()
    }
    points.dispose()
    material.map?.dispose()
    material.dispose()
  }, [lines, points, material])
  const holder = useRef<Group>(null)
  return (
    <group ref={holder}>
      {showPaths && <OuterSwarmFade lines={outerLines} range={fadeRange} />}
      {showPaths && lines.map((line, index) => <primitive key={moons[index].id} object={line} />)}
      <points geometry={points} material={material} renderOrder={2} />
      <MoonHover holder={holder} lines={showPaths ? lines : []} places={points} moons={moons} colorFor={colorFor} />
    </group>
  )
}

function MoonHover({ holder, lines, places, moons, colorFor }: {
  holder: RefObject<Group | null>
  lines: Line[]
  places: BufferGeometry
  moons: JupiterMoonRecord[]
  colorFor: (moon: JupiterMoonRecord) => string
}) {
  const { camera, gl } = useThree()
  const scratch = useMemo(() => new Vector3(), [])
  useEffect(() => {
    const canvas = gl.domElement
    const parent = canvas.parentElement
    if (!parent) return
    const label = document.createElement('div')
    label.className = 'moon-hover-name'
    label.hidden = true
    parent.appendChild(label)
    const hide = () => { label.hidden = true }
    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const px = event.clientX - rect.left
      const py = event.clientY - rect.top
      const frame = holder.current
      if (!frame) { hide(); return }
      frame.updateWorldMatrix(true, false)
      camera.updateMatrixWorld()
      const matrix = frame.matrixWorld
      let best = 18 * 18
      let name = ''
      let color = ''
      let hitX = 0
      let hitY = 0
      const dots = places.getAttribute('position')
      for (let index = 0; index < moons.length; index++) {
        scratch.set(dots.getX(index), dots.getY(index), dots.getZ(index)).applyMatrix4(matrix).project(camera)
        if (scratch.z < -1 || scratch.z > 1) continue
        const x = (scratch.x * 0.5 + 0.5) * rect.width
        const y = (-scratch.y * 0.5 + 0.5) * rect.height
        const dist = (x - px) ** 2 + (y - py) ** 2
        if (dist < best) {
          best = dist
          name = moons[index].name
          color = colorFor(moons[index])
          hitX = x
          hitY = y
        }
      }
      if (!name) {
        best = 14 * 14
        for (let index = 0; index < lines.length; index++) {
          if ((lines[index].material as LineBasicMaterial).opacity < 0.04) continue
          const path = lines[index].geometry.getAttribute('position')
          let previousOk = false
          let previousX = 0
          let previousY = 0
          for (let point = 0; point < path.count; point++) {
            scratch.set(path.getX(point), path.getY(point), path.getZ(point)).applyMatrix4(matrix).project(camera)
            const visible = scratch.z >= -1 && scratch.z <= 1
            const x = (scratch.x * 0.5 + 0.5) * rect.width
            const y = (-scratch.y * 0.5 + 0.5) * rect.height
            if (visible && previousOk) {
              const abx = x - previousX
              const aby = y - previousY
              const denom = abx * abx + aby * aby || 1
              const t = Math.min(1, Math.max(0, ((px - previousX) * abx + (py - previousY) * aby) / denom))
              const cx = previousX + abx * t
              const cy = previousY + aby * t
              const dist = (cx - px) ** 2 + (cy - py) ** 2
              if (dist < best) {
                best = dist
                name = moons[index].name
                color = colorFor(moons[index])
                hitX = cx
                hitY = cy
              }
            }
            previousOk = visible
            previousX = x
            previousY = y
          }
        }
      }
      if (!name) { hide(); return }
      label.hidden = false
      label.textContent = name
      label.style.color = color
      label.style.left = hitX + 'px'
      label.style.top = hitY + 'px'
    }
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', hide)
    return () => {
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', hide)
      label.remove()
    }
  }, [camera, gl, holder, lines, places, scratch, moons, colorFor])
  return null
}

function OuterSwarmFade({ lines, range = [1200, 2600] }: { lines: Line[]; range?: [number, number] }) {
  const group = useRef<Group>(null)
  const center = useMemo(() => new Vector3(), [])
  useFrame(({ camera }) => {
    const node = group.current
    if (!node) return
    node.updateWorldMatrix(true, false)
    const distance = camera.position.distanceTo(node.getWorldPosition(center))
    const opacity = MathUtils.smoothstep(distance, range[0], range[1]) * 0.22
    for (const line of lines) (line.material as LineBasicMaterial).opacity = opacity
  })
  return <group ref={group} />
}
