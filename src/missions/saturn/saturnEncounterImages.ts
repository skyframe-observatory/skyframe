import { voyagerPhoto } from '../../scene/bodies/voyagerTrajectory'
import { encounterCenter } from '../giantPlanetTracks'
import { isSaturnMoonId } from '../../scene/bodies/saturnSystem'
import type { GiantPlanetTrackId } from '../giantPlanetTracks'
import { saturnImages } from './saturnMissions'

export type SaturnEncounterImage = {
  file: string
  title: string
  credit: string
  source: string
  description: string
}

const nasaHistory = 'https://www.nasa.gov/history/40-years-ago-voyager-2-explores-saturn/'
const cassiniCredit = 'NASA / JPL / Space Science Institute'
const voyagerCredit = 'NASA / JPL'
const huygensCredit = 'ESA / NASA / JPL-Caltech / University of Arizona / USGS'

function local(file: string, title: string, credit: string, source: string, description: string): SaturnEncounterImage {
  return { file: 'saturn/' + file, title, credit, source, description }
}

export const pioneerImage = local('pioneer.jpg', 'Pioneer 11 sees Saturn and Titan', 'NASA Ames Research Center',
  'https://science.nasa.gov/resource/pioneer-11-at-saturn/',
  'A view from the first spacecraft encounter with Saturn. Titan appears beneath the ringed planet.')

export const dragonflyImage = local('dragonfly.png', 'Dragonfly explores Titan', 'NASA / Johns Hopkins APL',
  'https://science.nasa.gov/image-detail/header-whatdragonfly/',
  'Artist’s concept of the planned rotorcraft flying over Titan’s dunes.')

export const huygensSiteImage = local('huygens-site.jpg', 'Where Huygens landed', huygensCredit,
  'https://science.nasa.gov/resource/huygens-landing-site/',
  'The descent camera mosaic is overlaid on a Cassini radar image. The cross marks Huygens’s touchdown near the boundary of Adiri and Shangri-La.')

export const plumeImage = local('enceladus-jets.jpg', 'Enceladus bursting at the seams', cassiniCredit,
  'https://images.nasa.gov/details/PIA11688',
  'Cassini photographed sprays of water ice rising from the south polar fractures known as tiger stripes.')

const voyagerOneMontage = local('voyager-1-moons.jpg', 'The Saturn system through Voyager 1', 'NASA / JPL / USGS',
  'https://science.nasa.gov/resource/the-saturn-system/',
  'A montage of Voyager 1 frames from its November 1980 encounter, with several icy moons and Titan set around Saturn.')

const voyagerTwoOverview = local('voyager-2-moons.jpg', 'Saturn and three icy moons', voyagerCredit,
  'https://science.nasa.gov/image-detail/amf-a2d12cfd-e8b1-4239-87e6-20b781556503/',
  'Voyager 2 took the frames for this composite on approach to Saturn in August 1981.')

export const voyagerPhoebeImage = local('voyager-2-phoebe.jpg', 'Voyager 2’s distant look at Phoebe', voyagerCredit, nasaHistory,
  'Voyager 2 saw Phoebe from about 1.36 million miles away on September 4, 1981. Cassini later photographed its craters from much closer.')

export function saturnPhoto(image: keyof typeof saturnImages, description = '') {
  const { id, title, credit } = saturnImages[image]
  return local(image + '.jpg', title, credit, 'https://images.nasa.gov/details/' + id, description)
}

