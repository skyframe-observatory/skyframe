import { atmosphereNotes } from './giantPlanetWeather'
import type { PlanetId } from '../scene/bodies/planets'

export default function AtmosphereNotes({ body }: { body: PlanetId }) {
  const note = body === 'jupiter' || body === 'saturn' || body === 'neptune' ? atmosphereNotes[body] : undefined
  if (!note) return null
  return (
    <section>
      <h2 className="mission-subheading">{note.headline}</h2>
      {note.paragraphs.map(paragraph => <p key={paragraph.slice(0, 48)}>{paragraph}</p>)}
      <p className="sources">
        {note.sources.map(source => <a key={source.href} href={source.href}>{source.label}</a>)}
      </p>
    </section>
  )
}
