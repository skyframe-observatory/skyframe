import { useEffect, useMemo } from 'react'
import {
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { bodyScenePose, spinNorth, spinSense } from './bodies/bodyPose'
import { magneticField } from './bodies/magneticFields'
import type { SolarSystemState } from './bodies/solarSystem'

const POLE_COLOR = '#f3e2b8'
const FIELD_COLOR = '#7ec8ff'
const SPIN_COLOR = '#f0c36a'
const SHELLS = [1.35, 1.85, 2.45, 3.15]
const MERIDIANS = 8
const STEPS = 56

function perpendicular(axis: Vector3) {
  const helper = Math.abs(axis.y) < 0.85 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0)
  return helper.cross(axis).normalize()
}

function tiltedAxis(north: Vector3, tiltDeg: number) {
  if (Math.abs(tiltDeg) < 0.05) return north.clone()
  return north.clone().applyAxisAngle(perpendicular(north), MathUtils.degToRad(tiltDeg)).normalize()
}

function material(color: string) {
  return new MeshBasicMaterial({ color, toneMapped: false })
}

function tube(points: Vector3[], radius: number, color: string) {
  const curve = new CatmullRomCurve3(points)
  const mesh = new Mesh(new TubeGeometry(curve, Math.max(24, points.length), radius, 7, false), material(color))
  mesh.renderOrder = 3
  return mesh
}

function dipoleLoops(center: Vector3, axis: Vector3, radius: number) {
  const loops: Mesh[] = []
  const side = perpendicular(axis)
  const tubeRadius = Math.max(radius * 0.01, 0.00028)
  for (let meridian = 0; meridian < MERIDIANS; meridian++) {
    const around = side.clone().applyAxisAngle(axis, meridian / MERIDIANS * Math.PI * 2)
    for (const shell of SHELLS) {
      const start = Math.asin(Math.min(1, Math.sqrt(1 / shell)))
      const points: Vector3[] = []
      for (let step = 0; step <= STEPS; step++) {
        const theta = start + (Math.PI - 2 * start) * (step / STEPS)
        const distance = shell * radius * Math.sin(theta) ** 2
        const direction = axis.clone().multiplyScalar(Math.cos(theta)).addScaledVector(around, Math.sin(theta))
        points.push(center.clone().addScaledVector(direction, distance))
      }
      loops.push(tube(points, tubeRadius * (shell < 2 ? 1.15 : 0.9), FIELD_COLOR))
    }
  }
  return loops
}

function spinArrow(center: Vector3, north: Vector3, radius: number, sense: number) {
  const group = new Group()
  const side = perpendicular(north)
  const other = north.clone().cross(side).normalize()
  const ringRadius = Math.max(radius * 0.52, 0.006)
  const tubeRadius = Math.max(radius * 0.038, 0.00055)
  const points: Vector3[] = []
  const sweep = sense * Math.PI * 1.55
  for (let step = 0; step <= 36; step++) {
    const angle = sweep * (step / 36)
    const radial = side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(other, Math.sin(angle))
    points.push(center.clone().addScaledVector(radial, ringRadius))
  }
  group.add(tube(points, tubeRadius, SPIN_COLOR))
  const tip = points[points.length - 1]
  const tangent = tip.clone().sub(points[points.length - 2]).normalize()
  const head = new Mesh(
    new ConeGeometry(tubeRadius * 2.4, tubeRadius * 6.2, 10),
    material(SPIN_COLOR),
  )
  head.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), tangent)
  head.position.copy(tip).addScaledVector(tangent, tubeRadius * 2.4)
  head.renderOrder = 3
  group.add(head)
  return group
}

function buildOverlay(id: string, system: SolarSystemState, date: Date) {
  const pose = bodyScenePose(id, system)
  if (!pose) return null
  const group = new Group()
  const north = spinNorth(pose.rotation)
  const northLength = pose.radius * 2.15
  const southLength = pose.radius * 1.7
  const axisLength = northLength + southLength
  const axisRadius = Math.max(pose.radius * 0.012, 0.00035)
  const axis = new Mesh(
    new CylinderGeometry(axisRadius, axisRadius, axisLength, 10),
    material(POLE_COLOR),
  )
  axis.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), north)
  axis.position.copy(pose.position).addScaledVector(north, (northLength - southLength) / 2)
  axis.renderOrder = 3
  group.add(axis)
  const marker = new Mesh(
    new SphereGeometry(Math.max(pose.radius * 0.055, 0.001), 12, 8),
    material(POLE_COLOR),
  )
  const northTip = pose.position.clone().addScaledVector(north, northLength)
  marker.position.copy(northTip)
  marker.renderOrder = 3
  group.add(marker)

  const sense = spinSense(id, system, date)
  if (sense !== 0) {
    const arrowCenter = pose.position.clone().addScaledVector(north, pose.radius * 1.18)
    group.add(spinArrow(arrowCenter, north, pose.radius, sense))
  }

  const field = magneticField(id)
  if (field.kind !== 'none') {
    const parentNorth = field.parent
      ? spinNorth(system.planets[field.parent].rotation)
      : north
    const magneticAxis = tiltedAxis(field.kind === 'induced' ? parentNorth : north, field.tiltDeg)
    const center = pose.position.clone().addScaledVector(north, field.offset * pose.radius)
    for (const loop of dipoleLoops(center, magneticAxis, pose.radius)) group.add(loop)
  }
  return group
}

function disposeGroup(group: Group) {
  group.traverse(object => {
    if (object instanceof Mesh) {
      object.geometry.dispose()
      const meshMaterial = object.material
      if (Array.isArray(meshMaterial)) meshMaterial.forEach(entry => entry.dispose())
      else meshMaterial.dispose()
    }
  })
}

export default function PoleFieldOverlay({ body, system, date }: {
  body: string
  system: SolarSystemState
  date: Date
}) {
  const group = useMemo(() => buildOverlay(body, system, date), [body, date.getTime(), system])
  useEffect(() => () => { if (group) disposeGroup(group) }, [group])
  if (!group) return null
  return <primitive object={group} />
}
