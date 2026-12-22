import { Suspense, useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, DoubleSide, SRGBColorSpace, TextureLoader } from 'three'
import { imagePlane } from '../scene/skyGeometry'
import { footprintSegments, romanComponents } from './romanComponents'
import type { ComponentPreview, RomanComponents } from './romanComponents'
import { useDataset } from '../lazyDataset'
import type { Visit } from './observation'

const color = '#8ef3d9'

function Segments({ positions, opacity }: { positions: Float32Array; opacity: number }) {
  const geometry = useMemo(() => {
    const result = new BufferGeometry()
    result.setAttribute('position', new BufferAttribute(positions, 3))
    return result
  }, [positions])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <lineSegments geometry={geometry} renderOrder={1}>
      <lineBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
    </lineSegments>
  )
}

function PreviewFrame({ preview }: { preview: ComponentPreview }) {
  const map = useLoader(TextureLoader, import.meta.env.BASE_URL + 'roman-components/' + preview.file + '.webp')
  map.colorSpace = SRGBColorSpace
  const geometry = useMemo(() => imagePlane(preview.wcs, 29.6), [preview])
  useEffect(() => () => geometry.plane.dispose(), [geometry])
  return (
    <mesh geometry={geometry.plane}>
      <meshBasicMaterial map={map} side={DoubleSide} toneMapped={false} />
    </mesh>
  )
}

/**
 * Archive footprints for one visit, drawn in front of the published mosaic: every exposure faintly, the first
 * exposure's eighteen detectors brightly, and the checked detector preview when the visit has one.
 */
export default function VisitFootprints({ observationId, visit }: { observationId: string; visit: Visit }) {
  const data: RomanComponents | null = useDataset(romanComponents)
  const component = data?.observations[observationId]?.visits[visit.id]
  const outlines = useMemo(() => {
    if (!data || !component) return null
    return {
      first: footprintSegments(data.template, component.e.slice(0, 1), 29.2),
      rest: component.e.length > 1 ? footprintSegments(data.template, component.e.slice(1), 29.2) : null,
    }
  }, [data, component])
  if (!component || !outlines) return null
  return (
    <>
      {component.preview && (
        <Suspense fallback={null}>
          <PreviewFrame key={component.preview.file} preview={component.preview} />
        </Suspense>
      )}
      {outlines.rest && <Segments positions={outlines.rest} opacity={Math.max(0.08, Math.min(0.3, 4 / component.e.length))} />}
      <Segments positions={outlines.first} opacity={1} />
    </>
  )
}
