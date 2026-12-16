import { Vector3 } from 'three'
import { EARTH_RADIUS_KM } from './skyGeometry'
import { planets, planetRadius } from './bodies/planets'
import type { PlanetId } from './bodies/planets'
import { moonRadius, sunRadius } from './bodies/solarSystem'
import { marsMoons, marsMoonRadius } from './bodies/marsSystem'
import type { MarsMoonId } from './bodies/marsSystem'
import { galileanMoons, jupiterMoonRadius } from './bodies/jupiterSystem'
import type { JupiterMoonId } from './bodies/jupiterSystem'
import { saturnMoonProfiles, saturnMoonRadius } from './bodies/saturnSystem'
import type { SaturnMoonId } from './bodies/saturnSystem'
import { uranusMoonProfiles, uranusMoonRadius } from './bodies/uranusSystem'
import type { UranusMoonId } from './bodies/uranusSystem'
import { neptuneMoonProfiles, neptuneMoonRadius } from './bodies/neptuneSystem'
import type { NeptuneMoonId } from './bodies/neptuneSystem'
import { plutoMoonProfiles, plutoMoonRadius } from './bodies/plutoSystem'
import type { PlutoMoonId } from './bodies/plutoSystem'

/** True-scale size lineup. Radii are scene units (Earth radii). */
export type SizeCompareKind = 'star' | 'planet' | 'moon'

export type SizeCompareBody = {
  id: string
  label: string
  kind: SizeCompareKind
  /** Equatorial radius in Earth radii. */
  radius: number
  color: string
  /** Optional parent note shown under the label. */
  group?: string
  /** Textured sphere map under public/planets/ (without extension handling). */
  planetMap?: string
  /** Special planet/earth/moon/sun sphere path. */
  sphere?: 'earth' | 'moon' | 'sun' | PlanetId
  /** GLB moon model under public/. */
  model?: string
  /** Saturn ring outer radius multiplier when rings are drawn. */
  ringOuter?: number
}

const planet = (id: PlanetId, extras?: Partial<SizeCompareBody>): SizeCompareBody => ({
  id,
  label: planets[id].name,
  kind: 'planet',
  radius: planetRadius(id),
  color: planets[id].color,
  sphere: id,
  planetMap: planets[id].map,
  ...extras,
})

const sun: SizeCompareBody = {
  id: 'sun', label: 'Sun', kind: 'star', radius: sunRadius, color: '#ffb14a', sphere: 'sun',
}

const earth: SizeCompareBody = {
  id: 'earth', label: 'Earth', kind: 'planet', radius: 1, color: '#6ec8ff', sphere: 'earth',
}

const luna: SizeCompareBody = {
  id: 'moon', label: 'Moon', kind: 'moon', radius: moonRadius, color: '#c9c4bb', group: 'Earth', sphere: 'moon',
}

const marsMoon = (id: MarsMoonId): SizeCompareBody => ({
  id, label: marsMoons[id].name, kind: 'moon', radius: marsMoonRadius(id), color: marsMoons[id].color,
  group: 'Mars', model: 'mars/' + id + '.glb',
})

const jupiterMoon = (id: JupiterMoonId): SizeCompareBody => ({
  id, label: id[0].toUpperCase() + id.slice(1), kind: 'moon', radius: jupiterMoonRadius(id),
  color: galileanMoons[id].color, group: 'Jupiter', model: 'jupiter/' + id + '.glb',
})

const saturnMoon = (id: SaturnMoonId): SizeCompareBody => ({
  id, label: id[0].toUpperCase() + id.slice(1), kind: 'moon', radius: saturnMoonRadius(id),
  color: saturnMoonProfiles[id].color, group: 'Saturn', model: 'saturn/' + id + '.glb',
})

const uranusMoon = (id: UranusMoonId): SizeCompareBody => ({
  id, label: id[0].toUpperCase() + id.slice(1), kind: 'moon', radius: uranusMoonRadius(id),
  color: uranusMoonProfiles[id].color, group: 'Uranus',
  model: id === 'puck' ? undefined : 'uranus/' + id + '.glb',
})

const neptuneMoon = (id: NeptuneMoonId, file?: string): SizeCompareBody => ({
  id, label: id[0].toUpperCase() + id.slice(1), kind: 'moon', radius: neptuneMoonRadius(id),
  color: neptuneMoonProfiles[id].color, group: 'Neptune', model: file,
})

const plutoMoon = (id: PlutoMoonId, file?: string): SizeCompareBody => ({
  id, label: id[0].toUpperCase() + id.slice(1), kind: 'moon', radius: plutoMoonRadius(id),
  color: plutoMoonProfiles[id].color, group: 'Pluto', model: file,
})

