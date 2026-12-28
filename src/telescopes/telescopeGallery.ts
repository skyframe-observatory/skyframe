
import photos from './additional-telescope-photos.json'
import { observations, telescopes } from './observation'
import type { Observation, TelescopeId } from './observation'

export type GalleryPhoto = {
  id: string; telescope: TelescopeId; title: string; target?: string; caption: string; source: string
  credit: string; band: string; date?: string; dateLabel?: string; licence?: string
}
export type TelescopeImage = GalleryPhoto & { image: string; thumb: string; observation?: Observation }
const asset = (file: string) => import.meta.env.BASE_URL + 'telescopes/' + file

export const telescopeGalleryImages: TelescopeImage[] = (photos as GalleryPhoto[]).map(photo => ({
  ...photo, image: asset(photo.id + '.webp'), thumb: asset(photo.id + '-thumb.webp'),
}))

const comparisonTargets: Record<string, { target: string; band: string }> = {
  heic2607a: { target: 'crab', band: 'Visible light' },
  '2023-137a': { target: 'crab', band: 'Infrared' },
  '2023-149a': { target: 'casa', band: 'Mid-infrared' },
  'webb-cassiopeia-a-nircam-image': { target: 'casa', band: 'Near-infrared' },
  'chandra-cas-a-obs-114': { target: 'casa', band: 'X-ray archive exposure' },
  'chandra-perseus-obs-3209': { target: 'perseus', band: 'X-ray archive exposure' },
  heic1501a: { target: 'pillars', band: 'Visible light' },
  '2022-052a': { target: 'pillars', band: 'Near-infrared' },
  heic0601a: { target: 'orion', band: 'Visible light' },
  'roman-orion': { target: 'orion', band: 'Near-infrared' },
  weic2513a: { target: 'catspaw', band: 'Near-infrared' },
  heic1307a: { target: 'horsehead', band: 'Near-infrared' },
  '2024-119a': { target: 'horsehead', band: 'Near-infrared close-up' },
}

const comparisonImages: TelescopeImage[] = [
  ...telescopeGalleryImages.filter(photo => photo.target),
  ...observations.flatMap(observation => {
    const comparison = comparisonTargets[observation.id]
    return comparison ? [{
      id: observation.id, telescope: observation.telescope, title: observation.name, ...comparison,
      image: observation.image, thumb: observation.thumb ?? observation.image,
      source: observation.source, credit: observation.credit, caption: observation.description,
      date: observation.window, dateLabel: 'Observing window', observation,
    }] : []
  }),
]

export const matchingTelescopeImages = (target?: string) => target
  ? comparisonImages.filter(photo => photo.target === target) : []
export const observationComparisonImages = (id: string) => matchingTelescopeImages(comparisonTargets[id]?.target)
export const telescopeImageLabel = (photo: TelescopeImage) => telescopes[photo.telescope].name + ' · ' + photo.band

export const telescopeOverview = {
  chandra: { focus: 'X-ray astronomy', date: 'July 23, 1999 UTC', launch: 'Space Shuttle Columbia · STS-93',
    orbit: 'Highly elliptical Earth orbit',
    description: 'Chandra observes hot gas, supernova remnants, and matter near neutron stars and black holes.',
    source: 'https://chandra.harvard.edu/about/' },
  euclid: { focus: 'Visible and near-infrared surveys', date: 'July 1, 2023 UTC', launch: 'Falcon 9 · Cape Canaveral',
    orbit: 'Sun–Earth L2 region',
    description: 'Euclid maps the positions and shapes of galaxies to study dark matter and the expansion of the universe.',
    source: 'https://www.esa.int/Science_Exploration/Space_Science/Euclid/Euclid_overview' },
  tess: { focus: 'Exoplanet transit surveys', date: 'April 18, 2018 UTC', launch: 'Falcon 9 · Cape Canaveral',
    orbit: 'Highly elliptical Earth orbit, in resonance with the Moon',
    description: 'Four wide-field cameras track the brightness of stars. Repeated dips can reveal planets crossing in front of their host stars.',
    source: 'https://science.nasa.gov/mission/tess/' },
  spitzer: { focus: 'Infrared astronomy', date: 'August 25, 2003 UTC', launch: 'Delta II · Cape Canaveral',
    orbit: 'Earth-trailing heliocentric orbit',
    description: 'Spitzer observed infrared light from planets, stars, nebulae, and galaxies. The mission ended on January 30, 2020, and the archive is complete.',
    source: 'https://science.nasa.gov/mission/spitzer/' },
  gaia: { focus: 'Astrometry, photometry, and spectroscopy', date: 'December 19, 2013 UTC', launch: 'Soyuz · Kourou',
    orbit: 'Heliocentric disposal orbit after leaving Sun–Earth L2 in March 2025',
    description: 'Gaia mapped the positions, motions, brightness, and colours of stars across the Milky Way. Science observations ended on January 25, 2025.',
    source: 'https://sci.esa.int/web/gaia/' },
  kepler: { focus: 'Exoplanet transit survey', date: 'March 7, 2009 UTC', launch: 'Delta II · Cape Canaveral',
    orbit: 'Earth-trailing heliocentric orbit',
    description: 'Kepler watched the brightness of stars to catch the small dips made by planets crossing in front of them. Its K2 mission later surveyed fields along the ecliptic. NASA retired Kepler on October 30, 2018.',
    source: 'https://science.nasa.gov/mission/kepler/' },
}
export type GalleryTelescope = keyof typeof telescopeOverview
export function hasTelescopeGallery(id: TelescopeId): id is GalleryTelescope {
  return Object.hasOwn(telescopeOverview, id)
}

