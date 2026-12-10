import type { Quaternion } from 'three'
import { EARTH_RADIUS_KM, skyDirection } from '../scene/skyGeometry'
import { solarSystemAt } from '../scene/bodies/solarSystem'
import captures from './iss-photos.json'

export type IssCapture = {
  file: string
  nadir: number[]
  altitude: number
  center: number[] | null
  aspect: number
}

export function photographDirection(capture: IssCapture, earthRotation: Quaternion) {
  const [lat, lon] = capture.center ?? capture.nadir
  return skyDirection(lon, lat).applyQuaternion(earthRotation)
}

export const issPhotos = captures.map(capture => {
  const file = 'telescopes/iss/' + capture.id + '.webp'
  const [lat, lon] = capture.nadir
  const { earthRotation } = solarSystemAt(new Date(capture.date))
  const observer = skyDirection(lon, lat).applyQuaternion(earthRotation)
    .multiplyScalar(EARTH_RADIUS_KM + capture.altitude)
  return {
    title: capture.title, file, date: capture.date, source: capture.source, alt: capture.alt,
    thumb: 'telescopes/iss/' + capture.id + '-thumb.webp',
    position: [observer.x, -observer.z, observer.y],
    iss: { file, nadir: capture.nadir, altitude: capture.altitude, center: capture.center, aspect: capture.aspect },
  }
})
