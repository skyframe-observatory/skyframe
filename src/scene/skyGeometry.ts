import { BufferGeometry, Float32BufferAttribute, MathUtils, Sphere, Vector3 } from 'three'

export type ImageWcs = { dimension: number[]; pixel: number[]; sky: number[]; cd: number[] }

export const EARTH_RADIUS_KM = 6378.137

// Map equatorial Cartesian (X, Y, Z) to right-handed Three.js (X, Z, -Y).
export function geocentricScenePosition(km: number[]) {
  return new Vector3(km[0], km[2], -km[1]).divideScalar(EARTH_RADIUS_KM)
}

export function frameBodies(positions: Vector3[], aspect: number, fov: number, margin = 1) {
  const bounds = new Sphere().setFromPoints(positions)
  const verticalHalf = MathUtils.degToRad(fov / 2)
  const limitingHalf = Math.min(verticalHalf, Math.atan(Math.tan(verticalHalf) * aspect))
  const direction = new Vector3().crossVectors(bounds.center, new Vector3(0, 1, 0)).normalize()
  direction.y = 0.25
  const camera = direction.setLength(1.18 * (bounds.radius + margin) / Math.sin(limitingHalf)).add(bounds.center)
  return { camera, target: bounds.center }
}

export function skyDirection(ra: number, dec: number) {
  const alpha = MathUtils.degToRad(ra)
  const delta = MathUtils.degToRad(dec)
  return new Vector3(Math.cos(delta) * Math.cos(alpha), Math.sin(delta), -Math.cos(delta) * Math.sin(alpha))
}

export function skyCoordinates(direction: Vector3) {
  return {
    ra: MathUtils.euclideanModulo(MathUtils.radToDeg(Math.atan2(-direction.z, direction.x)), 360),
    dec: MathUtils.radToDeg(Math.atan2(direction.y, Math.hypot(direction.x, direction.z))),
  }
}

function imageProjection(wcs: ImageWcs) {
  const [ra, dec] = wcs.sky
  const center = skyDirection(ra, dec)
  const east = skyDirection(ra + 90, 0)
  const north = center.clone().cross(east)
  return (u: number, v: number) => {
    // AVM uses one-based pixel centers from the bottom left. UVs run along pixel edges.
    const dx = u * wcs.dimension[0] + 0.5 - wcs.pixel[0]
    const dy = v * wcs.dimension[1] + 0.5 - wcs.pixel[1]
    const xi = MathUtils.degToRad(wcs.cd[0] * dx + wcs.cd[1] * dy)
    const eta = MathUtils.degToRad(wcs.cd[2] * dx + wcs.cd[3] * dy)
    return center.clone().addScaledVector(east, xi).addScaledVector(north, eta)
  }
}

/** Sky direction at a point on the image. u runs left to right and v runs bottom to top. */
export function imageDirection(wcs: ImageWcs, u: number, v: number) {
  return imageProjection(wcs)(u, v).normalize()
}

export function imageCenter(wcs: ImageWcs) {
  return imageProjection(wcs)(0.5, 0.5).normalize()
}

export function imageFieldArcminutes(wcs: ImageWcs) {
  const project = imageProjection(wcs)
  const width = project(0, 0.5).angleTo(project(1, 0.5))
  const height = project(0.5, 0).angleTo(project(0.5, 1))
  return [width, height].map(angle => MathUtils.radToDeg(angle) * 60)
}

export function imagePlane(wcs: ImageWcs, distance: number) {
  const project = imageProjection(wcs)
  const corner = (u: number, v: number) => project(u, v).multiplyScalar(distance)
  const corners = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)]
  const plane = new BufferGeometry()
    .setAttribute('position', new Float32BufferAttribute(corners.flatMap(point => point.toArray()), 3))
    .setAttribute('uv', new Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2))
    .setIndex([0, 1, 2, 0, 2, 3])
  return { plane, corners, aim: project(0.5, 0.5).normalize() }
}
