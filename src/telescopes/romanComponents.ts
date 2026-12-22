import { MathUtils, Vector3 } from 'three'
import { lazyDataset } from '../lazyDataset'
import { skyDirection } from '../scene/skyGeometry'
import type { ImageWcs } from '../scene/skyGeometry'

/** One detector preview that was checked against the published mosaic. */
export type ComponentPreview = {
  file: string; exposure: string; detector: string; wcs: ImageWcs; score: number; alternative: number
}
/** `e` lists every exposure of the visit as [ra, dec, roll] of the focal-plane template. */
export type VisitComponent = { e: number[][]; preview?: ComponentPreview; release?: false }
export type RomanComponents = {
  detectors: string[]
  /** Eighteen detector outlines, four [east, north] corners each, in degrees on the tangent plane. */
  template: number[][][]
  observations: Record<string, {
    program: string; title: string; releaseFilters: string[] | null; visits: Record<string, VisitComponent>
  }>
}

export const romanComponents = lazyDataset(
  () => import('./roman-components.json').then(module => module.default as unknown as RomanComponents),
)

/** Detector outlines of one exposure as unit directions: eighteen loops of four corners. */
export function exposureOutline(template: number[][][], [ra, dec, roll]: number[]) {
  const centre = skyDirection(ra, dec)
  const alpha = MathUtils.degToRad(ra)
  const delta = MathUtils.degToRad(dec)
  const east = new Vector3(-Math.sin(alpha), 0, -Math.cos(alpha))
  const north = new Vector3(-Math.sin(delta) * Math.cos(alpha), Math.cos(delta), Math.sin(delta) * Math.sin(alpha))
  const cos = Math.cos(MathUtils.degToRad(roll))
  const sin = Math.sin(MathUtils.degToRad(roll))
  return template.map(detector => detector.map(([x, y]) => {
    const xi = MathUtils.degToRad(cos * x - sin * y)
    const eta = MathUtils.degToRad(sin * x + cos * y)
    return centre.clone().addScaledVector(east, xi).addScaledVector(north, eta).normalize()
  }))
}

/** Line-segment vertex pairs for the outlines of the given exposures, at `distance` from the observer. */
export function footprintSegments(template: number[][][], exposures: number[][], distance: number) {
  const values: number[] = []
  for (const exposure of exposures) {
    for (const loop of exposureOutline(template, exposure)) {
      loop.forEach((corner, index) => {
        const next = loop[(index + 1) % loop.length]
        values.push(corner.x * distance, corner.y * distance, corner.z * distance,
          next.x * distance, next.y * distance, next.z * distance)
      })
    }
  }
  return new Float32Array(values)
}
