import { useId, useRef } from 'react'
import { AmbientMusicControls, SoundtrackCredits, useSiteAudio, VolumeSlider } from './SiteAudio'

export default function AudioSettings() {
  const audio = useSiteAudio()
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()

  return <>
    <button type="button" className="quiet site-audio-toggle" aria-haspopup="dialog" aria-label="Sound settings"
      title="Sound settings" onClick={() => dialog.current?.showModal()}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M3 9h4l5-4v14l-5-4H3zM15 9c2 1.7 2 4.3 0 6m3-9c4 3.3 4 8.7 0 12" />
      </svg>
    </button>
    <dialog ref={dialog} className="site-audio-dialog" aria-labelledby={title}
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      <div className="site-audio-panel">
        <header>
          <h2 id={title}>Sound settings</h2>
          <button type="button" className="quiet" autoFocus onClick={() => dialog.current?.close()}>Close</button>
        </header>
        <AmbientMusicControls />
        <VolumeSlider label="Music" channel={audio.music} />
        <VolumeSlider label="Sound effects" channel={audio.effects} />
        <VolumeSlider label="Mission audio and video" channel={audio.mission} />
        <SoundtrackCredits />
      </div>
    </dialog>
  </>
}
