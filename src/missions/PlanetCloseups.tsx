import { useState } from 'react'
import MissionImage from './MissionImage'
import closeups from './planet-closeups.json'
import type { PlanetId } from '../scene/bodies/planets'

export type Closeup = typeof closeups.earth[number]
export const closeupDirectory = import.meta.env.BASE_URL + 'planet-gallery/'

export function CloseupViewer({ photo, onClose }: { photo: Closeup; onClose: () => void }) {
  return (
    <MissionImage src={closeupDirectory + photo.id + '.webp'} alt={photo.alt} title={photo.title} onClose={onClose}
      caption={<>{photo.caption} <span>{photo.credit}</span> <a href={photo.source}>Official image source</a></>} />
  )
}

export default function PlanetCloseups({ body, initialPhotoId }: { body: PlanetId | 'earth'; initialPhotoId?: string }) {
  const [selected, setSelected] = useState<Closeup | null>(() =>
    closeups[body].find(photo => photo.id === initialPhotoId) ?? null,
  )

  const [visible, setVisible] = useState(6)
  const photos = closeups[body]

  return <>
    <h2 className="mission-subheading">Planet close-ups</h2>
    <div className="featured-list">
      {photos.slice(0, visible).map(photo => (
        <button key={photo.id} type="button" className="featured" aria-haspopup="dialog" onClick={() => setSelected(photo)}>
          <img src={closeupDirectory + photo.id + '-thumb.webp'} alt="" loading="lazy" />
          <span><strong>{photo.title}</strong><small>{photo.mission}</small></span>
        </button>
      ))}
    </div>
    {visible < photos.length && (
      <button type="button" className="quiet gallery-more" onClick={() => setVisible(count => count + 6)}>Load More</button>
    )}
    {selected && <CloseupViewer photo={selected} onClose={() => setSelected(null)} />}
  </>
}
