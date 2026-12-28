import { lazyDataset } from '../lazyDataset'
import type { SurfaceBody, SurfacePoint } from './surfaceGeometry'

export type SurfacePhoto = { file: string; title: string; credit: string; source: string }

export type SurfaceFeature = SurfacePoint & {
  id: string
  name: string
  type: string
  /** Plain description of the feature type. */
  kind: string
  description: string
  origin?: string
  named?: number
  landed?: string
  source: { label: string; url: string }
  photo?: SurfacePhoto
  highlight: boolean
  rank: number
}

export type SurfaceCatalog = {
  features: SurfaceFeature[]
  byBody: Record<SurfaceBody, SurfaceFeature[]>
  byId: Map<string, SurfaceFeature>
}

export const surfaceCatalog = lazyDataset<SurfaceCatalog>(() => import('./surfaceFeatureCatalog').then(module => module.catalog))

export const gazetteerSource = { label: 'IAU Gazetteer of Planetary Nomenclature', url: 'https://planetarynames.wr.usgs.gov/' }

export const surfaceFeatureColor = '#f2c879'
export const landingSiteColor = '#8fd3ff'

export const surfaceColor = (feature: SurfaceFeature) => feature.landed ? landingSiteColor : surfaceFeatureColor

export function formatSurfaceSize(km: number) {
  return km.toLocaleString('en-US', { maximumFractionDigits: km < 10 ? 1 : 0 }) + ' km'
}

export function formatSurfaceCoordinates({ lat, lon }: SurfacePoint) {
  const east = ((lon + 540) % 360) - 180
  const part = (value: number, positive: string, negative: string) => Math.abs(value).toFixed(1) + '° ' + (value < 0 ? negative : positive)
  return part(lat, 'N', 'S') + ', ' + part(east, 'E', 'W')
}

export function surfaceSummary(feature: SurfaceFeature) {
  return feature.sizeKm ? feature.kind + ' · ' + formatSurfaceSize(feature.sizeKm) : feature.kind
}
