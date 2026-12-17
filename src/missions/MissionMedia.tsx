import { useEffect, useRef, useState } from 'react'
import type { ReactNode, SyntheticEvent } from 'react'
import { useSiteAudio, VolumeSlider } from '../ui/SiteAudio'
import type { MissionClip } from './missionAudioCatalog'

export default function MissionMedia({ clips, label, children }: { clips?: MissionClip[]; label: string; children?: ReactNode }) {
  const sound = useSiteAudio()
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const clip = clips?.[selected]
  const release = useRef(sound.releaseMission)
  release.current = sound.releaseMission
  useEffect(() => {
    const players = [audio.current, video.current]
    return () => players.forEach(media => {
      if (!media) return
      media.pause()
      release.current(media)
    })
  }, [])

  if (!clip || !clips) return null

  function pausePlayers() {
    audio.current?.pause()
    video.current?.pause()
  }

  const playerEvents = {
    onPlay: (event: SyntheticEvent<HTMLMediaElement>) => {
      sound.startMission(event.currentTarget)
      setFailed(false)
    },
    onPause: (event: SyntheticEvent<HTMLMediaElement>) => sound.stopMission(event.currentTarget),
    onEnded: (event: SyntheticEvent<HTMLMediaElement>) => sound.stopMission(event.currentTarget),
    onError: (event: SyntheticEvent<HTMLMediaElement>) => {
      sound.stopMission(event.currentTarget)
      setFailed(true)
    },
  }

  return <details className="mission-group mission-media" onToggle={event => {
    const expanded = event.currentTarget.open
    if (!expanded) pausePlayers()
    setOpen(expanded)
    setFailed(false)
  }}>
    <summary>{label} <small>{clips.length} {clips.length === 1 ? 'clip' : 'clips'}</small></summary>
    <div className="mission-media-player">
      {clips.length > 1 ? <label>Recording
        <select value={selected} onChange={event => {
          const index = Number(event.currentTarget.value)
          pausePlayers()
          setFailed(false)
          setSelected(index)
        }}>
          {clips.map((item, index) => <option key={item.src} value={index}>{item.title}</option>)}
        </select>
      </label> : <p><strong>{clip.title}</strong></p>}
      <p>{clip.kind} · {clip.description}</p>
      <audio ref={audio} src={open && !clip.video ? clip.src : undefined} controls preload="none" hidden={clip.video}
        aria-label={clip.title} {...playerEvents} />
      <video ref={video} src={open && clip.video ? clip.src : undefined} controls playsInline preload="none" hidden={!clip.video}
        aria-label={clip.title} {...playerEvents} />
      <VolumeSlider label="Playback volume" channel={sound.mission} />
      {failed && <p role="status">Playback could not start. Try the player controls or open the original.</p>}
      <p className="sources"><a href={clip.source}>Original recording and credits</a> · {clip.credit}</p>
      {children}
    </div>
  </details>
}