/** Sun, planets, and main moons at published radii — Sun first, then largest to smallest. */
export const sizeCompareBodies: SizeCompareBody[] = [
  sun,
  planet('jupiter'),
  { ...planet('saturn'), ringOuter: 2.33 },
  planet('uranus'),
  planet('neptune'),
  earth,
  planet('venus'),
  planet('mars'),
  jupiterMoon('ganymede'),
  saturnMoon('titan'),
  planet('mercury'),
  jupiterMoon('callisto'),
  jupiterMoon('io'),
  luna,
  jupiterMoon('europa'),
  neptuneMoon('triton', 'neptune/triton.glb'),
  planet('pluto'),
  uranusMoon('titania'),
  saturnMoon('rhea'),
  uranusMoon('oberon'),
  saturnMoon('iapetus'),
  uranusMoon('umbriel'),
  uranusMoon('ariel'),
  saturnMoon('dione'),
  saturnMoon('tethys'),
  plutoMoon('charon', 'pluto/charon.glb'),
  saturnMoon('enceladus'),
  uranusMoon('miranda'),
  saturnMoon('mimas'),
  saturnMoon('hyperion'),
  neptuneMoon('proteus', 'neptune/proteus.glb'),
  saturnMoon('phoebe'),
  uranusMoon('puck'),
  neptuneMoon('larissa', 'neptune/larissa.glb'),
  neptuneMoon('nereid', 'neptune/nereid.glb'),
  marsMoon('phobos'),
  marsMoon('deimos'),
]

const SURFACE_GAP = 0.55

export type SizeComparePlacement = SizeCompareBody & {
  position: Vector3
  /** Label anchor just below the body. */
  labelPosition: Vector3
}

export function sizeCompareLayout(bodies: readonly SizeCompareBody[] = sizeCompareBodies): SizeComparePlacement[] {
  let cursor = 0
  return bodies.map(body => {
    const half = body.radius
    const ring = body.ringOuter ? body.radius * body.ringOuter : half
    const left = Math.max(half, ring)
    cursor += left
    const position = new Vector3(cursor, half, 0)
    const labelPosition = new Vector3(cursor, -0.35, 0)
    cursor += left + SURFACE_GAP
    return { ...body, position, labelPosition }
  })
}

export function sizeCompareBounds(layout: readonly SizeComparePlacement[]) {
  const maxRadius = Math.max(...layout.map(body => body.radius * (body.ringOuter ?? 1)))
  const width = layout.length ? layout[layout.length - 1]!.position.x + layout[layout.length - 1]!.radius * (layout[layout.length - 1]!.ringOuter ?? 1) : 1
  return {
    center: new Vector3(width / 2, maxRadius * 0.45, 0),
    width,
    height: maxRadius * 2.2,
  }
}

/** Soft pan box around the lineup so the camera can slide freely without flying off forever. */
export function sizeComparePanLimits(layout: readonly SizeComparePlacement[] = sizeCompareLayout()) {
  const first = layout[0]
  const last = layout[layout.length - 1]
  const maxR = layout.length ? Math.max(...layout.map(body => body.radius * (body.ringOuter ?? 1))) : 1
  if (!first || !last) return { minX: 0, maxX: 1, minY: -1, maxY: 1, minZ: -1, maxZ: 1 }
  return {
    minX: first.position.x - first.radius * 2,
    maxX: last.position.x + last.radius * (last.ringOuter ?? 1) * 2,
    minY: -maxR * 0.8,
    maxY: maxR * 2.4,
    minZ: -maxR * 1.8,
    maxZ: maxR * 1.8,
  }
}

/** Side-on camera focused on the Sun–Jupiter end; pan and zoom freely from there. */
export function sizeCompareCamera(aspect: number, fov = 39) {
  const layout = sizeCompareLayout()
  const { width } = sizeCompareBounds(layout)
  const focus = layout.slice(0, 2)
  const left = focus[0] ? focus[0].position.x - focus[0].radius : 0
  const rightBody = focus[focus.length - 1]
  const right = rightBody ? rightBody.position.x + rightBody.radius * (rightBody.ringOuter ?? 1) : left + 1
  const focusWidth = Math.max(right - left, 1)
  const focusHeight = Math.max(...focus.map(body => body.radius * 2), 1)
  const smallest = Math.min(...layout.map(body => body.radius))
  // Aim near the Sun's mid-height so the full disk fits on entry.
  const center = new Vector3((left + right) / 2, focus[0] ? focus[0].radius * 0.92 : focusHeight * 0.45, 0)
  const verticalHalf = (fov * Math.PI) / 360
  const limitingHalf = Math.min(verticalHalf, Math.atan(Math.tan(verticalHalf) * aspect))
  const span = Math.max(focusWidth * 0.5, focusHeight * 0.62)
  const distance = (1.18 * span) / Math.sin(limitingHalf)
  const pan = sizeComparePanLimits(layout)
  return {
    target: center.clone(),
    camera: center.clone().add(new Vector3(0, focusHeight * 0.04, distance)),
    // Close enough to fill the view with the smallest moons (Deimos-scale).
    minDistance: Math.max(0.0006, smallest * 0.4),
    maxDistance: Math.max(distance * 5, width * 1.4),
    pan,
    layout,
  }
}

export function sizeCompareDiameterKm(body: SizeCompareBody) {
  return body.radius * EARTH_RADIUS_KM * 2
}