const featuredImages: Partial<Record<GiantPlanetTrackId, SaturnEncounterImage[]>> = {
  'saturn-pioneer-11': [pioneerImage],
  'titan-pioneer-11': [pioneerImage],
  'phoebe-voyager-2': [voyagerPhoebeImage],
  'saturn-cassini-first-dive': [local('cassini-first-dive.webp', 'Saturn through Cassini’s porthole', cassiniCredit,
    'https://science.nasa.gov/photojournal/cassinis-porthole-movie-of-saturn/',
    'A frame from Cassini’s first pass through the gap between Saturn and its innermost ring on April 26, 2017.')],
  'enceladus-cassini-e21': [local('enceladus-e21.webp', 'Approaching Enceladus for the plume dive', cassiniCredit,
    'https://science.nasa.gov/photojournal/approaching-enceladus-2/',
    'Cassini photographed the transition from cratered northern ice to fractured southern terrain as it approached Enceladus on October 28, 2015.'), plumeImage],
  'enceladus-cassini-e22': [local('enceladus-e22.webp', 'Enceladus on the final close pass', cassiniCredit,
    'https://science.nasa.gov/solar-system/cassini-completes-final-close-enceladus-flyby/',
    'Cassini photographed the northern terrain during its last close pass on December 19, 2015.')],
  'dione-cassini-final': [local('dione-final.webp', 'Dione on the edge', cassiniCredit,
    'https://science.nasa.gov/photojournal/dione-on-the-edge/',
    'Dione crosses in front of Saturn’s nearly edge-on rings in this natural-color view from August 17, 2015.')],
  'titan-cassini-t126': [local('titan-t126.webp', 'Cassini’s final Titan radar swath', cassiniCredit,
    'https://science.nasa.gov/photojournal/cassinis-final-titan-radar-swath/',
    'Cassini’s last close pass revisited terrain mapped in 2004 and looked for a transient feature in Ligeia Mare.')],
  'titan-cassini-goodbye': [local('titan-goodbye.webp', 'Titan’s lakes on Cassini’s final pass', cassiniCredit,
    'https://science.nasa.gov/photojournal/titan-lakes/',
    'Cassini captured the frames for this near-infrared mosaic of Titan’s north-polar lake district on September 11, 2017.')],
  'titan-voyager-1': [local('voyager-1-titan.jpg', 'Titan’s haze layers from Voyager 1', voyagerCredit,
    'https://science.nasa.gov/photojournal/titan-haze/',
    'This false-color image from November 12, 1980 reveals layers of aerosol above Titan’s limb.')],
  'saturn-cassini-insertion': [
    local('cassini-insertion.webp', 'Saturn’s A ring from the inside out', cassiniCredit,
      'https://science.nasa.gov/missions/cassini/at-the-edge-of-an-alien-world-cassini-arrives-at-saturn/',
      'Cassini imaged the rings from close range as it entered Saturn orbit on July 1, 2004.'),
    saturnPhoto('saturn', 'Cassini’s 2006 backlit portrait reveals faint rings that are hard to see in direct sunlight.'),
  ],
  'saturn-cassini-finale': [saturnPhoto('finale', 'Cassini looked back at the rings from inside the ring system during its final orbits in September 2017.')],
  'titan-huygens': [
    saturnPhoto('huygens', 'Huygens photographed this plain of rounded ice pebbles after touching down on Titan.'),
    huygensSiteImage,
  ],
  'enceladus-cassini': [
    saturnPhoto('enceladus', 'Cassini’s close views resolved the contrast between cratered terrain and younger, fractured ice.'),
    plumeImage,
  ],
  'enceladus-voyager-2': [local('voyager-2-enceladus.jpg', 'Enceladus from Voyager 2', voyagerCredit,
    'https://science.nasa.gov/photojournal/saturn-enceladus-from-a-distance-of-119000-kilometers-74000-miles/',
    'Voyager 2 assembled the views for this mosaic on August 25, 1981, from 119,000 km away.')],
  'tethys-voyager-2': [local('voyager-2-tethys.jpg', 'Tethys from Voyager 2', voyagerCredit,
    'https://science.nasa.gov/photojournal/saturn-tethys-from-594000-kilometers-368000-miles-away/',
    'Voyager 2 photographed the icy moon from 594,000 km away on August 25, 1981.')],
  'titan-voyager-2': [local('voyager-2-titan.png', 'Titan’s orange haze from Voyager 2', voyagerCredit, nasaHistory,
    'Voyager 2 photographed Titan during its approach to Saturn in August 1981.')],
  'hyperion-voyager-2': [local('voyager-2-hyperion.jpg', 'Hyperion from Voyager 2', voyagerCredit, nasaHistory,
    'Voyager 2 photographed the irregular moon on August 24, 1981, from roughly 310,000 miles away.')],
  'iapetus-voyager-2': [local('voyager-2-iapetus.jpg', 'Iapetus from Voyager 2', voyagerCredit, nasaHistory,
    'Voyager 2 imaged the moon’s striking contrast on approach to Saturn in August 1981.')],
}

