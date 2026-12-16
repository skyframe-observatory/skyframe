import MissionImage from './MissionImage'
import artwork from '../scene/constellationArtwork.json'
import type { Constellation } from '../scene/constellations'

const files: Readonly<Record<string, string | undefined>> = artwork
const originalArtwork = 'https://github.com/Stellarium/stellarium/blob/v26.1/skycultures/modern/illustrations/'
const artLicense = 'https://artlibre.org/licence/lal/en/'

export default function ConstellationArtwork({ constellation }: { constellation: Constellation }) {
  const file = files[constellation.id]
  if (!file) return null

  const subject = file === 'argonavis.png'
    ? 'Argo Navis, the ship whose keel, stern, and sails became Carina, Puppis, and Vela'
    : file === 'ophiuchus.png'
      ? 'Ophiuchus holding Serpens, the serpent'
      : null
  const caption = <>
    {subject && <p>{subject}</p>}
    <a href={originalArtwork + file}>Johan Meuris · Stellarium</a>
    {' · '}
    <a href={artLicense}>Free Art License</a>
  </>

  return <figure className="constellation-artwork">
    <MissionImage src={import.meta.env.BASE_URL + 'constellations/art/' + file}
      alt={subject ?? 'Illustration of ' + constellation.name}
      title={constellation.name + ' artwork'} caption={caption} />
    <figcaption>{caption}</figcaption>
  </figure>
}
