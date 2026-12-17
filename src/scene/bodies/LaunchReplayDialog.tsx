import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import PlaybackIcon from '../../ui/PlaybackIcon'
import { useSiteAudio } from '../../ui/SiteAudio'

export type LaunchPhase = { at: number; time: string; title: string; text: string }
type LaunchClip = { title: string; id: string }


export default function LaunchReplayDialog({ title, buttonLabel, phases, duration, clips = {}, renderScene, links, orbit }: {
  title: string; buttonLabel: string; phases: readonly LaunchPhase[]; duration: number
  clips?: Record<string, LaunchClip>
  renderScene: (position: number) => ReactNode
  links: readonly { label: string; href: string }[]
  orbit?: { label: string; onView: () => void; available: boolean }
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const playhead = useRef(0)
  const [clip, setClip] = useState<string | null>(null)
  const { changeEmbeddedVideoCount, muted, toggleMute } = useSiteAudio()
  const embeddedVideoOpen = open && clip !== null && !muted
  const phase = phases.reduce((current, next) => next.at <= position ? next : current, phases[0])
  const phaseIndex = phases.indexOf(phase)

  useEffect(() => {
    // The third-party player controls its own playback. Keep music muted until it is dismissed.
    if (!embeddedVideoOpen) return
    changeEmbeddedVideoCount(count => count + 1)
    return () => changeEmbeddedVideoCount(count => count - 1)
  }, [embeddedVideoOpen, changeEmbeddedVideoCount])

  useEffect(() => {
    if (!playing) return
    let frame: number
    let previous = performance.now()
    let current = playhead.current
    const advance = (now: number) => {
      current = Math.min(duration, current + Math.min(now - previous, 80) / 1000)
      previous = now
      playhead.current = current
      setPosition(current)
      if (current === duration) setPlaying(false)
      else frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [playing, duration])

  function seek(value: number) {
    setPlaying(false)
    setClip(null)
    playhead.current = value
    setPosition(value)
  }

  return <>
    <button type="button" className="quiet roadster-launch-button" onClick={() => {
      playhead.current = 0
      setPosition(0)
      setClip(null)
      setOpen(true)
      setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      dialog.current?.showModal()
    }}>{buttonLabel}</button>
    <dialog ref={dialog} className="roadster-launch-dialog" aria-labelledby={titleId}
      onClose={() => { setOpen(false); setPlaying(false); setClip(null) }}
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      {open && <>
        <header>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="quiet" onClick={() => dialog.current?.close()}>Close</button>
        </header>
        <div className="roadster-launch-screen">
          {clip && muted ? <div>
            <p>Unmute to play the embedded footage.</p>
            <button type="button" className="quiet" onClick={toggleMute}>Unmute all audio</button>
          </div> : clip ? <iframe src={'https://www.youtube-nocookie.com/embed/' + clips[clip].id}
            title={clips[clip].title} allow="encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
            : renderScene(position)}
        </div>
        <div className="roadster-launch-timeline">
          <div className="roadster-launch-transport" role="group" aria-label="Flight replay controls">
            <button type="button" className="quiet playback-square" title="Previous phase" aria-label="Previous phase" disabled={phaseIndex === 0}
              onClick={() => seek(phases[phaseIndex - 1].at)}><PlaybackIcon kind="back" /></button>
            <button type="button" className="quiet playback-square" aria-label={playing ? 'Pause launch replay' : 'Play launch replay'}
              onClick={() => {
                setClip(null)
                if (position >= duration) {
                  playhead.current = 0
                  setPosition(0)
                }
                setPlaying(value => !value)
              }}><PlaybackIcon kind={playing ? 'pause' : 'play'} /></button>
            <button type="button" className="quiet playback-square" title="Next phase" aria-label="Next phase" disabled={phaseIndex === phases.length - 1}
              onClick={() => seek(phases[phaseIndex + 1].at)}><PlaybackIcon kind="forward" /></button>
            <input type="range" min={0} max={duration} step={0.1} value={position} aria-label="Launch replay progress"
              aria-valuetext={phase.title} onChange={event => seek(Number(event.currentTarget.value))} />
          </div>
          <nav className="roadster-launch-chapters" aria-label="Flight phases">
            {phases.map(item => <button key={item.at} type="button" className="quiet" aria-pressed={phase === item}
              onClick={() => seek(item.at)}>{item.title}</button>)}
          </nav>
          <p className="muted">{phase.time} · {clip ? 'Original flight footage' : 'Illustrated replay · time compressed'}</p>
          <p>{phase.text}</p>
          <div className="roadster-launch-chapters">
            {Object.entries(clips).map(([key, media]) => <button key={key} type="button" className="quiet"
              aria-pressed={clip === key} onClick={() => { setPlaying(false); setClip(key) }}>{media.title}</button>)}
            {orbit && <button type="button" className="quiet" disabled={!orbit.available} onClick={() => { dialog.current?.close(); orbit.onView() }}>{orbit.label}</button>}
          </div>
          <p className="sources">
            {links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
            {clip && <a href={'https://www.youtube.com/watch?v=' + clips[clip].id}>Open footage on YouTube</a>}
          </p>
        </div>
      </>}
    </dialog>
  </>
}
