import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'

type ImageProps = {
  src: string
  alt: string
  title: string
  caption?: ReactNode
}

export default function MissionImage({ src, alt, title, caption, onClose }: ImageProps & { onClose?: () => void }) {
  const viewer = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const openFromGallery = Boolean(onClose)

  useEffect(() => {
    const dialog = viewer.current
    if (openFromGallery && dialog && !dialog.open) dialog.showModal()
  }, [openFromGallery])

  return <>
    {!openFromGallery && (
      <button type="button" className="replay-photo-trigger" aria-haspopup="dialog"
        aria-label={`View ${title} full screen`} title="View full screen"
        onClick={() => viewer.current?.showModal()}>
        <img src={src} alt={alt} loading="lazy" />
      </button>
    )}
    <dialog ref={viewer} className="replay-photo-viewer" aria-labelledby={titleId} onClose={onClose}
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      <header>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="quiet" onClick={() => viewer.current?.close()}>Close</button>
      </header>
      <img src={src} alt={alt} loading="lazy" />
      {caption && <footer>{caption}</footer>}
    </dialog>
  </>
}
