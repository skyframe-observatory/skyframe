import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Blob } from 'node:buffer'
import { FBXLoader } from '../node_modules/three/examples/jsm/loaders/FBXLoader.js'
import { GLTFExporter } from '../node_modules/three/examples/jsm/exporters/GLTFExporter.js'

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
console.log('children', group.children.length)
group.traverse(object => {
  if (object.isMesh) {
    const material = Array.isArray(object.material) ? object.material[0] : object.material
    console.log(object.name, object.geometry?.attributes?.position?.count, material?.name, Boolean(material?.map))
  }
})

const exporter = new GLTFExporter()
const glb = await exporter.parseAsync(group, { binary: true })
writeFileSync(join(root, 'solar-orbiter-scifleet', 'from-fbx.glb'), Buffer.from(glb))
console.log('wrote glb', glb.byteLength)