export function saturnEncounterImages(id: GiantPlanetTrackId): SaturnEncounterImage[] {
  const featured = featuredImages[id]
  if (featured) return featured
  if (id === 'saturn-voyager-1' || id === 'saturn-voyager-2') {
    const photo = voyagerPhoto(id === 'saturn-voyager-1' ? 'v1-saturn' : 'v2-saturn')!
    return [{ ...photo, description: photo.taken + ' · ' + photo.summary }]
  }
  if (id.endsWith('voyager-1')) return [voyagerOneMontage]
  if (id.endsWith('voyager-2')) return [voyagerTwoOverview]
  const moon = encounterCenter(id)
  return isSaturnMoonId(moon)
    ? [saturnPhoto(moon, 'Cassini image from its survey of this moon during the Saturn mission.')]
    : []
}

export const encounterNotes: Partial<Record<GiantPlanetTrackId, string>> = {
  'saturn-pioneer-11': 'Pioneer 11 crossed Saturn’s ring plane and revealed the narrow F ring beyond the A ring. The archived closest sample falls on September 1, 1979, inside the documented encounter window.',
  'titan-pioneer-11': 'Titan appeared as a hazy orange disk in Pioneer’s images. Voyager later studied the atmosphere in more detail.',
  'saturn-voyager-1': 'Voyager 1 resolved fine structure in the rings and observed dark spokes over the B ring. The archived closest sample is November 12, 1980, within the published Saturn encounter.',
  'saturn-voyager-2': 'The encounter sent Voyager 2 onward to Uranus, where it made the first spacecraft flyby in 1986. The archived closest sample is August 26, 1981, inside the documented encounter window.',
  'titan-voyager-1': 'The close pass probed Titan’s nitrogen-rich atmosphere. Haze hid its surface from Voyager’s cameras.',
  'saturn-cassini-insertion': 'Cassini fired its main engine to slow down enough for Saturn to capture it into orbit.',
  'saturn-cassini-finale': 'The final orbit ended on September 15, 2017, when Cassini entered Saturn’s atmosphere near 9.4° N, 53° W.',
  'saturn-cassini-first-dive': 'This was the first of 22 passes between Saturn and its innermost ring.',
  'phoebe-voyager-2': 'Voyager 2 obtained a distant view of Saturn’s outer moon as it departed the system.',
  'enceladus-cassini-e21': 'Cassini flew through the south-polar plume and sampled gas and ice with its mass spectrometer and dust analyzer.',
  'enceladus-cassini-e22': 'The final targeted encounter measured heat from the south polar terrain during winter darkness.',
  'dione-cassini-final': 'The radio science team used this final targeted pass to study Dione’s gravity and internal structure.',
  'hyperion-cassini-final': 'The final close pass returned more images of Hyperion’s deep, dark-floored craters.',
  'titan-cassini-t126': 'Titan’s gravity redirected Cassini into its Grand Finale orbits. Cassini’s radar also measured depths of small lakes.',
  'titan-cassini-goodbye': 'The last, distant Titan encounter lowered Cassini’s next approach to Saturn and put it on its final entry trajectory.',
  'titan-cassini': 'Cassini used its radar for a close look through Titan’s haze in October 2004.',
  'enceladus-cassini': 'The July 2005 pass helped establish that the moon was active. Later passes sampled ice and vapor escaping from its south polar fractures.',
  'mimas-cassini': 'This February 2010 encounter revealed the huge impact crater Herschel in detail.',
  'tethys-cassini': 'Images highlight the scale of Odysseus crater and the long Ithaca Chasma canyon.',
  'dione-cassini': 'Cassini saw that many of Dione’s bright markings trace ice cliffs along fractures.',
  'rhea-cassini': 'The close view revealed overlapping impact craters and smaller, brighter scars in Rhea’s icy crust.',
  'hyperion-cassini': 'Cassini resolved the moon’s sponge-like terrain and the dark material at the bottoms of its craters.',
  'iapetus-cassini': 'Cassini examined the sharp contrast between bright ice and dark terrain, and the ridge along the equator.',
  'phoebe-cassini': 'The encounter before orbit insertion revealed a heavily cratered surface with brighter material exposed beneath it.',
  'titan-huygens': 'Huygens descended by parachute and landed on January 14, 2005. It sent surface data back through Cassini for about 72 minutes.',
}
