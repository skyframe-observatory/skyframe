import type { ReactNode } from 'react'
import useMissionVideo from '../ui/useMissionVideo'

type Props = {
  src: string
  title: string
  credit: string
  source: string
  /** Replays the clip, for very short animations. */
  loop?: boolean
  caption?: ReactNode
}

/** Compact mission clip with NASA credits — public-domain / redistributable agency media. */
export default function MissionVideo({ src, title, credit, source, loop = false, caption }: Props) {
  const playback = useMissionVideo()
  return (
    <figure className="mission-video">
      <video controls playsInline preload="metadata" loop={loop} aria-label={title} {...playback}>
        <source src={src} type="video/mp4" />
        Your browser cannot play this video. <a href={source}>Watch at the source</a>.
      </video>
      <figcaption>
        {caption && <>{caption}<br /></>}
        {title} · {credit} · <a href={source}>Official video and credits</a>
      </figcaption>
    </figure>
  )
}
