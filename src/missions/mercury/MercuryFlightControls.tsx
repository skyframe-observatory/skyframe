import PlaybackIcon from '../../ui/PlaybackIcon'
import { trackDuration, trackFor, useMercuryTracks } from './mercuryTracks'
import type { MercuryReplay } from './mercuryTracks'

export default function MercuryFlightControls({ replay, playing, speed, onPlay, onSeek, onSpeed, onToggleView }: {
  replay: MercuryReplay
  playing: boolean
  speed: number
  onPlay: () => void
  onSeek: (elapsed: number) => void
  onSpeed: (speed: number) => void
  onToggleView: () => void
}) {
  useMercuryTracks()
  const { flight, elapsed } = replay
  const track = trackFor(flight.id)
  const end = trackDuration(flight.id)
  return (
    <div className="lunar-transport mars-transport" role="group" aria-label="Mercury flight replay controls">
      <button type="button" className="quiet playback-square" aria-label="Skip backward in Mercury replay"
        disabled={elapsed <= 0} onClick={() => onSeek(elapsed - end / 20)}><PlaybackIcon kind="back" /></button>
      <button type="button" className="quiet playback-square" aria-label={playing ? 'Pause Mercury replay' : 'Play Mercury replay'}
        onClick={onPlay}><PlaybackIcon kind={playing ? 'pause' : 'play'} /></button>
      <button type="button" className="quiet playback-square" aria-label="Skip forward in Mercury replay"
        disabled={elapsed >= end} onClick={() => onSeek(elapsed + end / 20)}><PlaybackIcon kind="forward" /></button>
      <select aria-label="Mercury replay speed" value={speed} onChange={event => onSpeed(Number(event.currentTarget.value))}>
        {[1, 2, 4, 8, 16].map(rate => <option key={rate} value={rate}>{rate}{'\u00d7'}</option>)}
      </select>
      <button type="button" className="quiet mars-replay-view" onClick={onToggleView}>{replay.follow ? 'Fit path' : 'Follow probe'}</button>
      <button type="button" className="quiet" title="Jump to the archived sample closest to Mercury"
        onClick={() => onSeek(track.nearest * track.stepMs)}>Closest sample</button>
      <label className="lunar-progress">
        <input type="range" aria-label="Mercury flight replay position" min={0} max={end} step={1} value={Math.round(elapsed)}
          onChange={event => onSeek(Number(event.currentTarget.value))} />
      </label>
    </div>
  )
}
