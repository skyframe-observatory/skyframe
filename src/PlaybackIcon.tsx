export default function PlaybackIcon({ kind }: { kind: 'play' | 'pause' | 'back' | 'forward' }) {
  return (
    <svg className="playback-icon" aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
      {kind === 'play' && <path d="M6 3.5v13l10-6.5z" />}
      {kind === 'pause' && <path d="M5 4h3.5v12H5zm6.5 0H15v12h-3.5z" />}
      {(kind === 'back' || kind === 'forward') && (
        <path d="M2 4.5v11L10 10zm8 0v11l8-5.5z"
          transform={kind === 'back' ? 'translate(20 0) scale(-1 1)' : undefined} />
      )}
    </svg>
  )
}
