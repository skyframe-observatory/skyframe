// Prints what the app's own projection code (src/scene/skyGeometry.ts) computes for a list of image WCS
// records, so validate-sky-registration.py can compare it with an independent implementation.
// Bundled and run by that script: it needs only Node, esbuild, and three.
//   usage: node <bundle> <input.json>   where input is [{ "id": string, "wcs": ImageWcs }, ...]
import { readFileSync } from 'node:fs'
import { imageCenter, imageFieldArcminutes, imagePlane, skyCoordinates } from '../src/scene/skyGeometry'
import type { ImageWcs } from '../src/scene/skyGeometry'

const items: { id: string; wcs: ImageWcs }[] = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const sky = (direction: { clone(): { normalize(): unknown } } & Parameters<typeof skyCoordinates>[0]) =>
  skyCoordinates(direction.clone().normalize() as Parameters<typeof skyCoordinates>[0])

const out = items.map(({ id, wcs }) => {
  const { corners, aim } = imagePlane(wcs, 1)
  const center = skyCoordinates(imageCenter(wcs))
  const [width, height] = imageFieldArcminutes(wcs)
  return {
    id,
    // Order matches imagePlane: bottom-left, bottom-right, top-right, top-left of the displayed picture.
    corners: corners.map(corner => { const { ra, dec } = sky(corner); return [ra, dec] }),
    center: [center.ra, center.dec],
    aim: [skyCoordinates(aim).ra, skyCoordinates(aim).dec],
    fieldArcmin: [width, height],
  }
})
process.stdout.write(JSON.stringify(out))
