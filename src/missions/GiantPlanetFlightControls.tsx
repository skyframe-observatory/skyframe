import PlaybackIcon from '../ui/PlaybackIcon'
import { encounterCenterName, trackDuration, trackFor, useGiantPlanetTracks } from './giantPlanetTracks'
import type { GiantPlanetReplay } from './giantPlanetTracks'

export default function GiantPlanetFlightControls({ replay, playing, speed, onPlay, onSeek, onSpeed, onToggleView }: {
  replay: GiantPlanetReplay
  playing: boolean
  speed: number
  onPlay: () => void
  onSeek: (elapsed: number) => void
  onSpeed: (speed: number) => void
  onToggleView: () => void
}) {
  useGiantPlanetTracks()
  const { flight, elapsed } = replay
  const track = trackFor(flight.id)
  const center = encounterCenterName(flight.id)
  const end = trackDuration(flight.id)
  return (
    <div className="lunar-transport mars-transport" role="group" aria-label={center + ' flight replay controls'}>
      <button type="button" className="quiet playback-square" aria-label={'Skip backward in ' + center + ' replay'}
        disabled={elapsed <= 0} onClick={() => onSeek(elapsed - end / 20)}><PlaybackIcon kind="back" /></button>
      <button type="button" className="quiet playback-square" aria-label={(playing ? 'Pause ' : 'Play ') + center + ' replay'}
        onClick={onPlay}><PlaybackIcon kind={playing ? 'pause' : 'play'} /></button>
      <button type="button" className="quiet playback-square" aria-label={'Skip forward in ' + center + ' replay'}
        disabled={elapsed >= end} onClick={() => onSeek(elapsed + end / 20)}><PlaybackIcon kind="forward" /></button>
      <select aria-label={center + ' replay speed'} value={speed} onChange={event => onSpeed(Number(event.currentTarget.value))}>
        {[1, 2, 4, 8, 16].map(rate => <option key={rate} value={rate}>{rate}{'\u00d7'}</option>)}
      </select>
      <button type="button" className="quiet mars-replay-view" onClick={onToggleView}>{replay.follow ? 'Fit path' : 'Follow probe'}</button>
      <button type="button" className="quiet" title={'Jump to the archived sample closest to ' + center}
        onClick={() => onSeek(track.nearest * track.stepMs)}>Closest sample</button>
      <label className="lunar-progress">
        <input type="range" aria-label={center + ' flight replay position'} min={0} max={end} step={1} value={Math.round(elapsed)}
          onChange={event => onSeek(Number(event.currentTarget.value))} />
      </label>
    </div>
  )
}
