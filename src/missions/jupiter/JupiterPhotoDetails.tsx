import MissionImage from '../MissionImage'
import type { JupiterPhoto } from './jupiterPhotos'

export default function JupiterPhotoDetails({ photo }: { photo: JupiterPhoto }) {
  return <>
    <figure>
      <MissionImage src={import.meta.env.BASE_URL + photo.file} alt={photo.alt} title={photo.title} caption={photo.credit} />
      <figcaption>{photo.credit}</figcaption>
    </figure>
    <p>{photo.caption}</p>
    <p className="muted">{photo.notes}</p>
    <details>
      <summary>Capture details</summary>
      <dl>
        <div><dt>Capture time</dt><dd><time dateTime={photo.date}>{photo.date.replace('T', ' ').replace('Z', ' UTC')}</time></dd></div>
        <div><dt>Instrument</dt><dd>{photo.instrument}</dd></div>
        <div><dt>Target latitude and east longitude</dt><dd>{photo.target[0]}°, {photo.target[1]}°</dd></div>
        <div><dt>Observer latitude, east longitude, and center range</dt><dd>{photo.observer[0]}°, {photo.observer[1]}° · {photo.observer[2].toLocaleString('en-US')} km</dd></div>
        <div><dt>Display mode</dt><dd>Image frame along the reconstructed sightline</dd></div>
      </dl>
    </details>
    <p className="sources"><a href={photo.source}>Image source</a> <a href={photo.archive}>Observation record</a></p>
  </>
}
