import { useId, useRef, useState } from 'react'
import useMissionVideo from '../ui/useMissionVideo'

const assets = import.meta.env.BASE_URL + 'telescopes/'
const films = [
  { title: 'Narrated tour', file: 'beta-carinae-tour.mp4',
    source: 'https://science.nasa.gov/asset/roman/narrated-tour-of-beta-carinae/' },
  { title: 'Starlight cancellation', file: 'beta-carinae-animation.mp4',
    source: 'https://science.nasa.gov/asset/roman/roman-cancels-out-beta-carinaes-light/' },
] as const

export default function BetaCarinaeMovie() {
  const playback = useMissionVideo()
  const viewer = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [selection, setSelection] = useState<number | null>(null)
  const film = selection === null ? null : films[selection]

  return <>
    <button type="button" className="quiet beta-carinae-movie-trigger" aria-haspopup="dialog" onClick={() => {
      setSelection(0)
      viewer.current?.showModal()
    }}>Watch the Beta Carinae movie</button>
    <dialog ref={viewer} className="replay-photo-viewer" aria-labelledby={title}
      onClose={() => setSelection(null)}
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      <header>
        <h2 id={title}>Beta Carinae · Roman Coronagraph</h2>
        <button type="button" className="quiet" onClick={() => viewer.current?.close()}>Close</button>
      </header>
      {film && <>
        <video key={film.file} controls playsInline preload="metadata" aria-label={film.title} {...playback}
          poster={assets + 'roman-beta-carinae.webp'} src={assets + film.file}>
          {selection === 0 && <track kind="captions" srcLang="en" label="English"
            src={assets + 'beta-carinae-tour.en.vtt'} />}
          Your browser cannot play this video. <a href={film.source}>Watch at NASA</a>.
        </video>
        <footer>
          <nav className="telescope-switcher" aria-label="Beta Carinae videos">
            {films.map((option, index) => <button type="button" key={option.file} className="quiet"
              aria-pressed={selection === index} onClick={() => setSelection(index)}>{option.title}</button>)}
          </nav>
          <p>Roman’s coronagraph suppresses the star’s glare. The sequence combines observations from November 12 and December 2–3, 2026.</p>
          <p>NASA, Caltech/IPAC, STScI · <a href={film.source}>Official video and credits</a></p>
        </footer>
      </>}
    </dialog>
  </>
}
