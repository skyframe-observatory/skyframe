import { useState } from 'react'
import GalleryMore, { galleryInitial } from '../ui/GalleryMore'
import MissionImage from './MissionImage'
import closeups from './planet-closeups.json'
import type { PlanetId } from '../scene/bodies/planets'
import type { JupiterMoonId } from '../scene/bodies/jupiterSystem'
import { earthObservationPhotoById } from './earth/earthPhotos'
import { marsPhotoById } from './mars/marsPhotos'
import type { MarsPhoto } from './mars/marsPhotos'

export type CloseupBody = PlanetId | 'earth' | Extract<JupiterMoonId, 'io' | 'ganymede' | 'europa'>

export type Closeup = {
  id: string
  title: string
  mission: string
  alt: string
  caption: string
  credit: string
  source: string
  capture?: { date: string; instrument: string; region: string; detail?: string }
}
export const closeupDirectory = import.meta.env.BASE_URL + 'planet-gallery/'

export function CloseupViewer({ photo, onClose }: { photo: Closeup; onClose: () => void }) {
  const capture = photo.capture
  return (
    <MissionImage src={closeupDirectory + photo.id + '.webp'} alt={photo.alt} title={photo.title} onClose={onClose}
      caption={<>
        <p>{photo.caption}</p>
        {capture && <dl className="closeup-capture-details">
          <div><dt>Captured</dt><dd><time dateTime={capture.date}>{capture.date}</time></dd></div>
          <div><dt>Platform and instrument</dt><dd>{photo.mission} / {capture.instrument}</dd></div>
          <div><dt>Region</dt><dd>{capture.region}</dd></div>
          {capture.detail && <div><dt>Observation detail</dt><dd>{capture.detail}</dd></div>}
        </dl>}
        <span>{photo.credit} </span><a href={photo.source}>Official image source</a>
      </>} />
  )
}

export default function PlanetCloseups({ body, initialPhotoId, onMarsPhoto }: {
  body: CloseupBody
  initialPhotoId?: string
  onMarsPhoto?: (photo: MarsPhoto) => void
}) {
  const gallery = closeups[body] as Closeup[]
  const [selected, setSelected] = useState<Closeup | null>(() =>
    gallery.find(photo => photo.id === initialPhotoId) ?? null,
  )

  const [visible, setVisible] = useState(galleryInitial)
  // Framed Earth-observation replays live under Earth missions; keep close-ups for lightbox-only gallery images.
  const photos: Closeup[] = body === 'earth'
    ? closeups.earth.filter(photo => !Object.hasOwn(earthObservationPhotoById, photo.id))
    : gallery
  const moonGallery = body === 'io' || body === 'ganymede' || body === 'europa'

  return <>
    <h2 className="mission-subheading">{body === "earth" ? "Earth close-ups and crew photos" : moonGallery ? "Moon close-ups" : "Planet close-ups"}</h2>
    <div className="featured-list">
    {photos.slice(0, visible).map(photo => {
        const framedMars = body === 'mars' && onMarsPhoto && Object.hasOwn(marsPhotoById, photo.id)
          ? marsPhotoById[photo.id]
          : undefined
        return (
          <button
            key={photo.id}
            type="button"
            className="featured"
            aria-haspopup={framedMars ? undefined : 'dialog'}
            onClick={() => {
              if (framedMars && onMarsPhoto) onMarsPhoto(framedMars)
              else setSelected(photo)
            }}
          >
            <img src={closeupDirectory + photo.id + '-thumb.webp'} alt="" loading="lazy" />
            <span>
              <strong>{photo.title}</strong>
              <small>
                {photo.mission}
                {photo.capture && <> &middot; <time dateTime={photo.capture.date}>{photo.capture.date}</time></>}
                {framedMars && <> &middot; Framed viewpoint</>}
              </small>
            </span>
          </button>
        )
      })}
    </div>
    <GalleryMore remaining={photos.length - visible}
      moreLabel="Load More"
      moreAria={body === "earth" ? "Load more Earth close-ups" : moonGallery ? "Load more moon close-ups" : undefined}
      allAria={body === "earth" ? "Open all Earth close-ups" : moonGallery ? "Open all moon close-ups" : undefined}
      onMore={count => setVisible(countVisible => countVisible + count)}
      onAll={() => setVisible(photos.length)} />
    {selected && <CloseupViewer photo={selected} onClose={() => setSelected(null)} />}
  </>
}
