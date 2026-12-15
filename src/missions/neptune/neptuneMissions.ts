import type { EncounterPhoto, OuterSystemEncounter, OuterSystemMission } from '../OuterSystemMissionCatalog'
import type { NeptuneMoonId } from '../../scene/bodies/neptuneSystem'

const nasa = 'https://science.nasa.gov/'
const jpl = 'NASA / JPL'
function voyager(id: string, title: string, caption: string, article: string): EncounterPhoto {
  return { file: 'neptune/' + id + '.webp', title, caption, credit: jpl, source: nasa + 'photojournal/' + article + '/' }
}

export const neptuneMoonPhotos: Record<NeptuneMoonId, EncounterPhoto[]> = {
  larissa: [
    { file: 'neptune/larissa-detail.webp', title: 'Two views of Larissa', credit: jpl,
      caption: 'Voyager 2 imaged Larissa’s irregular silhouette and cratered surface.',
      source: nasa + 'neptune/moons/larissa/' },
    voyager('larissa', 'Larissa near Neptune’s rings', 'A Voyager frame shows the moon then designated 1989 N2 alongside faint ring material.', 'neptune-rings-and-1989n2'),
  ],
  proteus: [
    voyager('proteus', 'Voyager’s view of Proteus', 'The large inner moon, designated 1989 N1 at discovery, shows an angular outline and a heavily cratered surface.', '1989n1'),
    voyager('proteus-craters', 'Crater detail on Proteus', 'An enhanced image shows the prominent impact basin and other scars Voyager resolved during the encounter.', '1989n1-surface-detail'),
  ],
  triton: [
    voyager('triton', 'Global color mosaic of Triton', 'Voyager frames show a bright south polar cap, darker streaks, and different kinds of icy terrain.', 'global-color-mosaic-of-triton'),
    voyager('triton-cantaloupe', 'Triton’s cantaloupe terrain', 'Closely spaced depressions give parts of Triton’s surface a distinctive pitted appearance.', 'tritons-cantaloupe-terrain'),
    voyager('triton-plume', 'A dark plume on Triton', 'Voyager stereo images show a narrow eruption rising nearly eight kilometers before the material spreads downwind.', 'tritons-dark-plume'),
    voyager('triton-eruption', 'A Triton eruption in three frames', 'These Voyager images, taken about 45 minutes apart, trace a dark cloud above the surface.', 'tritons-volcanic-plumes'),
    voyager('triton-plains', 'Triton’s volcanic plains', 'Smooth plains and irregular markings show the range of surfaces Voyager photographed.', 'tritons-volcanic-plains'),
    voyager('triton-limb', 'Haze above Triton’s limb', 'Voyager’s oblique view emphasizes thin features above the icy moon.', 'limb-clouds-over-triton'),
    voyager('triton-crescent', 'Voyager’s parting view of Triton', 'A narrow sunlit crescent remained in view after Voyager passed the moon.', 'voyagers-parting-shot-of-triton'),
  ],
  nereid: [voyager('nereid', 'Voyager’s distant view of Nereid', 'This distant image provides a glimpse of Nereid, whose surface has never been imaged in close detail.', 'nereid')],
}

export const neptuneVoyagerGallery = [
  voyager('inner-moons', 'Three new inner moons', 'Voyager 2 approach imagery revealed small satellites close to Neptune that were difficult to distinguish from Earth.', 'neptune-three-new-satellites'),
]

export const neptuneEncounters: OuterSystemEncounter[] = [
  { id: 'neptune-voyager-2', label: 'Neptune · August 25, 1989', note: 'Voyager flew above Neptune’s north pole, photographed storms and faint rings, and discovered six moons before heading toward Triton. The archived closest sample is 04:00 UTC at about 29,824 km from Neptune’s center. The Great Dark Spot sat near 20° S in August 1989 approach imagery.' },
  { id: 'neptune-voyager-2-triton', label: 'Triton close flyby', note: 'The final close encounter of Voyager’s planetary tour revealed a thin nitrogen atmosphere, varied icy terrain, and active geyser-like plumes. Triton’s orbit is retrograde (inclination 157.3°). The archived closest sample is 09:10 UTC at about 39,735 km from Triton’s center.' },
  { id: 'neptune-voyager-2-larissa', label: 'Larissa encounter', note: 'Voyager recovered the moon previously inferred from an occultation and obtained images of its irregular shape.' },
  { id: 'neptune-voyager-2-proteus', label: 'Proteus encounter', note: 'Voyager discovered the largest inner moon and gathered images that reveal its dark, angular body and large impact basin.' },
  { id: 'neptune-voyager-2-nereid', label: 'Distant pass by Nereid', note: 'Voyager imaged Nereid from several million kilometers away during the Neptune encounter.' },
]

