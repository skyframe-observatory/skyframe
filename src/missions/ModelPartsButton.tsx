import { lazy, Suspense, useState } from 'react'
import type { ModelPartsId } from './modelParts'

const ModelPartsDialog = lazy(() => import('./ModelPartsDialog'))

export default function ModelPartsButton({ id, name, issPreview = false }: {
  id: ModelPartsId
  name: string
  issPreview?: boolean
}) {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" className="quiet" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      Explore model parts
    </button>
    {open && <Suspense fallback={<span role="status">Opening model guide…</span>}>
      <ModelPartsDialog id={id} name={name} issPreview={issPreview} onClose={() => setOpen(false)} />
    </Suspense>}
  </>
}
