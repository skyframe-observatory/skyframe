import PlaybackIcon from '../../ui/PlaybackIcon'
import { trackDuration, trackFor } from './jupiterTracks'
import type { JupiterReplay } from './jupiterTracks'

export default function JupiterFlightControls({ replay, playing, speed, onPlay, onSeek, onSpeed, onToggleView }: {
  replay: JupiterReplay
  playing: boolean
  speed: number
  onPlay: () => void
  onSeek: (elapsed: number) => void
  onSpeed: (speed: number) => void
  onToggleView: () => void
}) {
  const { flight, elapsed } = replay
  const track = trackFor(flight.id)
  const end = trackDuration(flight.id)
  return (
    <div className="lunar-transport mars-transport" role="group" aria-label="Jupiter flight replay controls">
      <button type="button" className="quiet playback-square" aria-label="Skip backward in Jupiter replay"
        disabled={elapsed <= 0} onClick={() => onSeek(elapsed - end / 20)}><PlaybackIcon kind="back" /></button>
      <button type="button" className="quiet playback-square" aria-label={playing ? 'Pause Jupiter replay' : 'Play Jupiter replay'}
        onClick={onPlay}><PlaybackIcon kind={playing ? 'pause' : 'play'} /></button>
      <button type="button" className="quiet playback-square" aria-label="Skip forward in Jupiter replay"
        disabled={elapsed >= end} onClick={() => onSeek(elapsed + end / 20)}><PlaybackIcon kind="forward" /></button>
      <select aria-label="Jupiter replay speed" value={speed} onChange={event => onSpeed(Number(event.currentTarget.value))}>
        {[1, 2, 4, 8, 16].map(rate => <option key={rate} value={rate}>{rate}{'\u00d7'}</option>)}
      </select>
      <button type="button" className="quiet mars-replay-view" onClick={onToggleView}>{replay.follow ? 'Fit path' : 'Follow probe'}</button>
      <button type="button" className="quiet" title="Jump to the archived sample closest to Jupiter"
        onClick={() => onSeek(track.nearest * track.stepMs)}>Closest sample</button>
      <label className="lunar-progress">
        <input type="range" aria-label="Jupiter flight replay position" min={0} max={end} step={1} value={Math.round(elapsed)}
          onChange={event => onSeek(Number(event.currentTarget.value))} />
      </label>
    </div>
  )
}
