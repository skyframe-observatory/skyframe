import { MathUtils, Quaternion, Vector3 } from 'three'
import { EARTH_RADIUS_KM, skyDirection } from '../scene/skyGeometry'

export type SurfaceReplayPhoto = {
  observer: number[]
  target: number[]
  footprints: number[][][]
}

const FRAME_CLEARANCE_KM = 0.05

/** Raise a grazing observer so the observer→target chord does not pass underground. */
function clearSightline(observer: Vector3, target: Vector3, center: Vector3, surfaceRadius: number) {
  const clearance = surfaceRadius + 0.01 / EARTH_RADIUS_KM
  const radial = observer.clone().sub(center)
  let height = radial.length()
  const direction = radial.normalize()
  for (let pass = 0; pass < 12; pass++) {
    let deepest = Infinity
    for (let step = 1; step <= 20; step++) {
      const point = observer.clone().lerp(target, step / 21)
      deepest = Math.min(deepest, point.distanceTo(center))
    }
    if (deepest >= clearance) break
    height += (clearance - deepest) + 0.5 / EARTH_RADIUS_KM
    observer.copy(center).addScaledVector(direction, height)
  }
  return observer
}

/** Body-fixed [lat, lon] / [lat, lon, range_km] replay geometry for a planet or moon. */
export function surfaceReplayGeometry(
  photo: SurfaceReplayPhoto,
  center: Vector3,
  rotation: Quaternion,
  surfaceRadius: number,
) {
  const at = ([lat, lon]: number[], radius: number) =>
    skyDirection(lon, lat).multiplyScalar(radius).applyQuaternion(rotation).add(center)
  let observer = at(photo.observer, photo.observer[2] / EARTH_RADIUS_KM)
  const targetPoint = at(photo.target, surfaceRadius)
  observer = clearSightline(observer, targetPoint, center, surfaceRadius)
  const aim = targetPoint.clone().sub(observer).normalize()
  const corners = photo.footprints.map(points =>
    points.map(point => at(point, surfaceRadius + 0.2 / EARTH_RADIUS_KM)))

  // Frame between observer and surface, kept just above the globe (ISS-style sightline).
  const sight = observer.distanceTo(targetPoint)
  const along = MathUtils.clamp(sight * 0.47, 0.00005, sight * 0.85)
  let framePosition = observer.clone().addScaledVector(aim, along)
  const frameRadial = framePosition.clone().sub(center)
  const minFrameRadius = surfaceRadius + FRAME_CLEARANCE_KM / EARTH_RADIUS_KM
  if (frameRadial.length() < minFrameRadius) {
    framePosition = center.clone().addScaledVector(frameRadial.normalize(), minFrameRadius)
  }

  const footprintHalfAngle = Math.max(
    ...corners.flat().map(point => point.clone().sub(observer).angleTo(aim)),
    0,
  )
  const distanceToFrame = Math.max(observer.distanceTo(framePosition), 1e-9)
  const footprintWidth = 2 * distanceToFrame * Math.tan(Math.max(Math.min(footprintHalfAngle, 0.7), 1e-6))
  const defaultWidth = distanceToFrame * 0.72
  const useFootprint = footprintHalfAngle > 0.002 && footprintHalfAngle < 0.55
  const frameWidth = Math.max(useFootprint ? footprintWidth * 1.05 : defaultWidth, distanceToFrame * 0.12)

  // Pull the camera back behind the craft so the framed image is readable after the fly-to
  // (Earth ISS pattern: arrive on the sightline, then show the frame in front of you).
  // Keep the framed image readable without filling the whole viewport (Magellan chords are long).
  const minPullback = 45 / EARTH_RADIUS_KM
  const minCameraRadius = surfaceRadius + 25 / EARTH_RADIUS_KM
  let cameraPullback = Math.max(frameWidth * 2.35, distanceToFrame * 1.35, minPullback)
  let cameraPosition = framePosition.clone().addScaledVector(aim, -cameraPullback)

  // Keep the camera clear of the globe when the look is near-horizon / near-surface.
  for (let pass = 0; pass < 4; pass++) {
    const cameraRadial = cameraPosition.clone().sub(center)
    if (cameraRadial.length() < minCameraRadius) {
      cameraPosition = center.clone().addScaledVector(cameraRadial.normalize(), minCameraRadius)
    }
    const towardFrame = framePosition.clone().sub(cameraPosition)
    const viewAim = towardFrame.lengthSq() < 1e-18 ? aim.clone() : towardFrame.normalize()
    cameraPullback = Math.max(cameraPosition.distanceTo(framePosition), minPullback)
    cameraPosition = framePosition.clone().addScaledVector(viewAim, -cameraPullback)
  }

  const viewAim = framePosition.clone().sub(cameraPosition)
  const aimOut = viewAim.lengthSq() < 1e-18 ? aim : viewAim.normalize()
  cameraPullback = Math.max(cameraPosition.distanceTo(framePosition), minPullback)

  const fov = MathUtils.clamp(
    MathUtils.radToDeg(2 * Math.atan((frameWidth * 0.36) / Math.max(cameraPullback, 1e-9))),
    28,
    52,
  )
  return {
    observer: cameraPosition,
    craft: observer,
    aim: aimOut,
    target: targetPoint,
    framePosition,
    frameWidth,
    corners,
    fov,
    cameraPullback,
    center,
    surfaceRadius,
  }
}
