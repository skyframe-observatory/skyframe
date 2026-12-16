import { lazy, Suspense, useEffect, useState } from 'react'
import type { ModelPartsId } from './modelParts'

const ModelPartsDialog = lazy(() => import('./ModelPartsDialog'))

export default function ModelPartsButton({ id, name, compact = false, onActiveChange }: {
  id: ModelPartsId
  name: string
  compact?: boolean
  onActiveChange: (active: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    onActiveChange(true)
    return () => onActiveChange(false)
  }, [open, onActiveChange])
  return <>
    <button type="button" className="quiet" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      Explore model parts
    </button>
    {open && <Suspense fallback={<span role="status">Opening model guide…</span>}>
      <ModelPartsDialog id={id} name={name} compact={compact} onClose={() => setOpen(false)} />
    </Suspense>}
  </>
}
