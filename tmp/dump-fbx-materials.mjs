import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Blob } from 'node:buffer'
import { FBXLoader } from '../node_modules/three/examples/jsm/loaders/FBXLoader.js'

const root = dirname(fileURLToPath(import.meta.url))
const fbxPath = join(root, 'solar-orbiter-scifleet', 'solar_orbiter.fbx')
const textures = join(root, 'solar-orbiter-scifleet', 'textures', 'solar_orbiter_textures')

globalThis.self = globalThis
globalThis.window = globalThis
globalThis.Blob = Blob
globalThis.URL = URL
globalThis.document = {
  createElementNS(_ns, name) {
    if (name === 'img') {
      return { style: {}, addEventListener() {}, removeEventListener() {}, set src(_value) {} }
    }
    return { style: {} }
  },
  createElement(name) {
    return this.createElementNS('', name)
  },
}

const loader = new FBXLoader()
loader.setResourcePath(textures + '/')
const buffer = readFileSync(fbxPath)
const group = loader.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength), textures + '/')
const seen = new Set()
group.traverse(object => {
  if (!object.isMesh) return
  const materials = Array.isArray(object.material) ? object.material : [object.material]
  for (const material of materials) {
    if (!material || seen.has(material.uuid)) continue
    seen.add(material.uuid)
    const data = material.map?.source?.data
    console.log(material.name, data && typeof data === 'object' ? JSON.stringify({
      keys: Object.keys(data),
      src: data.src,
      currentSrc: data.currentSrc,
      constructor: data.constructor?.name,
    }) : String(data))
  }
})
