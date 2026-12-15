import type { EncounterPhoto, OuterSystemEncounter, OuterSystemMission } from '../OuterSystemMissionCatalog'
import { plutoMoonIds } from '../../scene/bodies/plutoSystem'
import type { PlutoMoonId } from '../../scene/bodies/plutoSystem'

const nasa = 'https://science.nasa.gov/'
const moonSource = nasa + 'dwarf-planets/pluto/moons/'
const team = 'NASA / Johns Hopkins APL / SwRI'
export const plutoPhotoIds = [
  'pluto-true-color', 'pluto-best-close-up', 'pluto-glacier', 'pluto-mountains',
  'pluto-shoreline', 'pluto-snakeskin', 'pluto-canyons', 'pluto-wright-mons',
  'pluto-blue-sky', 'pluto-full-crescent', 'pluto-farewell',
]

function moonPhoto(id: string, title: string, caption: string, source: string): EncounterPhoto {
  return { file: 'pluto/' + id + '.webp', title, caption, source, credit: team }
}

export const plutoMoonPhotos: Record<PlutoMoonId, EncounterPhoto[]> = {
  charon: [
    moonPhoto('charon', 'Charon in enhanced color', 'Charon’s red polar cap sits above a long belt of fractured terrain. The smoother plains to the south look very different from the northern highlands.', nasa + 'resource/charon-in-enhanced-color/'),
    moonPhoto('charon-detail', 'Charon’s red pole', 'New Horizons combined a detailed LORRI image with Ralph color data to reveal the spread of reddish material across the north polar region.', nasa + 'blogs/new-horizons/2015/09/09/new-horizons-probes-the-mystery-of-charons-red-pole/'),
  ],
  styx: [moonPhoto('styx', 'A resolved view of Styx', 'New Horizons resolved the elongated outline of this tiny moon in its July 2015 encounter images.', moonSource + 'styx/')],
  nix: [moonPhoto('nix', 'New Horizons close-up of Nix', 'This view shows Nix’s irregular outline and craters. In color imagery, one large crater is associated with a reddish patch.', moonSource + 'nix/')],
  kerberos: [moonPhoto('kerberos', 'The two lobes of Kerberos', 'A processed New Horizons image reveals a large lobe attached to a smaller one.', moonSource + 'kerberos/')],
  hydra: [moonPhoto('hydra', 'Nix and Hydra from New Horizons', 'The Hydra view shows the irregular outline of Pluto’s outermost known moon beside an enhanced-color image of Nix.', moonSource + 'hydra/')],
}

export const plutoEncounters: OuterSystemEncounter[] = [
  { id: 'pluto-new-horizons', label: 'Pluto · July 14, 2015', note: 'New Horizons swept past Pluto and photographed the icy mountains around Sputnik Planitia. The archived closest sample is 11:48 UTC at about 13,682 km from Pluto’s center—distinct from Charon’s later 12:02 UTC pass.' },
  { id: 'pluto-new-horizons-charon', label: 'Charon flyby', note: 'The spacecraft mapped Charon’s reddish north polar cap, fractures, and broad icy plains. The archived closest sample is 12:02 UTC at about 29,434 km from Charon’s center, about 14 minutes after Pluto closest approach.' },
  { id: 'pluto-new-horizons-styx', label: 'Styx observation pass', note: 'LORRI resolved the shape of the innermost small moon. Styx, like Nix, Kerberos, and Hydra, orbits the Pluto–Charon barycenter in the scene’s PLU060 mean elements.' },
  { id: 'pluto-new-horizons-nix', label: 'Nix observation pass', note: 'New Horizons obtained the sharpest small-moon imagery at Nix, including a reddish region associated with a crater.' },
  { id: 'pluto-new-horizons-kerberos', label: 'Kerberos observation pass', note: 'Encounter images showed that Kerberos is bright and has a distinctive double-lobed shape.' },
  { id: 'pluto-new-horizons-hydra', label: 'Hydra observation pass', note: 'New Horizons photographed Hydra’s irregular outline and found evidence for water ice on its surface.' },
]

