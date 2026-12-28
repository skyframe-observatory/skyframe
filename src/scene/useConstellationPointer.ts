import { useThree } from '@react-three/fiber'
import { useEffect, useEffectEvent } from 'react'
import { Quaternion, Raycaster, Sphere, Vector2, Vector3 } from 'three'
import { planetIds, planetRadius } from './bodies/planets'
import { moonRadius, sunRadius } from './bodies/solarSystem'
import type { SolarSystemState } from './bodies/solarSystem'

export type ConstellationPath = { figure: number; vertices: Vector3[] }

const earthCenter = new Vector3()
const hitRadius = 8
const clickDrift = 5
const priorityPicks = new WeakMap<HTMLCanvasElement, Map<string, (event: PointerEvent) => number>>()
const pickOrder = ['sky-event-hover', 'exoplanet-hover', 'constellation-hover']

export function useConstellationPointer(
  paths: ConstellationPath[],
  bodies: SolarSystemState,
  onHover: (figure: number) => void,
  onSelect?: (figure: number) => void,
  hoverClass = 'constellation-hover',
) {
  const { camera, gl } = useThree()
  const select = useEffectEvent((figure: number) => onSelect?.(figure))
  const covered = useEffectEvent((raycaster: Raycaster) => {
    const sphere = new Sphere(earthCenter, 1)
    if (raycaster.ray.intersectsSphere(sphere)) return true
    if (raycaster.ray.intersectsSphere(sphere.set(bodies.moon, moonRadius))) return true
    if (raycaster.ray.intersectsSphere(sphere.set(bodies.sun, sunRadius))) return true
    return planetIds.some(id => raycaster.ray.intersectsSphere(sphere.set(bodies.planets[id].position, planetRadius(id))))
  })
  const enabled = Boolean(onSelect)

  useEffect(() => {
    if (!enabled || !window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) return
    const canvas = gl.domElement
    const inverse = new Quaternion()
    const previous = new Vector3()
    const current = new Vector3()
    const raycaster = new Raycaster()
    const pointerNdc = new Vector2()
    let pointerDown: { x: number; y: number; figure: number } | null = null

    const pick = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (!rect.width || !rect.height || x < 0 || y < 0 || x > rect.width || y > rect.height) return -1
      inverse.copy(camera.quaternion).invert()
      let nearest = hitRadius ** 2
      let figure = -1
      for (const path of paths) {
        let previousVisible = false
        for (const vertex of path.vertices) {
          current.copy(vertex).applyQuaternion(inverse)
          const visible = current.z < -0.001
          if (visible) {
            current.applyMatrix4(camera.projectionMatrix)
            current.x = (current.x + 1) * rect.width / 2
            current.y = (1 - current.y) * rect.height / 2
          }
          if (visible && previousVisible) {
            const dx = current.x - previous.x
            const dy = current.y - previous.y
            const length = dx * dx + dy * dy
            const t = length ? Math.min(1, Math.max(0, ((x - previous.x) * dx + (y - previous.y) * dy) / length)) : 0
            const distance = (x - previous.x - t * dx) ** 2 + (y - previous.y - t * dy) ** 2
            if (distance < nearest) {
              nearest = distance
              figure = path.figure
            }
          }
          previous.copy(current)
          previousVisible = visible
        }
      }
      if (figure < 0) return -1
      pointerNdc.set(2 * x / rect.width - 1, 1 - 2 * y / rect.height)
      raycaster.setFromCamera(pointerNdc, camera)
      return covered(raycaster) ? -1 : figure
    }

    const showHover = (figure: number) => {
      onHover(figure)
      canvas.classList.toggle(hoverClass, figure >= 0)
    }
    const clear = () => showHover(-1)
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      if (event.buttons) {
        if (pointerDown && Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > clickDrift) pointerDown = null
        clear()
        return
      }
      showHover(pick(event))
    }
    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      const figure = pick(event)
      pointerDown = figure < 0 ? null : { x: event.clientX, y: event.clientY, figure }
    }
    const up = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      const down = pointerDown
      pointerDown = null
      if (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > clickDrift) return
      // Markers drawn on top take the click.
      const picks = priorityPicks.get(canvas)
      const above = pickOrder.slice(0, Math.max(0, pickOrder.indexOf(hoverClass)))
      if (picks && above.some(name => (picks.get(name)?.(event) ?? -1) >= 0)) return
      if (pick(event) === down.figure) select(down.figure)
    }
    const cancel = () => {
      pointerDown = null
      clear()
    }
    const picks = priorityPicks.get(canvas) ?? new Map<string, (event: PointerEvent) => number>()
    picks.set(hoverClass, pick)
    priorityPicks.set(canvas, picks)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointerleave', cancel)
    canvas.addEventListener('pointercancel', cancel)
    return () => {
      if (picks.get(hoverClass) === pick) picks.delete(hoverClass)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointerleave', cancel)
      canvas.removeEventListener('pointercancel', cancel)
      clear()
    }
  }, [camera, enabled, gl, hoverClass, onHover, paths])
}
