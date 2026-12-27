
import MissionImage from '../missions/MissionImage'
import MissionMedia from '../missions/MissionMedia'
import { imageClips } from '../missions/missionAudioCatalog'
import { sceneColors } from '../scene/sceneColors'
import { matchingTelescopeImages, telescopeImageLabel, telescopeOverview } from './telescopeGallery'
import type { GalleryTelescope, TelescopeImage } from './telescopeGallery'
import type { Observation } from './observation'

export function TelescopeImageViewer({ photo, onSelect, onClose, onReplay }: {
  photo: TelescopeImage; onSelect: (photo: TelescopeImage) => void; onClose: () => void; onReplay: (observation: Observation) => void
}) {
  const matches = matchingTelescopeImages(photo.target)
  return <MissionImage src={photo.image} title={photo.title} alt={photo.caption} onClose={onClose}
    caption={<>
      {matches.length > 1 && <nav className="telescope-switcher" aria-label="Compare telescope views">
        {matches.map(option => <button key={option.id} type="button" className="quiet"
          style={{ color: sceneColors[option.telescope] }}
          aria-pressed={option.id === photo.id} onClick={() => onSelect(option)}>{telescopeImageLabel(option)}</button>)}
      </nav>}
      <p><strong>{telescopeImageLabel(photo)}</strong>{photo.date && ' · ' + (photo.dateLabel ?? 'Observed') + ' ' + photo.date}</p>
      <p>{photo.caption}</p>
      {!photo.observation && <p className="muted">Sky pointing is unavailable for this release image, so it is shown with its notes.</p>}
      <MissionMedia key={photo.id} clips={imageClips(photo.title)} label="Image sonification" />
      {matches.length > 1 && <p>Each telescope’s image keeps its original framing.</p>}
      <p>{photo.credit} · <a href={photo.source}>Official image and credits</a>{photo.licence && <> · {photo.licence} · Resized</>}</p>
      {photo.observation && <button type="button" className="quiet" onClick={() => onReplay(photo.observation!)}>Replay observation</button>}
    </>} />
}

export function TelescopeGalleryFacts({ telescope }: { telescope: GalleryTelescope }) {
  const facts = telescopeOverview[telescope]
  return <details className="mission-group" data-tone="observation" open>
    <summary>Mission and instruments</summary>
    <div className="mission-group-list">
      <p>{facts.description}</p>
      <p className="muted">{facts.focus}<br />{facts.orbit}<br />{facts.launch} · {facts.date}</p>
      <p className="sources"><a href={facts.source}>Official mission history</a></p>
    </div>
  </details>
}

