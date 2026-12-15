type Props = {
  src: string
  title: string
  credit: string
  source: string
}

/** Compact mission clip with NASA credits — public-domain / redistributable agency media. */
export default function MissionVideo({ src, title, credit, source }: Props) {
  return (
    <figure className="mission-video">
      <video controls playsInline preload="metadata" aria-label={title}>
        <source src={src} type="video/mp4" />
        Your browser cannot play this video. <a href={source}>Watch at the source</a>.
      </video>
      <figcaption>
        {title} · {credit} · <a href={source}>Official video and credits</a>
      </figcaption>
    </figure>
  )
}
