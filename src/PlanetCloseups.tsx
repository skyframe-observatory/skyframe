import { useEffect, useId, useRef, useState } from 'react'
import closeups from './planet-closeups.json'
import type { PlanetId } from './planets'

type Closeup = typeof closeups.earth[number]
const directory = import.meta.env.BASE_URL + 'planet-gallery/'

function CloseupViewer({ photo, onClose }: { photo: Closeup; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()

  useEffect(() => {
    const viewer = dialog.current
    if (viewer && !viewer.open) viewer.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="closeup-viewer" aria-labelledby={title} onClose={onClose}
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      <header>
        <h2 id={title}>{photo.title}</h2>
        <button type="button" className="quiet" onClick={() => dialog.current?.close()}>Close</button>
      </header>
      <figure>
        <img src={directory + photo.id + '.webp'} alt={photo.alt} />
        <figcaption>{photo.caption}</figcaption>
      </figure>
      <p className="sources">
        <span>{photo.credit}</span>
        <a href={photo.source}>Official NASA image</a>
      </p>
    </dialog>
  )
}

export default function PlanetCloseups({ body, initialPhotoId }: { body: PlanetId | 'earth'; initialPhotoId?: string }) {
  const [selected, setSelected] = useState<Closeup | null>(() =>
    closeups[body].find(photo => photo.id === initialPhotoId) ?? null,
  )

  return <>
    <h2 className="mission-subheading">Planet close-ups</h2>
    <div className="featured-list">
      {closeups[body].map(photo => (
        <button key={photo.id} type="button" className="featured" aria-haspopup="dialog" onClick={() => setSelected(photo)}>
          <img src={directory + photo.id + '-thumb.webp'} alt="" loading="lazy" />
          <span><strong>{photo.title}</strong><small>{photo.mission}</small></span>
        </button>
      ))}
    </div>
    {selected && <CloseupViewer photo={selected} onClose={() => setSelected(null)} />}
  </>
}
