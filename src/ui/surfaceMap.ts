import { isJupiterMoonId } from '../scene/bodies/jupiterSystem'
import { isPlanetId, planets } from '../scene/bodies/planets'
import { isSaturnMoonId } from '../scene/bodies/saturnSystem'
import { isUranusMoonId } from '../scene/bodies/uranusSystem'
import type { SurfaceBody, SurfacePoint } from '../scene/surfaceGeometry'

/** Bodies whose globe texture shows the surface itself. */
export function hasSurfaceMap(body: SurfaceBody) {
  return body !== 'venus' && body !== 'titan' && body !== 'mimas'
}

function mapFile(body: SurfaceBody) {
  if (body === 'moon') return 'moon-color.webp'
  if (isPlanetId(body)) return 'planets/hd-' + planets[body].map + '.webp'
  const folder = isJupiterMoonId(body) ? 'jupiter' : isSaturnMoonId(body) ? 'saturn' : isUranusMoonId(body) ? 'uranus' : body === 'triton' ? 'neptune' : 'pluto'
  return folder + '/' + body + '.glb'
}

type Gltf = {
  materials: { pbrMetallicRoughness?: { baseColorTexture?: { index: number } } }[]
  textures: { source?: number; extensions?: Record<string, { source: number }> }[]
  images: { bufferView: number; mimeType: string }[]
  bufferViews: { byteOffset?: number; byteLength: number }[]
}

function glbTexture(buffer: ArrayBuffer) {
  const view = new DataView(buffer)
  const jsonLength = view.getUint32(12, true)
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLength))) as Gltf
  const binary = 28 + jsonLength
  const texture = gltf.textures[gltf.materials[0].pbrMetallicRoughness!.baseColorTexture!.index]
  const image = gltf.images[texture.source ?? Object.values(texture.extensions ?? {})[0].source]
  const range = gltf.bufferViews[image.bufferView]
  return new Blob([new Uint8Array(buffer, binary + (range.byteOffset ?? 0), range.byteLength)], { type: image.mimeType })
}

const maps = new Map<SurfaceBody, Promise<ImageData>>()

function loadMap(body: SurfaceBody) {
  let map = maps.get(body)
  if (!map) {
    const file = mapFile(body)
    map = fetch(import.meta.env.BASE_URL + file).then(async response => {
      if (!response.ok) throw new Error('Map unavailable')
      const blob = file.endsWith('.glb') ? glbTexture(await response.arrayBuffer()) : await response.blob()
      const bitmap = await createImageBitmap(blob)
      const canvas = document.createElement('canvas')
      canvas.width = Math.min(bitmap.width, 4096)
      canvas.height = Math.round(canvas.width / 2)
      const context = canvas.getContext('2d', { willReadFrequently: true })!
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      bitmap.close()
      return context.getImageData(0, 0, canvas.width, canvas.height)
    })
    map.catch(() => maps.delete(body))
    // Decoded maps are large, so keep only the most recent few.
    if (maps.size >= 2) maps.delete(maps.keys().next().value!)
    maps.set(body, map)
  }
  return map
}

export type SurfaceMapView = { src: string; spanKm: number }

/** Draws a north-up view of the globe texture centered on a feature. */
export async function surfaceMapView(point: SurfacePoint, radiusKm: number): Promise<SurfaceMapView | null> {
  const map = await loadMap(point.body)
  const width = 640
  const height = 400
  const spanKm = Math.min(radiusKm * 1.6, Math.max((point.sizeKm ?? 0) * 1.8, radiusKm * 0.3))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  const out = context.createImageData(width, height)
  const lat0 = point.lat * Math.PI / 180
  const lon0 = point.lon * Math.PI / 180
  const sin0 = Math.sin(lat0)
  const cos0 = Math.cos(lat0)
  const scale = spanKm / radiusKm / width
  let lit = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const east = (x - width / 2) * scale
      const north = (height / 2 - y) * scale
      const c = Math.hypot(east, north)
      let lat = lat0
      let lon = lon0
      if (c > 0) {
        const sinC = Math.sin(c)
        const cosC = Math.cos(c)
        lat = Math.asin(cosC * sin0 + north * sinC * cos0 / c)
        lon = lon0 + Math.atan2(east * sinC, c * cos0 * cosC - north * sin0 * sinC)
      }
      const u = (((lon / (Math.PI * 2) + 0.5) % 1) + 1) % 1
      const v = 0.5 - lat / Math.PI
      const fx = u * map.width - 0.5
      const fy = Math.min(map.height - 1, Math.max(0, v * map.height - 0.5))
      const x0 = Math.floor(fx)
      const y0 = Math.floor(fy)
      const tx = fx - x0
      const ty = fy - y0
      const left = (x0 + map.width) % map.width
      const right = (left + 1) % map.width
      const bottom = Math.min(map.height - 1, y0 + 1)
      const a = (y0 * map.width + left) * 4
      const b = (y0 * map.width + right) * 4
      const d = (bottom * map.width + left) * 4
      const e = (bottom * map.width + right) * 4
      const o = (y * width + x) * 4
      for (let channel = 0; channel < 3; channel++) {
        const top = map.data[a + channel] * (1 - tx) + map.data[b + channel] * tx
        const low = map.data[d + channel] * (1 - tx) + map.data[e + channel] * tx
        out.data[o + channel] = top * (1 - ty) + low * ty
      }
      out.data[o + 3] = 255
      if (out.data[o] + out.data[o + 1] + out.data[o + 2] > 12) lit++
    }
  }
  if (lit < width * height * 0.25) return null
  context.putImageData(out, 0, 0)
  context.strokeStyle = 'rgba(242, 200, 121, 0.95)'
  context.lineWidth = 2
  context.beginPath()
  context.arc(width / 2, height / 2, Math.max(10, (point.sizeKm ?? 0) / 2 / spanKm * width), 0, Math.PI * 2)
  context.stroke()
  return { src: canvas.toDataURL('image/jpeg', 0.85), spanKm }
}
