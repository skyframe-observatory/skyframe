import { useRef, useState } from 'react'
import { about, glossary, guide, units } from './helpContent'
import HelpFormulas from './HelpFormulas'

const pages = [
  { id: 'guide', label: 'Site guide' },
  { id: 'about', label: 'About' },
  { id: 'formulas', label: 'Formulas' },
  { id: 'units', label: 'Units' },
  { id: 'glossary', label: 'Abbreviations' },
] as const

export default function HelpDialog({ onStartTutorial, onSizeCompare }: {
  onStartTutorial?: () => void
  onSizeCompare?: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState<typeof pages[number]['id']>('guide')
  const [search, setSearch] = useState('')
  const query = search.trim().toLocaleLowerCase()
  const guideTopics = guide.filter(section => {
    const text = [section.title, ...section.paragraphs].join(' ').toLocaleLowerCase()
    return query.split(/\s+/).every(word => text.includes(word))
  })
  const entries = (page === 'units' ? units : glossary).filter(entry =>
    (entry.term + ' ' + entry.description).toLocaleLowerCase().includes(query),
  )

  return (
    <>
      <button type="button" className="quiet help-toggle" data-tour="help" aria-haspopup="dialog" aria-controls="skyframe-help"
        onClick={() => dialog.current?.showModal()}>Help</button>
      <dialog ref={dialog} id="skyframe-help" className="help-dialog" aria-labelledby="skyframe-help-title">
        <header className="help-header">
          <h2 id="skyframe-help-title">SkyFrame Observatory Help</h2>
          <div className="help-header-actions">
            {onSizeCompare && (
              <button type="button" className="quiet" onClick={() => {
                dialog.current?.close()
                onSizeCompare()
              }}>Compare planet sizes</button>
            )}
            {onStartTutorial && <button type="button" className="quiet" onClick={() => {
              dialog.current?.close()
              onStartTutorial()
            }}>Start tutorial</button>}
            <button type="button" className="quiet" onClick={() => dialog.current?.close()}>Close</button>
          </div>
        </header>
        <nav className="help-pages" aria-label="Help sections">
          {pages.map(item => (
            <button key={item.id} type="button" className="quiet" aria-pressed={page === item.id}
              onClick={() => {
                setPage(item.id)
                setSearch('')
                content.current?.scrollTo(0, 0)
              }}>{item.label}</button>
          ))}
        </nav>
        <div ref={content} className="help-content">
          {page === 'guide' ? (
            <>
              <label className="help-search">
                Find a guide topic
                <input type="search" value={search} onChange={event => setSearch(event.currentTarget.value)}
                  placeholder="Try flyby, moons, audio, or ISS" />
              </label>
              {guideTopics.map(section => (
                <details key={section.title} className="help-topic" open={query ? true : undefined}>
                  <summary>{section.title}</summary>
                  {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </details>
              ))}
              {guideTopics.length === 0 && <p role="status">No matching guide topics.</p>}
            </>
          ) : page === 'about' ? (
            about.map(section => (
              <section key={section.title}>
                <h3>{section.title}</h3>
                {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                {section.title === 'About SkyFrame Observatory' && (
                  <p><a href="https://svs.gsfc.nasa.gov/4851/">Sky map credits · NASA Goddard and ESA/Gaia/DPAC</a></p>
                )}
              </section>
            ))
          ) : page === 'formulas' ? <HelpFormulas /> : (
            <>
              <label className="help-search">
                {page === 'units' ? 'Find a unit' : 'Find a term'}
                <input type="search" value={search} onChange={event => setSearch(event.currentTarget.value)} />
              </label>
              {entries.length > 0 ? (
                <dl className="help-definitions">
                  {entries.map(entry => (
                    <div key={entry.term}>
                      <dt>{entry.term}</dt>
                      <dd>{entry.description}
                        {entry.source && <small><a href={entry.source.url} target="_blank" rel="noreferrer">{entry.source.label}</a></small>}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : <p role="status">No matching terms.</p>}
            </>
          )}
        </div>
      </dialog>
    </>
  )
}
