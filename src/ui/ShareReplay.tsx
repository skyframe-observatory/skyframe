import { useRef, useState } from 'react'

export default function ShareReplay({ hash }: { hash: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState('')
  const url = new URL(window.location.href)
  url.hash = hash

  return <>
    <button type="button" className="quiet replay-frame" aria-haspopup="dialog" onClick={() => {
      setStatus('')
      dialog.current?.showModal()
      input.current?.select()
    }}>Share replay</button>
    <dialog ref={dialog} className="scene-search-dialog" aria-labelledby="share-replay-title"
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      <header className="help-header">
        <h2 id="share-replay-title">Share replay</h2>
        <button type="button" className="quiet" onClick={() => dialog.current?.close()}>Close</button>
      </header>
      <label className="help-search">
        Replay link
        <input ref={input} type="url" readOnly value={url.href} onFocus={event => event.currentTarget.select()} />
      </label>
      <button type="button" className="quiet" onClick={async () => {
        try {
          await navigator.clipboard.writeText(url.href)
          setStatus('Link copied.')
        } catch {
          input.current?.focus()
          input.current?.select()
          setStatus('Select Copy in your browser or press Ctrl+C.')
        }
      }}>Copy link</button>
      {status && <p role="status">{status}</p>}
    </dialog>
  </>
}
