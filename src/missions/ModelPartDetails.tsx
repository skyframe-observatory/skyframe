import { useEffect, useId, useRef } from 'react'
import type { ModelPart } from './modelParts'

export default function ModelPartDetails({ name, part, source, onClose }: {
  name: string
  part: ModelPart
  source: string
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const title = useId()
  useEffect(() => { ref.current?.showModal() }, [])

  return <dialog ref={ref} className="model-part-popup" aria-labelledby={title}
    onClose={onClose} onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
    <div className="model-part-article">
      <header>
        <span className="eyebrow">{name}</span>
        <button type="button" className="quiet model-part-popup-close" aria-label="Close part details"
          autoFocus onClick={() => ref.current?.close()}><span aria-hidden="true">×</span></button>
      </header>
      <h2 id={title}>{part.name}</h2>
      <p>{part.detail}</p>
      <p className="sources"><a href={source}>Component reference</a></p>
    </div>
  </dialog>
}