export const plutoMissions: OuterSystemMission[] = [
  { id: 'new-horizons', name: 'New Horizons', group: 'Orbit and flyby', period: '2015 Pluto encounter', agency: team,
    description: 'The only spacecraft to visit Pluto. Launched in 2006, New Horizons crossed the Pluto system on July 14, 2015 and observed all five moons. It later flew past the Kuiper Belt object Arrokoth.',
    source: nasa + 'mission/new-horizons/', moons: plutoMoonIds, galleryIds: ['pluto-family', 'pluto-and-charon', 'pluto-five', 'pluto-topography'] },
  { id: 'arrokoth', name: 'New Horizons · Arrokoth', group: 'Orbit and flyby', period: '2019 Kuiper Belt flyby', agency: team,
    description: 'On January 1, 2019, New Horizons flew past Arrokoth (2014 MU69), a bilobed Kuiper Belt contact binary about 1.6 billion km beyond Pluto. No Horizons trajectory track is archived in this viewer yet; the encounter is documented here with NASA imagery and mission records.',
    source: nasa + 'mission/new-horizons/new-horizons-legacy/', moons: [],
    photos: [{
      file: 'pluto/arrokoth.jpg',
      title: 'Arrokoth from New Horizons',
      caption: 'LORRI and color data show Arrokoth’s two lobes joined at a narrow neck. Closest approach was about 05:33 UTC on January 1, 2019.',
      credit: team,
      source: 'https://photojournal.jpl.nasa.gov/catalog/PIA23178',
    }] },
  { id: 'hubble', name: 'Hubble Space Telescope', group: 'Observatories', period: '1990s–2010s', agency: 'NASA / ESA',
    description: 'Hubble mapped broad changes across Pluto’s surface and discovered the four small moons. Nix and Hydra were found in 2005, Kerberos in 2011, and Styx in 2012.',
    source: 'https://esahubble.org/images/heic1212a/', moons: plutoMoonIds, galleryIds: ['pluto-hubble', 'pluto-hubble-moons'] },
  { id: 'webb', name: 'James Webb Space Telescope', group: 'Observatories', period: '2020s', agency: 'NASA / ESA / CSA',
    description: 'Webb detected carbon dioxide and hydrogen peroxide on Charon. Separate infrared measurements also tracked how Pluto and Charon radiate heat as they rotate.',
    source: 'https://www.swri.org/newsroom/press-releases/swri-led-team-discovers-carbon-dioxide-hydrogen-peroxide-pluto-s-moon-charon',
    moons: ['charon'], galleryIds: ['pluto-webb-spectrum'] },
  { id: 'pluto-350', name: 'Pluto 350', group: 'Concepts', period: '1989–1990 study', agency: 'NASA / JPL',
    description: 'An early study for a lightweight probe to fly past Pluto and Charon. It preceded the later fast-flyby studies.',
    source: 'https://www2.boulder.swri.edu/~throop/files/OTSP_NH.pdf#page=34', moons: ['charon'] },
  { id: 'pluto-fast-flyby', name: 'Pluto Fast Flyby', group: 'Concepts', period: '1990s study', agency: 'NASA / JPL',
    description: 'A proposed low-mass spacecraft would have made a fast reconnaissance pass through the Pluto–Charon system.',
    source: 'https://www2.boulder.swri.edu/~throop/files/OTSP_NH.pdf#page=34', moons: ['charon'] },
  { id: 'pluto-kuiper-express', name: 'Pluto-Kuiper Express', group: 'Concepts', period: 'Canceled in 2000', agency: 'NASA / JPL',
    description: 'This proposal would have sent a flyby spacecraft past Pluto and Charon and then onward into the Kuiper Belt.',
    source: 'https://nssdc.gsfc.nasa.gov/planetary/planets/plutopage.html', moons: ['charon'] },
  { id: 'persephone', name: 'Persephone', group: 'Concepts', period: 'Decadal survey study', agency: 'SwRI / Johns Hopkins APL',
    description: 'This proposed Pluto-system orbiter would study the moons, search for signs of an ocean inside Pluto, and later explore another Kuiper Belt object.',
    source: nasa + 'wp-content/uploads/2023/05/PlutoPersephoneStudy.pdf', moons: plutoMoonIds },
]