export const neptuneMissions: OuterSystemMission[] = [
  { id: 'voyager-2', group: 'Orbit and flyby', name: 'Voyager 2', period: '1989', agency: 'NASA / JPL',
    description: 'The only spacecraft to visit Neptune. Its final planetary flyby gave us the first close views of Neptune, its rings, and Triton.',
    source: nasa + 'gallery/voyager-at-neptune/', moons: ['larissa', 'proteus', 'triton', 'nereid'] },
  { id: 'webb', group: 'Observatories', name: 'James Webb Space Telescope', period: '2022–present', agency: 'NASA / ESA / CSA',
    description: 'Webb resolved Neptune’s dust bands and narrow rings in infrared. Its spectroscopy later confirmed auroras at midlatitudes.',
    source: nasa + 'missions/webb/nasas-webb-captures-neptunes-auroras-for-first-time/', moons: ['larissa', 'proteus', 'triton'],
    galleryIds: ['neptune-webb-rings', 'neptune-auroras'] },
  { id: 'hubble', group: 'Observatories', name: 'Hubble Space Telescope', period: '1990s–present', agency: 'NASA / ESA',
    description: 'Hubble followed Neptune’s changing storms and observed its inner moons. The small moon Hippocamp was discovered in Hubble’s archival images.',
    source: nasa + 'resource/neptunes-moon-hippocamp/', moons: ['larissa', 'proteus', 'triton'],
    galleryIds: ['neptune-hubble-dark-spot', 'neptune-hubble-view', 'neptune-hippocamp', 'neptune-anniversary'] },
  { id: 'cassini', group: 'Observatories', name: 'Cassini', period: '2017 image', agency: 'NASA / ESA / ASI',
    description: 'From Saturn orbit, Cassini photographed Neptune from about 4.38 billion km away. A magnified view also shows Triton as a point of light.',
    source: nasa + 'missions/cassini/neptune-from-saturn/', moons: ['triton'], galleryIds: ['neptune-cassini'] },
  { id: 'new-horizons', group: 'Observatories', name: 'New Horizons', period: '2010 image', agency: 'NASA / Johns Hopkins APL / SwRI',
    description: 'New Horizons imaged Neptune from 23.2 astronomical units away while testing its LORRI navigation camera on the cruise to Pluto.',
    source: nasa + 'photojournal/in-tune-with-neptune/', moons: [], galleryIds: ['neptune-new-horizons'] },
  { id: 'neptune-odyssey', group: 'Concepts', name: 'Neptune Odyssey', period: 'Mission study', agency: 'NASA-funded decadal survey study',
    description: 'The study proposes a Neptune orbiter and an atmospheric entry probe, with repeated flybys of Triton.',
    source: nasa + 'wp-content/uploads/2023/05/NeptuneOdyssey.pdf', moons: ['triton'] },
  { id: 'trident', group: 'Concepts', name: 'Trident', period: 'Discovery proposal', agency: 'NASA / JPL proposal team',
    description: 'A proposed Triton flyby would have searched for an ocean and mapped terrain missed by Voyager. Trident reached the Discovery study phase in 2020 and its proposal ended in 2021.',
    source: 'https://ntrs.nasa.gov/citations/20230007022', moons: ['triton'],
    photos: [{ file: 'neptune/trident.webp', title: 'Trident at Triton', credit: 'NASA / JPL-Caltech',
      caption: 'Artist’s concept of the proposed Trident encounter.',
      source: nasa + 'photojournal/trident-exploring-the-mysteries-of-triton/' }] },
  { id: 'triton-ocean-world-surveyor', group: 'Concepts', name: 'Triton Ocean World Surveyor', period: 'Mission study', agency: 'NASA-funded decadal survey study',
    description: 'A proposed Neptune orbiter would use repeated Triton encounters to investigate its interior, its surface–atmosphere interactions, and evidence for a subsurface ocean.',
    source: nasa + 'wp-content/uploads/2023/10/t-ows-triton-ocean-worlds-surveyor.pdf', moons: ['triton'] },
]
