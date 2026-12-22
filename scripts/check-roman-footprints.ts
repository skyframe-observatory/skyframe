// Replays the app's footprint reconstruction against the archive polygons that refresh-roman-components.py
// cached, so a change to either side that breaks the geometry is caught.
//   npx esbuild scripts/check-roman-footprints.ts --bundle --platform=node --format=esm --outfile=%TEMP%/footprints.mjs
//   node %TEMP%/footprints.mjs
import { readFileSync } from 'node:fs'
import { exposureOutline } from '../src/telescopes/romanComponents'
import { skyCoordinates } from '../src/scene/skyGeometry'
import components from '../src/telescopes/roman-components.json'
import type { RomanComponents } from '../src/telescopes/romanComponents'

const data = components as unknown as RomanComponents
type Row = { fileSetName: string; detector: string; s_region: string }
const programs: Record<string, string> = { fornax: '1060', carina: '1059', lmc: '1006' }
const separation = (a: [number, number], b: [number, number]) => {
  const rad = Math.PI / 180
  const cos = Math.sin(a[1] * rad) * Math.sin(b[1] * rad) + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.cos((a[0] - b[0]) * rad)
  return Math.acos(Math.min(1, Math.max(-1, cos))) / rad * 3600
}

let worst = 0
let exposures = 0
for (const [key, program] of Object.entries(programs)) {
  const rows: Row[] = JSON.parse(readFileSync(`scripts/.sky-cache/roman/rows-${program}.json`, 'utf8'))
  const byExposure = new Map<string, Map<string, [number, number][]>>()
  for (const row of rows) {
    const exposure = row.fileSetName.split('_').slice(0, 2).join('_')
    const numbers = (row.s_region.match(/[-+]?\d+(?:\.\d+)?/g) ?? []).map(Number)
    const corners = [0, 2, 4, 6].map(index => [numbers[index], numbers[index + 1]] as [number, number])
    if (!byExposure.has(exposure)) byExposure.set(exposure, new Map())
    byExposure.get(exposure)!.set(row.detector, corners)
  }
  for (const [visitId, visit] of Object.entries(data.observations[key].visits)) {
    const names = [...byExposure.keys()].filter(name => name.slice(1, 20) === visitId).sort()
    if (names.length !== visit.e.length) throw new Error(`${visitId}: ${names.length} archive exposures, ${visit.e.length} stored`)
    names.forEach((name, index) => {
      exposureOutline(data.template, visit.e[index]).forEach((outline, detector) => {
        const archive = byExposure.get(name)!.get(data.detectors[detector])!
        for (const direction of outline) {
          const { ra, dec } = skyCoordinates(direction)
          worst = Math.max(worst, Math.min(...archive.map(corner => separation([ra, dec], corner))))
        }
      })
      exposures++
    })
  }
}
console.log(`${exposures} exposures: worst corner error ${worst.toFixed(2)} arcsec`)
if (worst > 2) process.exit(1)
