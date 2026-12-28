import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import type { ScaleToolsProps } from './ScaleToolsPanel'

const ScaleToolsPanel = lazy(() => import('./ScaleToolsPanel'))

export default function ScaleTools({ request = 0, ...props }: ScaleToolsProps & { request?: number }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [open, setOpen] = useState(false)
  const [ruler, setRuler] = useState(false)
  const handled = useRef(request)

  useEffect(() => {
    if (request === handled.current) return
    handled.current = request
    setRuler(true)
    setOpen(true)
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [request])

  return <>
    <button type="button" className="quiet scale-tools-toggle" aria-haspopup="dialog" aria-label="Scale tools" title="Scale tools"
      onClick={() => { setRuler(false); setOpen(true); dialog.current?.showModal() }}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M3 15.5 15.5 3 21 8.5 8.5 21zM7 11.5l2 2M10 8.5l1.5 1.5M13 5.5l2 2" />
      </svg>
      <span>Scale tools</span>
    </button>
    <dialog ref={dialog} className="scale-tools-dialog" aria-labelledby={title} onClose={() => setOpen(false)}
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      <header>
        <h2 id={title}>Scale tools</h2>
        <button type="button" className="quiet" autoFocus onClick={() => dialog.current?.close()}>Close</button>
      </header>
      {open && <Suspense fallback={<p className="muted">Loading scale tools…</p>}><ScaleToolsPanel {...props} surfaceRuler={ruler} /></Suspense>}
    </dialog>
  </>
}
