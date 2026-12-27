import { smallBodyDwarfEvents, smallBodyDwarfIds, smallBodyDwarfs } from './smallBodyDwarfs'
import { smallBodyObjectEvents, smallBodyObjectIds, smallBodyObjects } from './smallBodyObjects'

/**
 * The comet and asteroid missions: who flew, what they visited, and the dated milestones the viewer can jump to.
 * Positions come from JPL Horizons (see smallBodyTrajectory.ts); every date below is UTC.
 *
 * A date with no published hour is placed at 12:00 UTC and marked `dateOnly`. Hours that come from the Horizons
 * trajectory (planetary flybys and the planned Lucy encounters) are the sampled closest approach, to the minute.
 */
export const smallBodyMissionIds = [
  'galileo', 'deep-space-1', 'near-shoemaker', 'stardust', 'deep-impact', 'rosetta', 'hayabusa', 'dawn',
  'hayabusa2', 'osiris-rex', 'lucy', 'dart', 'psyche', 'hera', 'new-horizons',
  ...smallBodyObjectIds, ...smallBodyDwarfIds,
] as const
export type SmallBodyMissionId = typeof smallBodyMissionIds[number]
export const isSmallBodyMissionId = (id: string): id is SmallBodyMissionId => (smallBodyMissionIds as readonly string[]).includes(id)

/** What the camera frames for a milestone: the spacecraft, its target, both, or the spacecraft (or the target, with no spacecraft) with a planet or the Sun. */
export type SmallBodyFrame = 'both' | 'craft' | 'target' | 'earth' | 'venus' | 'mars' | 'jupiter' | 'sun'

export type SmallBodyEvent = {
  id: string
  mission: SmallBodyMissionId
  title: string
  epoch: number
  dateOnly?: boolean
  /** True when the milestone has not happened yet at the time this was written. */
  planned?: boolean
  /** The target this milestone is about, matching a key in the mission's targets. */
  target?: string
  frame: SmallBodyFrame
  summary: string
  /** Photos and videos from the mission's media list that show this moment. */
  media?: string[]
  source: string
}

export type SmallBodyTarget = {
  key: string
  name: string
  kind: 'comet' | 'asteroid' | 'dwarf' | 'moon'
  blurb: string
  /** Published size in kilometers (two or three axes), for a target the Small-Body Database has no size for. */
  extentKm?: [number, number] | [number, number, number]
  /** Published values the Small-Body Database lacks, in its own keys (diameter, albedo, rot_per), each with units. They never replace its values. */
  published?: Record<string, string>
  /** Extra facts from the literature, shown with the SBDB ones: mass, moons, surface. */
  facts?: { label: string; value: string }[]
  /** Surface color as red, green and blue from 0 to 1, for a body with no shape model whose true color is known. */
  tint?: [number, number, number]
}

export type SmallBodyMission = {
  id: SmallBodyMissionId
  name: string
  agency: string
  kind: 'comet' | 'asteroid' | 'both' | 'dwarf'
  years: string
  status: 'ended' | 'active'
  color: string
  /** JPL Horizons object id of the spacecraft. A famous object has none. */
  horizons: number | null
  /** True for a famous comet or asteroid with no spacecraft of ours: its page has a target only, and gency says who found it. */
  object?: boolean
  tagline: string
  intro: string[]
  targets: SmallBodyTarget[]
  notes: string[]
  sources: { label: string; url: string }[]
}

const at = (text: string) => Date.parse(text + 'Z')
const noon = (day: string) => at(day + 'T12:00')

export const horizonsSource = 'https://ssd.jpl.nasa.gov/horizons/'
export const sbdbSource = (designation: string) => 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=' + encodeURIComponent(designation)
const horizonsNote = ' The position comes from the JPL Horizons trajectory.'

const craftMissions: SmallBodyMission[] = [
  {
    id: 'galileo', name: 'Galileo', agency: 'NASA', kind: 'asteroid', years: '1989–2003', status: 'ended', color: '#d9a05b', horizons: -77,
    tagline: 'First close-up asteroids',
    intro: [
      'Galileo was built to orbit Jupiter, but its roundabout route to get there passed through the asteroid belt twice. On October 29, 1991 it flew about 1,600 km from Gaspra, the first close look at an asteroid. On August 28, 1993 it passed Ida, and its pictures later revealed a small moon, Dactyl, the first moon known to circle an asteroid.',
      'This page covers those asteroid flybys and the gravity assists that set them up. The Jupiter orbiter and atmospheric probe are told in the Jupiter missions.',
    ],
    targets: [
      { key: 'gaspra', name: '951 Gaspra', kind: 'asteroid', blurb: 'A small, irregular stony asteroid in the inner main belt.' },
      { key: 'ida', name: '243 Ida', kind: 'asteroid', blurb: 'An elongated main-belt asteroid with a small moon, Dactyl.' },
    ],
    notes: [
      'Galileo’s main antenna never opened fully, so the asteroid pictures were sent home slowly through a small backup antenna.',
      'Dactyl was spotted in Galileo’s Ida pictures in February 1994, months after the flyby, when the data were examined closely.',
      'The mission ended on September 21, 2003, when Galileo was sent into Jupiter’s atmosphere to protect the moon Europa from contamination.',
    ],
    sources: [
      { label: 'NASA Galileo mission page', url: 'https://science.nasa.gov/mission/galileo/' },
      { label: 'Wikipedia · Galileo (spacecraft)', url: 'https://en.wikipedia.org/wiki/Galileo_(spacecraft)' },
    ],
  },
  {
    id: 'deep-space-1', name: 'Deep Space 1', agency: 'NASA', kind: 'both', years: '1998–2001', status: 'ended', color: '#7fd1ff', horizons: -30,
    tagline: 'Braille and Comet Borrelly',
    intro: [
      'Deep Space 1 was a technology test flight. It proved an ion engine as a main propulsion system and a navigation system that steered the spacecraft without help from the ground, then used them to fly past two small bodies.',
      'In July 1999 it passed asteroid Braille at about 26 km. In September 2001 it flew within about 2,170 km of Comet Borrelly and returned the sharpest pictures of a comet nucleus up to that time.',
    ],
    targets: [
      { key: 'braille', name: '9969 Braille', kind: 'asteroid', blurb: 'A small, odd-shaped near-Earth asteroid. Its pictures were poor because the camera had trouble tracking it.' },
      { key: 'borrelly', name: '19P/Borrelly', kind: 'comet', blurb: 'A Jupiter-family comet. Its dark, elongated nucleus was shooting out jets of dust and gas when Deep Space 1 passed.' },
    ],
    notes: [
      'Deep Space 1 tested twelve new technologies in all, including its ion engine, which pushes with a thin stream of charged xenon gas.',
      'The Borrelly flyby was a rescue: the spacecraft’s star tracker had failed in 2000, so engineers rewrote its software to use the science camera to find its way.',
    ],
    sources: [
      { label: 'Wikipedia · Deep Space 1', url: 'https://en.wikipedia.org/wiki/Deep_Space_1' },
      { label: 'NASA · Comet Borrelly', url: 'https://science.nasa.gov/solar-system/comets/19p-borrelly/' },
    ],
  },
  {
    id: 'near-shoemaker', name: 'NEAR Shoemaker', agency: 'NASA', kind: 'asteroid', years: '1996–2001', status: 'ended', color: '#d69a6a', horizons: -93,
    tagline: 'First to orbit and land on an asteroid',
    intro: [
      'The Near Earth Asteroid Rendezvous mission flew past Mathilde in 1997, then went on to Eros, a potato-shaped asteroid about 34 km long that crosses the orbit of Mars. A failed engine burn in December 1998 left it flying past Eros instead of stopping, but it came back and entered orbit on February 14, 2000, the first spacecraft to orbit an asteroid.',
      'After a year of mapping, NASA took a chance and landed it. On February 12, 2001 NEAR touched down on Eros, the first landing on an asteroid, even though the spacecraft had not been designed for it. It kept sending signals from the surface for about two weeks.',
    ],
    targets: [
      { key: 'mathilde', name: '253 Mathilde', kind: 'asteroid', blurb: 'A very dark, carbon-rich main-belt asteroid with huge craters.' },
      { key: 'eros', name: '433 Eros', kind: 'asteroid', blurb: 'The first near-Earth asteroid to be found, in 1898, and the first to be orbited by a spacecraft.' },
    ],
    notes: [
      'The spacecraft was renamed NEAR Shoemaker in 2000 for the planetary geologist Eugene Shoemaker.',
      'NEAR’s pictures from the last few kilometers above Eros showed boulders and a smooth, dusty "pond" in the craters.',
    ],
    sources: [
      { label: 'Wikipedia · NEAR Shoemaker', url: 'https://en.wikipedia.org/wiki/NEAR_Shoemaker' },
      { label: 'JHU APL · NEAR', url: 'https://near.jhuapl.edu/' },
    ],
  },
  {
    id: 'stardust', name: 'Stardust', agency: 'NASA', kind: 'both', years: '1999–2011', status: 'ended', color: '#ffd76a', horizons: -29,
    tagline: 'First comet sample returned to Earth',
    intro: [
      'Stardust flew through the cloud of dust around Comet Wild 2 on January 2, 2004, catching particles in a collector of aerogel, a glassy foam that slows grains without destroying them. On January 15, 2006 its sample capsule parachuted into the Utah desert, the first return of material from a comet.',
      'The spacecraft itself flew on. Renamed Stardust-NExT, it visited Comet Tempel 1 on February 15, 2011 and photographed the crater that Deep Impact had made there six years before.',
    ],
    targets: [
      { key: 'annefrank', name: '5535 Annefrank', kind: 'asteroid', blurb: 'A small main-belt asteroid that Stardust used as a practice target on the way to its comet.' },
      { key: 'wild2', name: '81P/Wild 2', kind: 'comet', blurb: 'A comet that was thrown into the inner solar system by Jupiter in 1974, so its surface is still fresh.' },
      { key: 'tempel1', name: '9P/Tempel 1', kind: 'comet', blurb: 'The comet Deep Impact hit in 2005. Stardust-NExT saw the changes since.' },
    ],
    notes: [
      'Stardust’s collector also had a second side that faced the other way to catch dust drifting in from outside the solar system.',
      'The capsule landed at the Utah Test and Training Range. Its samples are studied in laboratories around the world.',
    ],
    sources: [
      { label: 'NASA Stardust mission page', url: 'https://science.nasa.gov/mission/stardust/' },
      { label: 'Wikipedia · Stardust (spacecraft)', url: 'https://en.wikipedia.org/wiki/Stardust_(spacecraft)' },
    ],
  },
  {
    id: 'deep-impact', name: 'Deep Impact / EPOXI', agency: 'NASA', kind: 'comet', years: '2005–2013', status: 'ended', color: '#9be08a', horizons: -140,
    tagline: 'An impactor hits Comet Tempel 1',
    intro: [
      'On July 4, 2005, Deep Impact released a 370 kg copper impactor that struck Comet Tempel 1 at about 10 km/s while the main spacecraft watched from about 500 km away. The impact threw up a plume of fine dust and showed that the nucleus is a loose, porous mix of ice and dust.',
      'The flyby spacecraft then got a second mission, EPOXI. On November 4, 2010 it passed within about 700 km of Comet Hartley 2, photographing jets of dust and ice from a small, peanut-shaped nucleus.',
    ],
    targets: [
      { key: 'tempel1', name: '9P/Tempel 1', kind: 'comet', blurb: 'A Jupiter-family comet that goes around the Sun every 5.6 years.' },
      { key: 'hartley2', name: '103P/Hartley 2', kind: 'comet', blurb: 'A small, active comet whose jets are powered by carbon dioxide ice.' },
    ],
    notes: [
      'The impact made a bright flash that was seen by telescopes on and around Earth, including Hubble. A crater about 150 m wide was later photographed by Stardust-NExT.',
      'Contact with the spacecraft was lost in August 2013 and NASA ended the mission the following month.',
    ],
    sources: [
      { label: 'NASA Deep Impact mission page', url: 'https://science.nasa.gov/mission/deep-impact/' },
      { label: 'Wikipedia · Deep Impact (spacecraft)', url: 'https://en.wikipedia.org/wiki/Deep_Impact_(spacecraft)' },
    ],
  },
  {
    id: 'rosetta', name: 'Rosetta and Philae', agency: 'ESA', kind: 'both', years: '2004–2016', status: 'ended', color: '#ff9f7a', horizons: -226,
    tagline: 'Orbited a comet and landed on it',
    intro: [
      'Rosetta was the first spacecraft to orbit a comet nucleus and the first to deliver a lander to one. It took ten years to get there, passing Earth three times and Mars once, and flew past two asteroids, Steins in 2008 and Lutetia in 2010.',
      'It arrived at Comet 67P/Churyumov-Gerasimenko in August 2014. On November 12, 2014 the lander Philae touched down on the comet, bounced twice, and came to rest in the shade of a cliff. Rosetta followed the comet through its closest approach to the Sun in August 2015, then landed on it on September 30, 2016.',
    ],
    targets: [
      { key: 'steins', name: '2867 Šteins', kind: 'asteroid', blurb: 'A small, diamond-shaped asteroid with a large crater.' },
      { key: 'lutetia', name: '21 Lutetia', kind: 'asteroid', blurb: 'A large, ancient asteroid, heavily cratered and covered with a thick layer of dust.' },
      { key: '67p', name: '67P/Churyumov-Gerasimenko', kind: 'comet', blurb: 'A comet that looks like a rubber duck: two lobes joined by a neck, about 4 km across overall.' },
    ],
    notes: [
      'Philae’s harpoons did not fire and its thruster failed, so it rebounded about 1 km across the comet before settling. It ran on battery for about 60 hours and woke up briefly in June 2015.',
      'Rosetta’s last pictures came from about 20 m above the surface. Both spacecraft stayed on the comet.',
      'The comet’s position here is from a Horizons orbit solution fitted to the 2015 appearance, so it can be a few hundred kilometers off compared with the spacecraft’s own measurements.',
    ],
    sources: [
      { label: 'ESA Rosetta', url: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
      { label: 'ESA · Philae touchdown timeline', url: 'https://sci.esa.int/web/rosetta/-/philae-touchdown-sites-in-context' },
      { label: 'NASA · Rosetta and Philae', url: 'https://science.nasa.gov/mission/rosetta/' },
    ],
  },
  {
    id: 'hayabusa', name: 'Hayabusa', agency: 'JAXA', kind: 'asteroid', years: '2003–2010', status: 'ended', color: '#ff8fa3', horizons: -130,
    tagline: 'First asteroid sample returned',
    intro: [
      'Hayabusa ("peregrine falcon") reached the small asteroid Itokawa in September 2005 and touched down on it twice that November. Its sampling device did not fire as planned, but dust from the surface still got into the sample chamber.',
      'After engine failures and a lost-contact scare, Hayabusa made it home. On June 13, 2010 its capsule landed in the Australian outback while the spacecraft burned up above it. The grains from Itokawa were the first material ever brought back from an asteroid.',
    ],
    targets: [
      { key: 'itokawa', name: '25143 Itokawa', kind: 'asteroid', blurb: 'A tiny, peanut-shaped rubble pile, named for the Japanese rocket pioneer Hideo Itokawa.' },
    ],
    notes: [
      'Hayabusa carried a small hopping robot, MINERVA, but it was released at the wrong moment and drifted away.',
      'Over 1,500 grains from Itokawa were confirmed in the capsule, most of them under a tenth of a millimeter across.',
      'Horizons has this spacecraft only for its return cruise (2009–2010), so for the 2005 events the viewer frames Itokawa alone.',
    ],
    sources: [
      { label: 'JAXA Hayabusa', url: 'https://global.jaxa.jp/projects/sat/muses_c/' },
      { label: 'Wikipedia · Hayabusa', url: 'https://en.wikipedia.org/wiki/Hayabusa' },
    ],
  },
  {
    id: 'dawn', name: 'Dawn', agency: 'NASA', kind: 'asteroid', years: '2007–2018', status: 'ended', color: '#b5a6ff', horizons: -203,
    tagline: 'Orbited Vesta and Ceres',
    intro: [
      'Dawn was the first spacecraft to orbit two different bodies beyond the Earth and Moon. It circled Vesta, a large, rocky asteroid, from July 2011 to September 2012, and then Ceres, the largest object in the asteroid belt, from March 2015 until its fuel ran out in 2018.',
      'It used ion engines to do what a chemical rocket could not: leave one orbit and settle into another. At Ceres it found the bright salt deposits in Occator Crater and strong signs of a briny layer beneath the surface.',
    ],
    targets: [
      { key: 'vesta', name: '4 Vesta', kind: 'asteroid', blurb: 'A differentiated, rocky world with a giant crater at its south pole. Many meteorites on Earth come from it.' },
      { key: 'ceres', name: '1 Ceres', kind: 'asteroid', blurb: 'A dwarf planet about 940 km across. Dawn found clay minerals, ammonia compounds, and bright salt deposits.' },
    ],
    notes: [
      'Dawn’s final orbit around Ceres took it as low as about 35 km above the surface.',
      'After its last contact, NASA left Dawn in orbit around Ceres, where it is expected to stay for at least 20 years.',
    ],
    sources: [
      { label: 'NASA Dawn mission page', url: 'https://science.nasa.gov/mission/dawn/' },
      { label: 'Wikipedia · Dawn (spacecraft)', url: 'https://en.wikipedia.org/wiki/Dawn_(spacecraft)' },
    ],
  },
  {
    id: 'hayabusa2', name: 'Hayabusa2', agency: 'JAXA', kind: 'asteroid', years: '2014–', status: 'active', color: '#ff6f91', horizons: -37,
    tagline: 'Samples from Ryugu, then a fast flyby',
    intro: [
      'Hayabusa2 reached the diamond-shaped asteroid Ryugu in June 2018 and stayed for a year and a half. It sent down rovers and landers, fired a copper projectile to dig a crater, and touched down twice to gather samples, once from the surface and once from material blasted out of the crater.',
      'The capsule returned about 5.4 g of Ryugu to Earth in December 2020, rich in carbon and water-bearing minerals. The spacecraft then flew on. On July 5, 2026 it passed asteroid Torifune at about 5.3 km/s, closer than any asteroid flyby before it.',
    ],
    targets: [
      { key: 'ryugu', name: '162173 Ryugu', kind: 'asteroid', blurb: 'A dark, carbon-rich rubble pile, shaped like a spinning top.' },
      { key: 'torifune', name: '98943 Torifune', kind: 'asteroid', blurb: 'A small, elongated near-Earth asteroid visited on the extended mission. JAXA gives its size as about 840 m by 340 m.', extentKm: [0.84, 0.34] },
    ],
    notes: [
      'The Ryugu samples include amino acids, which are building blocks of proteins.',
      'JAXA said the Torifune flyby passed about 744 m from the center of the asteroid, about 400 m above its surface.',
      'In August 2026 the ion engines began to misfire. JAXA dropped the planned rendezvous with asteroid 1998 KY26 and chose a flyby of asteroid 2015 BM510 in April 2028 instead.',
    ],
    sources: [
      { label: 'JAXA Hayabusa2 project', url: 'https://www.hayabusa2.jaxa.jp/en/' },
      { label: 'JAXA · MINERVA-II1 landing', url: 'https://www.hayabusa2.jaxa.jp/en/topics/20180922e/' },
      { label: 'JAXA · MASCOT separation', url: 'https://www.hayabusa2.jaxa.jp/en/topics/20181005e_MSC_ONC/' },
      { label: 'JAXA · MINERVA-II2 results', url: 'https://www.hayabusa2.jaxa.jp/en/enjoy/material/press/Hayabusa2_Press_20191028_verP_en2.pdf' },
      { label: 'JAXA · Torifune flyby results', url: 'https://www.hayabusa2.jaxa.jp/en/enjoy/material/press/Hayabusa2_Press_20260706_rev_en.pdf' },
    ],
  },
  {
    id: 'osiris-rex', name: 'OSIRIS-REx / OSIRIS-APEX', agency: 'NASA', kind: 'asteroid', years: '2016–', status: 'active', color: '#ffb54a', horizons: -64,
    tagline: 'Sample from Bennu, then on to Apophis',
    intro: [
      'OSIRIS-REx arrived at the near-Earth asteroid Bennu in December 2018 and went into orbit around it, the smallest body a spacecraft had ever orbited. On October 20, 2020 it reached out with a sampling arm and touched the surface at a site named Nightingale for about 6 seconds, taking in far more material than planned.',
      'The capsule landed in the Utah desert on September 24, 2023 with 121.6 g of Bennu. The spacecraft, renamed OSIRIS-APEX, now heads for Apophis, an asteroid that will pass closer to Earth than our communications satellites on April 13, 2029.',
    ],
    targets: [
      { key: 'bennu', name: '101955 Bennu', kind: 'asteroid', blurb: 'A dark, carbon-rich rubble pile shaped like a spinning top, a fragment of an older asteroid.' },
      { key: 'apophis', name: '99942 Apophis', kind: 'asteroid', blurb: 'A stony asteroid about 340 m across that will pass Earth at about 32,000 km in 2029.' },
    ],
    notes: [
      'The sample head sank into Bennu’s surface, which is far looser than expected, and some rocks held the collector lid open. Material began to leak, so the team stowed the sample early.',
      'The Apophis part of the trajectory is a plan. It is based on the Horizons trajectory and will change as maneuvers are made.',
    ],
    sources: [
      { label: 'NASA OSIRIS-REx mission page', url: 'https://science.nasa.gov/mission/osiris-rex/' },
      { label: 'Wikipedia · OSIRIS-REx', url: 'https://en.wikipedia.org/wiki/OSIRIS-REx' },
    ],
  },
  {
    id: 'lucy', name: 'Lucy', agency: 'NASA', kind: 'asteroid', years: '2021–2033', status: 'active', color: '#e6c36a', horizons: -49,
    tagline: 'A tour of the Trojan asteroids',
    intro: [
      'Lucy is the first mission to the Trojan asteroids, two swarms of ancient bodies that share Jupiter’s orbit. It will visit eleven asteroids over twelve years, more than any other single mission, using Earth for gravity assists to reach them.',
      'On the way it has already flown past Dinkinesh, a tiny main-belt asteroid that turned out to have a two-lobed moon called Selam, and Donaldjohanson, named for the discoverer of the "Lucy" fossil that gave the mission its name. Its first Trojan, Eurybates, is due in August 2027.',
    ],
    targets: [
      { key: 'dinkinesh', name: '152830 Dinkinesh', kind: 'asteroid', blurb: 'A small main-belt asteroid. Its moon Selam is a contact binary, two lobes stuck together.' },
      { key: 'donaldjohanson', name: '52246 Donaldjohanson', kind: 'asteroid', blurb: 'A narrow, elongated main-belt asteroid, about 8 km long, that is a fragment of a larger body.' },
      { key: 'eurybates', name: '3548 Eurybates', kind: 'asteroid', blurb: 'The largest member of a family of fragments from an ancient collision. It has a small moon, Queta.' },
      { key: 'polymele', name: '15094 Polymele', kind: 'asteroid', blurb: 'A small Trojan that has a tiny moon.' },
      { key: 'leucus', name: '11351 Leucus', kind: 'asteroid', blurb: 'A dark, elongated Trojan that spins unusually slowly.' },
      { key: 'orus', name: '21900 Orus', kind: 'asteroid', blurb: 'A dark Trojan in the same swarm as Eurybates, visited late in Lucy’s first pass through the Trojans.' },
      { key: 'patroclus', name: '617 Patroclus', kind: 'asteroid', blurb: 'A binary Trojan with a companion, Menoetius, of nearly the same size.' },
    ],
    notes: [
      'Lucy carries a plaque with messages from authors, musicians, and scientists, and the lyrics of "Lucy in the Sky with Diamonds" by the Beatles. The mission’s name nods to both.',
      'The encounters after 2025 are planned. Hours for them are from the Horizons trajectory; NASA’s published schedules can differ by tens of minutes.',
      'The Horizons trajectory for 2033 places Lucy about 170,000 km from Patroclus at its closest, which shows how far in the future that plan is. The scene shows the asteroid alone for that milestone.',
    ],
    sources: [
      { label: 'NASA Lucy mission page', url: 'https://science.nasa.gov/mission/lucy/' },
      { label: 'SwRI · Lucy mission', url: 'https://lucy.swri.edu/' },
    ],
  },
  {
    id: 'dart', name: 'DART', agency: 'NASA', kind: 'asteroid', years: '2021–2022', status: 'ended', color: '#ff7a59', horizons: -135,
    tagline: 'First test of deflecting an asteroid',
    intro: [
      'The Double Asteroid Redirection Test was the first time humans changed the motion of a natural object in space. On September 26, 2022 the 570 kg spacecraft flew into Dimorphos, a 160 m moonlet orbiting the asteroid Didymos, at about 22,500 km/h.',
      'The impact shortened Dimorphos’s 11 h 55 min orbit by 32 minutes, far more than the 73 seconds NASA had set as the goal. The test showed that a kinetic impactor can move an asteroid, which is one way to defend Earth from one.',
    ],
    targets: [
      { key: 'didymos', name: '65803 Didymos', kind: 'asteroid', blurb: 'A near-Earth asteroid about 780 m across, with a small moon, Dimorphos.' },
    ],
    notes: [
      'The Italian cubesat LICIACube separated from DART 15 days before the impact and photographed the plume of debris.',
      'DART’s only instrument, the DRACO camera, sent pictures until the last few seconds. The trajectory here ends at the impact.',
      'Dimorphos orbits Didymos at about 1.2 km, too close to tell apart at this scale.',
    ],
    sources: [
      { label: 'NASA DART mission page', url: 'https://science.nasa.gov/mission/dart/' },
      { label: 'Wikipedia · Double Asteroid Redirection Test', url: 'https://en.wikipedia.org/wiki/Double_Asteroid_Redirection_Test' },
    ],
  },
  {
    id: 'psyche', name: 'Psyche', agency: 'NASA', kind: 'asteroid', years: '2023–', status: 'active', color: '#c2c8d6', horizons: -255,
    tagline: 'Headed for a metal-rich asteroid',
    intro: [
      'Psyche is on its way to 16 Psyche, a main-belt asteroid about 220 km across that is rich in metal and may be the exposed core of a planet that never finished forming. Launched on October 13, 2023, it flew past Mars for a gravity assist in May 2026.',
      'It will enter orbit around Psyche in August 2029 and spend about two years mapping it. Its path is a Horizons prediction and changes whenever the spacecraft maneuvers.',
    ],
    targets: [
      { key: 'psyche', name: '16 Psyche', kind: 'asteroid', blurb: 'One of the largest asteroids in the belt. Radar and its brightness suggest a surface rich in iron and nickel.' },
    ],
    notes: [
      'Psyche uses solar-powered Hall-effect thrusters that push with xenon gas, and tests a laser communications system, Deep Space Optical Communications.',
      'The Horizons data for this spacecraft end in February 2029, six months before arrival. The arrival milestone shows the asteroid alone.',
    ],
    sources: [
      { label: 'NASA Psyche mission page', url: 'https://science.nasa.gov/mission/psyche/' },
      { label: 'Wikipedia · Psyche (spacecraft)', url: 'https://en.wikipedia.org/wiki/Psyche_(spacecraft)' },
    ],
  },
  {
    id: 'hera', name: 'Hera', agency: 'ESA', kind: 'asteroid', years: '2024–', status: 'active', color: '#6fd6c4', horizons: -91,
    tagline: 'Inspecting the DART crater',
    intro: [
      'Hera is the European follow-up to DART. It was launched on October 7, 2024 to study Didymos and Dimorphos up close, and to measure exactly how much the DART impact changed Dimorphos, including the size and shape of the crater.',
      'It reached the asteroids in late 2026 and, in December, moved to within about 13–25 km of them to begin a detailed survey. In January 2027 it is planned to release two cubesats: Juventas, which will sound the interior of Dimorphos with radar and later attempt a landing, and Milani, which will map surface materials and dust.',
      'ESA later approved an extended mission. After the Didymos work, Hera is planned to cruise for 11 months and fly past the 12 km asteroid Benguella on May 8, 2028, then return to Didymos and Dimorphos at the end of that year.',
    ],
    targets: [
      { key: 'didymos', name: '65803 Didymos', kind: 'asteroid', blurb: 'The main body of the system DART hit in 2022, about 780 m across, with Dimorphos at about 1.2 km.' },
    ],
    notes: [
      'On the way, Hera flew past Mars on March 12, 2025 and photographed its small moon Deimos.',
      'Juventas is planned for release on January 16, 2027. It will fly a nominal 2 km from the asteroids, use low-frequency radar to probe an asteroid interior for the first time, and later attempt a landing on Dimorphos.',
      'Milani is planned for release two weeks after Juventas. It will prospect asteroid materials and surrounding dust, flying a planned 3.3 km away.',
      'The current six-month exploration is scheduled to conclude in June 2027. The extension then includes further proximity work until September, an 11-month cruise, a one-day flyby of Benguella on May 8, 2028, and a return to Didymos and Dimorphos at the end of 2028.',
      'Any Hera trajectory beyond the present is a prediction and changes with each maneuver.',
    ],
    sources: [
      { label: 'ESA Hera', url: 'https://www.esa.int/Space_Safety/Hera' },
      { label: 'ESA · Hera’s CubeSats', url: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-s-cubesats' },
      { label: 'ESA · Hera asteroid mission versus boulders', url: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-asteroid-mission-versus-boulders-what-next' },
      { label: 'ESA · Hera closes in on worldlet in motion', url: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-closes-in-on-worldlet-in-motion' },
      { label: 'ESA · Extended Hera mission', url: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/extended-hera-mission-will-go-on-to-unknown-asteroid' },
    ],
  },
  {
    id: 'new-horizons', name: 'New Horizons at Arrokoth', agency: 'NASA', kind: 'asteroid', years: '2018–2019', status: 'active', color: '#c58bff', horizons: -98,
    tagline: 'A snowman in the Kuiper belt',
    intro: [
      'After Pluto in 2015, New Horizons kept going and, on January 1, 2019, flew past Arrokoth, a Kuiper belt object about 6.6 billion km from Earth. It was the most distant world ever explored up close.',
      'Arrokoth turned out to be a contact binary, two lobes that gently came together early in the solar system’s history. Its smooth, reddish surface is one of the best-preserved records of how planets begin to form.',
    ],
    targets: [
      { key: 'arrokoth', name: '486958 Arrokoth', kind: 'asteroid', blurb: 'A 36 km long contact binary in the classical Kuiper belt, unchanged for about 4.5 billion years.' },
    ],
    notes: [
      'The object was first called 2014 MU69 and nicknamed Ultima Thule. It was renamed Arrokoth, "sky" in the Powhatan and Algonquian language, in November 2019.',
      'New Horizons’ Pluto flyby is told in the Pluto missions. Horizons data for this page cover June 2018 to December 2019.',
    ],
    sources: [
      { label: 'NASA New Horizons mission page', url: 'https://science.nasa.gov/mission/new-horizons/' },
      { label: 'JHU APL · New Horizons', url: 'https://pluto.jhuapl.edu/' },
    ],
  },
]

type EventInput = Omit<SmallBodyEvent, 'id' | 'mission'>
const events = (mission: SmallBodyMissionId, items: EventInput[]): SmallBodyEvent[] =>
  items.map(item => ({ ...item, mission, id: mission + '-' + item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }))

const nasa = (path: string) => 'https://science.nasa.gov/' + path

const craftEvents: SmallBodyEvent[] = [
  ...events('galileo', [
    { title: 'Launch', epoch: at('1989-10-19T02:00'), frame: 'craft', summary: 'Galileo left the space shuttle Atlantis (STS-34) on the night of October 18–19, 1989 and was sent on its way by a solid rocket stage. The Horizons trajectory starts at 02:00 UTC on October 19.', source: nasa('mission/galileo/') },
    { title: 'Venus flyby', epoch: at('1990-02-10T06:00'), frame: 'venus', summary: 'The first gravity assist: a pass of Venus about 16,000 km above the clouds, which sped Galileo up.' + horizonsNote, source: nasa('mission/galileo/') },
    { title: 'Earth flyby 1', epoch: at('1990-12-08T20:30'), frame: 'earth', summary: 'A pass of Earth at about 960 km altitude gave Galileo a second boost.' + horizonsNote, source: nasa('mission/galileo/') },
    { title: 'Gaspra flyby', epoch: at('1991-10-29T22:37'), frame: 'both', target: 'gaspra', media: ['gaspra'], summary: 'Galileo passed asteroid Gaspra at about 1,600 km, the first close flyby of an asteroid. The pictures show a small, irregular body about 18 km long, with a surface of shallow craters.', source: nasa('mission/galileo/') },
    { title: 'Earth flyby 2', epoch: at('1992-12-08T15:10'), frame: 'earth', summary: 'A second Earth pass, at about 300 km altitude, sent Galileo on to Jupiter, with a detour past Ida.' + horizonsNote, source: nasa('mission/galileo/') },
    { title: 'Ida flyby', epoch: at('1993-08-28T16:52'), frame: 'both', target: 'ida', media: ['ida', 'ida-dactyl'], summary: 'Galileo passed asteroid Ida at about 2,400 km. A small moon, Dactyl, was found in the pictures a few months later: the first moon known to orbit an asteroid.', source: nasa('mission/galileo/') },
    { title: 'Plunge into Jupiter', epoch: at('2003-09-21T18:00'), frame: 'craft', summary: 'On September 21, 2003 Galileo was sent into Jupiter’s atmosphere to keep it from ever reaching Europa. The trajectory data here end at 18:00 UTC that day, shortly before the plunge.', source: nasa('mission/galileo/') },
  ]),
  ...events('deep-space-1', [
    { title: 'Launch', epoch: at('1998-10-24T18:00'), frame: 'craft', summary: 'Deep Space 1 launched from Cape Canaveral on a Delta II on October 24, 1998. The Horizons trajectory starts at 18:00 UTC that day.', source: 'https://en.wikipedia.org/wiki/Deep_Space_1' },
    { title: 'Braille flyby', epoch: at('1999-07-29T04:46'), frame: 'both', target: 'braille', summary: 'Deep Space 1 passed asteroid Braille at about 26 km, the closest flyby of an asteroid at the time. Its camera could not hold on to the target, so only faint pictures were taken. The Horizons positions here are about 100 km apart at closest approach, which shows the uncertainty in the asteroid’s orbit.', source: 'https://en.wikipedia.org/wiki/Deep_Space_1' },
    { title: 'Borrelly flyby', epoch: at('2001-09-22T22:30'), frame: 'both', target: 'borrelly', media: ['borrelly-early', 'borrelly-jets', 'borrelly-composite'], summary: 'Deep Space 1 passed within about 2,170 km of Comet Borrelly and photographed its nucleus, about 8 km long and darker than coal, with jets of dust and gas coming from it.', source: 'https://en.wikipedia.org/wiki/Deep_Space_1' },
    { title: 'End of mission', epoch: at('2001-12-18T00:00'), frame: 'craft', summary: 'Mission controllers shut down the spacecraft on December 18, 2001. The Horizons trajectory ends at 00:00 UTC.', source: 'https://en.wikipedia.org/wiki/Deep_Space_1' },
  ]),
  ...events('near-shoemaker', [
    { title: 'Launch', epoch: at('1996-02-19T03:00'), frame: 'craft', summary: 'NEAR launched on a Delta II from Cape Canaveral on February 17, 1996. The Horizons trajectory starts on February 19.', source: 'https://en.wikipedia.org/wiki/NEAR_Shoemaker' },
    { title: 'Mathilde flyby', epoch: at('1997-06-27T12:56'), frame: 'both', target: 'mathilde', media: ['mathilde'], summary: 'NEAR passed the dark asteroid Mathilde at about 1,200 km. It is one of the darkest objects in the solar system, and its huge craters did not break it apart, which suggests a very porous interior.', source: 'https://en.wikipedia.org/wiki/NEAR_Shoemaker' },
    { title: 'Earth flyby', epoch: at('1998-01-23T07:20'), frame: 'earth', summary: 'A gravity assist at Earth, at about 540 km altitude, sent NEAR toward Eros.' + horizonsNote, source: 'https://en.wikipedia.org/wiki/NEAR_Shoemaker' },
    { title: 'Eros flyby', epoch: noon('1998-12-23'), dateOnly: true, frame: 'both', target: 'eros', summary: 'A burn meant to put NEAR in orbit around Eros failed on December 20, 1998. The spacecraft flew past the asteroid at about 3,800 km on December 23 and had to wait more than a year for a second try. A date without a published hour is placed at 12:00 UTC.', source: 'https://en.wikipedia.org/wiki/NEAR_Shoemaker' },
    { title: 'Orbit around Eros', epoch: noon('2000-02-14'), dateOnly: true, frame: 'both', target: 'eros', media: ['eros-color', 'eros-mosaic'], summary: 'NEAR entered orbit around Eros on February 14, 2000, the first spacecraft to orbit an asteroid. A date without a published hour is placed at 12:00 UTC.', source: 'https://en.wikipedia.org/wiki/NEAR_Shoemaker' },
    { title: 'Landing on Eros', epoch: at('2001-02-12T20:00'), frame: 'both', target: 'eros', media: ['closing-in', 'last-image'], summary: 'After a final descent, NEAR touched down on Eros at about 20:01 UTC (3:01 pm EST) on February 12, 2001, the first landing on an asteroid. The trajectory data here end at 20:00 UTC. The spacecraft kept sending signals for about two weeks.', source: 'https://en.wikipedia.org/wiki/NEAR_Shoemaker' },
  ]),
  ...events('stardust', [
    { title: 'Launch', epoch: at('1999-02-07T22:00'), frame: 'craft', summary: 'Stardust launched on a Delta II from Cape Canaveral on February 7, 1999. The Horizons trajectory starts at 22:00 UTC.', source: nasa('mission/stardust/') },
    { title: 'Earth flyby', epoch: at('2001-01-15T11:10'), frame: 'earth', summary: 'An Earth gravity assist, at about 6,000 km, bent Stardust’s orbit toward the asteroid belt and its comet.' + horizonsNote, source: nasa('mission/stardust/') },
    { title: 'Annefrank flyby', epoch: at('2002-11-02T04:50'), frame: 'both', target: 'annefrank', summary: 'A practice run: Stardust passed asteroid Annefrank at about 3,100 km to test its camera and tracking.', source: nasa('mission/stardust/') },
    { title: 'Wild 2 flyby', epoch: at('2004-01-02T19:21'), frame: 'both', target: 'wild2', media: ['wild2', 'collector'], summary: 'Stardust flew through the coma of Comet Wild 2 at about 240 km, at 6 km/s, catching particles in aerogel and taking pictures of a nucleus pocked with steep-sided craters.', source: nasa('mission/stardust/') },
    { title: 'Capsule lands in Utah', epoch: at('2006-01-15T10:10'), frame: 'earth', media: ['capsule'], summary: 'Stardust released its sample capsule about 4 hours before it entered the atmosphere, and the capsule landed by parachute in the Utah desert at about 10:10 UTC on January 15, 2006. The spacecraft shown is the main bus, which passed Earth and went on.', source: nasa('mission/stardust/') },
    { title: 'Tempel 1 flyby', epoch: at('2011-02-15T04:37'), frame: 'both', target: 'tempel1', media: ['tempel1-crater'], summary: 'Stardust-NExT passed Comet Tempel 1 at about 180 km and photographed the crater left by Deep Impact in 2005, the first time a comet was visited twice.' + horizonsNote, source: nasa('mission/stardust/') },
  ]),
  ...events('deep-impact', [
    { title: 'Launch', epoch: at('2005-01-12T19:30'), frame: 'craft', summary: 'Deep Impact launched on a Delta II from Cape Canaveral on January 12, 2005. The Horizons trajectory starts at 19:30 UTC.', source: nasa('mission/deep-impact/') },
    { title: 'Impactor released', epoch: at('2005-07-03T06:00'), frame: 'both', target: 'tempel1', summary: 'About 24 hours before the impact, the 370 kg copper impactor separated from the flyby spacecraft and steered itself toward the comet.', source: nasa('mission/deep-impact/') },
    { title: 'Impact on Tempel 1', epoch: at('2005-07-04T05:44:36'), frame: 'both', target: 'tempel1', media: ['impact', 'tempel1', 'crater'], summary: 'The impactor struck Comet Tempel 1 at about 10 km/s at 05:44:36 UTC, a bright flash in the pictures of the flyby spacecraft. The Horizons positions here can be a few hundred kilometers off for the comet.', source: nasa('mission/deep-impact/') },
    { title: 'Earth flyby', epoch: at('2007-12-31T19:30'), frame: 'earth', summary: 'The spacecraft, renamed EPOXI for its new mission, passed Earth for a gravity assist.' + horizonsNote, source: nasa('mission/deep-impact/') },
    { title: 'Hartley 2 flyby', epoch: at('2010-11-04T13:59'), frame: 'both', target: 'hartley2', media: ['hartley2-flyby', 'hartley2'], summary: 'EPOXI passed within about 700 km of Comet Hartley 2 and found jets of dust and ice, driven by carbon dioxide, coming from a small peanut-shaped nucleus.', source: nasa('mission/deep-impact/') },
    { title: 'Contact lost', epoch: noon('2013-08-08'), dateOnly: true, frame: 'craft', summary: 'Contact with the spacecraft was lost in August 2013 and NASA ended the mission in September. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/deep-impact/') },
  ]),
  ...events('rosetta', [
    { title: 'Launch', epoch: at('2004-03-02T10:00'), frame: 'craft', summary: 'Rosetta launched on an Ariane 5 from Kourou, French Guiana, on March 2, 2004 at 07:17 UTC. The Horizons trajectory starts at 10:00 UTC.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Earth flyby 1', epoch: at('2005-03-04T22:10'), frame: 'earth', summary: 'The first of three Earth gravity assists.' + horizonsNote, source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Mars flyby', epoch: at('2007-02-25T01:40'), frame: 'mars', summary: 'A pass of Mars at about 250 km altitude changed the orbit and tested the instruments.' + horizonsNote, source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Earth flyby 2', epoch: at('2007-11-13T21:00'), frame: 'earth', summary: 'The second Earth gravity assist.' + horizonsNote, source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Šteins flyby', epoch: at('2008-09-05T18:38'), frame: 'both', target: 'steins', summary: 'Rosetta passed asteroid Šteins at about 800 km at 8.6 km/s and found a diamond-shaped body with a large crater.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Earth flyby 3', epoch: at('2009-11-13T07:50'), frame: 'earth', summary: 'The last Earth gravity assist sent Rosetta on to Comet 67P.' + horizonsNote, source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Lutetia flyby', epoch: at('2010-07-10T15:45'), frame: 'both', target: 'lutetia', media: ['lutetia'], summary: 'Rosetta passed the large asteroid Lutetia at about 3,200 km and saw a heavily cratered world covered in dust and boulders.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Wake-up call', epoch: noon('2014-01-20'), dateOnly: true, frame: 'craft', summary: 'After 31 months of hibernation to save power, Rosetta woke up on January 20, 2014 and called home. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Arrival at 67P', epoch: noon('2014-08-06'), dateOnly: true, frame: 'both', target: '67p', media: ['navcam-sep-2014'], summary: 'Rosetta arrived at Comet 67P on August 6, 2014 and became the first spacecraft to orbit a comet. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Philae leaves Rosetta', epoch: at('2014-11-12T08:35'), frame: 'both', target: '67p', media: ['philae-descent', 'agilkia'], summary: 'At 08:35 UTC Rosetta released the 100 kg lander Philae from about 22 km above the comet. The descent took seven hours, with no way to steer.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Philae touches down', epoch: at('2014-11-12T15:34'), frame: 'both', target: '67p', media: ['philae-touchdown', 'philae-first', 'philae-panorama'], summary: 'Philae touched down at 15:34 UTC, the first soft landing on a comet. The harpoons did not fire, so it bounced.', source: 'https://sci.esa.int/web/rosetta/-/philae-touchdown-sites-in-context' },
    { title: 'Philae comes to rest', epoch: at('2014-11-12T17:31'), frame: 'both', target: '67p', summary: 'After touching the surface again at about 17:25, Philae settled at 17:31 UTC in a spot named Abydos, in the shadow of a cliff, where it got little sunlight.', source: 'https://sci.esa.int/web/rosetta/-/philae-touchdown-sites-in-context' },
    { title: 'Philae wakes up', epoch: noon('2015-06-13'), dateOnly: true, frame: 'both', target: '67p', summary: 'As the comet moved closer to the Sun, Philae woke up and spoke to Rosetta on June 13, 2015. A date without a published hour is placed at 12:00 UTC.', source: 'https://sci.esa.int/web/rosetta/-/philae-touchdown-sites-in-context' },
    { title: 'Closest approach to the Sun', epoch: noon('2015-08-13'), dateOnly: true, frame: 'both', target: '67p', media: ['jets'], summary: 'The comet reached perihelion, about 186 million km from the Sun, on August 13, 2015. Rosetta stayed with it and watched it become most active. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Philae found', epoch: noon('2016-09-02'), dateOnly: true, frame: 'both', target: '67p', media: ['philae-found'], summary: 'Rosetta’s camera spotted Philae, on its side in a crack, in pictures taken from about 2.7 km on September 2, 2016. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta' },
    { title: 'Rosetta lands on the comet', epoch: at('2016-09-30T10:00'), frame: 'both', target: '67p', summary: 'Rosetta was sent down onto the comet on September 30, 2016. It hit at 10:39 UTC and Earth lost its signal 40 minutes later. The Horizons trajectory ends at 10:00 UTC, so the clock is set there.', source: 'https://sci.esa.int/web/rosetta/-/58338-rosetta-s-last-images' },
  ]),
  ...events('hayabusa', [
    { title: 'Arrival at Itokawa', epoch: noon('2005-09-12'), dateOnly: true, frame: 'target', target: 'itokawa', media: ['itokawa'], summary: 'Hayabusa arrived within about 20 km of Itokawa in September 2005 and spent two months studying it. Horizons has no trajectory for this stage, so only the asteroid is shown. A date without a published hour is placed at 12:00 UTC.', source: 'https://global.jaxa.jp/projects/sat/muses_c/' },
    { title: 'First touchdown', epoch: noon('2005-11-19'), dateOnly: true, frame: 'target', target: 'itokawa', media: ['illustration'], summary: 'Hayabusa touched down on Itokawa on November 19, 2005. The spacecraft did not fire its sampling pellets as planned. A date without a published hour is placed at 12:00 UTC.', source: 'https://global.jaxa.jp/projects/sat/muses_c/' },
    { title: 'Second touchdown', epoch: noon('2005-11-25'), dateOnly: true, frame: 'target', target: 'itokawa', summary: 'A second touchdown on November 25, 2005. Soon after, a fuel leak and a loss of contact threatened the mission. A date without a published hour is placed at 12:00 UTC.', source: 'https://global.jaxa.jp/projects/sat/muses_c/' },
    { title: 'Re-entry over Australia', epoch: at('2010-06-13T13:50'), frame: 'earth', media: ['reentry-video', 'reentry'], summary: 'On June 13, 2010 the capsule and the spacecraft entered the atmosphere over Woomera, Australia, at about 13:51 UTC. The capsule landed by parachute; the spacecraft burned up. The Horizons trajectory ends at 13:50 UTC.', source: 'https://global.jaxa.jp/projects/sat/muses_c/' },
  ]),
  ...events('dawn', [
    { title: 'Launch', epoch: at('2007-09-27T13:00'), frame: 'craft', summary: 'Dawn launched on a Delta II Heavy from Cape Canaveral on September 27, 2007 at 11:34 UTC. The Horizons trajectory starts at 13:00 UTC.', source: nasa('mission/dawn/') },
    { title: 'Mars flyby', epoch: at('2009-02-18T00:30'), frame: 'mars', summary: 'A gravity assist at Mars, about 550 km above the surface, gave Dawn the speed it needed for Vesta.' + horizonsNote, source: nasa('mission/dawn/') },
    { title: 'Arrival at Vesta', epoch: noon('2011-07-16'), dateOnly: true, frame: 'both', target: 'vesta', media: ['vesta', 'vesta-hemispheres'], summary: 'Dawn entered orbit around Vesta on July 16, 2011, the first time a spacecraft had orbited a main-belt asteroid. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/dawn/') },
    { title: 'Departure from Vesta', epoch: noon('2012-09-05'), dateOnly: true, frame: 'both', target: 'vesta', summary: 'After 14 months, Dawn left Vesta on September 5, 2012 for Ceres. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/dawn/') },
    { title: 'Arrival at Ceres', epoch: noon('2015-03-06'), dateOnly: true, frame: 'both', target: 'ceres', media: ['ceres-approach'], summary: 'Dawn was captured by Ceres on March 6, 2015, making it the first spacecraft to orbit two different bodies beyond Earth and the Moon. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/dawn/') },
    { title: 'End of mission', epoch: at('2018-11-01T00:00'), frame: 'both', target: 'ceres', media: ['ceres-occator', 'occator-flyover'], summary: 'NASA announced on November 1, 2018 that Dawn had run out of hydrazine and could no longer point its antenna at Earth. Its last pictures show Occator Crater from low altitude.', source: nasa('mission/dawn/') },
  ]),
  ...events('hayabusa2', [
    { title: 'Launch', epoch: at('2014-12-03T07:00'), frame: 'craft', summary: 'Hayabusa2 launched on an H-IIA rocket from Tanegashima on December 3, 2014 at 04:22 UTC. The Horizons trajectory starts at 07:00 UTC.', source: 'https://www.hayabusa2.jaxa.jp/en/' },
    { title: 'Earth swing-by', epoch: at('2015-12-03T10:10'), frame: 'earth', summary: 'A gravity assist at Earth, at about 3,100 km altitude, sent Hayabusa2 to Ryugu. It happened exactly a year after launch.' + horizonsNote, source: 'https://www.hayabusa2.jaxa.jp/en/' },
    { title: 'Arrival at Ryugu', epoch: noon('2018-06-27'), dateOnly: true, frame: 'both', target: 'ryugu', media: ['ryugu'], summary: 'Hayabusa2 arrived at Ryugu on June 27, 2018 and stopped about 20 km from it. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.hayabusa2.jaxa.jp/en/' },
    { title: 'MINERVA-II1 hoppers', epoch: at('2018-09-21T04:06'), frame: 'both', target: 'ryugu', summary: 'On September 21, 2018 Hayabusa2 released the two MINERVA-II1 hoppers, Rover-1A and Rover-1B, at 13:06 Japan time (04:06 UTC). Both landed on Ryugu, and at least one hopped across the surface.', source: 'https://www.hayabusa2.jaxa.jp/en/topics/20180922e/' },
    { title: 'MASCOT lander', epoch: at('2018-10-03T01:57'), frame: 'both', target: 'ryugu', summary: 'On October 3, 2018 Hayabusa2 released the German-French lander MASCOT at 10:57:20 Japan time (01:57 UTC) from about 51 m. MASCOT landed on Ryugu and operated for about 17 hours.', source: 'https://www.hayabusa2.jaxa.jp/en/topics/20181005e_MSC_ONC/' },
    { title: 'First touchdown', epoch: at('2019-02-21T22:29'), frame: 'both', target: 'ryugu', media: ['touchdown'], summary: 'On February 22, 2019 (Japan time), Hayabusa2 descended to Ryugu and fired a pellet to stir up dust for the sample horn. It touched down at about 22:29 UTC on February 21.', source: 'https://www.hayabusa2.jaxa.jp/en/' },
    { title: 'Artificial crater', epoch: noon('2019-04-05'), dateOnly: true, frame: 'both', target: 'ryugu', summary: 'On April 5, 2019 Hayabusa2 released a copper projectile, the Small Carry-on Impactor, which blasted a crater about 10 m wide so the craft could collect material from below the surface. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.hayabusa2.jaxa.jp/en/' },
    { title: 'Second touchdown', epoch: noon('2019-07-11'), dateOnly: true, frame: 'both', target: 'ryugu', summary: 'On July 11, 2019 Hayabusa2 touched down next to the artificial crater and collected a second sample. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.hayabusa2.jaxa.jp/en/' },
    { title: 'MINERVA-II2', epoch: at('2019-10-02T15:57'), frame: 'both', target: 'ryugu', summary: 'On October 3, 2019 at 00:57 Japan time (15:57 UTC on October 2), Hayabusa2 released MINERVA-II2 from about 1 km. The rover orbited Ryugu for about 1.25 turns and reached the surface about a day later.', source: 'https://www.hayabusa2.jaxa.jp/en/enjoy/material/press/Hayabusa2_Press_20191028_verP_en2.pdf' },
    { title: 'Departure from Ryugu', epoch: noon('2019-11-13'), dateOnly: true, frame: 'both', target: 'ryugu', media: ['orbit'], summary: 'Hayabusa2 left Ryugu on November 13, 2019 for the trip home. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.hayabusa2.jaxa.jp/en/' },
    { title: 'Capsule returns to Earth', epoch: at('2020-12-05T17:30'), frame: 'earth', media: ['samples'], summary: 'The sample capsule was released as Hayabusa2 passed Earth and landed in Woomera, Australia at about 17:30 UTC on December 5, 2020 (December 6 local time). The spacecraft flew on to a new target.', source: 'https://www.hayabusa2.jaxa.jp/en/' },
    { title: 'Torifune flyby', epoch: at('2026-07-05T09:30'), frame: 'both', target: 'torifune', summary: 'Hayabusa2 passed asteroid Torifune on July 5, 2026 at 09:30 UTC (18:30 Japan time), at about 5.3 km/s and about 744 m from the asteroid’s center, JAXA reports. At about 400 m from the surface it is the closest asteroid flyby so far.', source: 'https://www.hayabusa2.jaxa.jp/en/enjoy/material/press/Hayabusa2_Press_20260706_rev_en.pdf' },
    { title: 'New target chosen', epoch: noon('2026-11-17'), dateOnly: true, frame: 'craft', summary: 'On November 17, 2026 JAXA said that failures of the ion engine ended the plan to rendezvous with 1998 KY26. Hayabusa2 will instead fly past asteroid 2015 BM510 in April 2028. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.jaxa.jp/projects/files/youtube/hayabusa2-extended-mission/jaxa_doc01_20261117.pdf' },
  ]),
  ...events('osiris-rex', [
    { title: 'Launch', epoch: at('2016-09-08T23:30'), frame: 'craft', summary: 'OSIRIS-REx launched on an Atlas V from Cape Canaveral on September 8, 2016 at 23:05 UTC. The Horizons trajectory starts at 23:30 UTC.', source: nasa('mission/osiris-rex/') },
    { title: 'Earth flyby', epoch: at('2017-09-22T16:50'), frame: 'earth', summary: 'A gravity assist at Earth, at about 17,200 km altitude, set the course to Bennu.' + horizonsNote, source: nasa('mission/osiris-rex/') },
    { title: 'Arrival at Bennu', epoch: noon('2018-12-03'), dateOnly: true, frame: 'both', target: 'bennu', media: ['bennu-mosaic', 'boulders'], summary: 'OSIRIS-REx arrived at Bennu on December 3, 2018. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/osiris-rex/') },
    { title: 'Orbit around Bennu', epoch: noon('2018-12-31'), dateOnly: true, frame: 'both', target: 'bennu', media: ['sites'], summary: 'On December 31, 2018 OSIRIS-REx entered orbit about 1.75 km from the center of Bennu, the smallest object ever orbited by a spacecraft. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/osiris-rex/') },
    { title: 'Touch-and-Go sampling', epoch: at('2020-10-20T22:08'), frame: 'both', target: 'bennu', media: ['tag', 'tag-before-after'], summary: 'At 22:08 UTC (6:08 pm EDT) on October 20, 2020 OSIRIS-REx touched Bennu at the Nightingale site. The sampler arm pushed into the surface and fired nitrogen to blow dust into the collector.', source: nasa('mission/osiris-rex/') },
    { title: 'Departure from Bennu', epoch: noon('2021-05-10'), dateOnly: true, frame: 'both', target: 'bennu', summary: 'OSIRIS-REx left Bennu on May 10, 2021 for Earth. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/osiris-rex/') },
    { title: 'Capsule lands in Utah', epoch: at('2023-09-24T14:52'), frame: 'earth', media: ['capsule'], summary: 'The capsule was released at about 10:42 UTC from 100,000 km out and landed in the Utah desert at 14:52 UTC on September 24, 2023, with 121.6 g of Bennu. The spacecraft shown has already moved on.', source: nasa('mission/osiris-rex/') },
    { title: 'Rendezvous with Apophis', epoch: at('2029-06-04T23:40'), planned: true, frame: 'both', target: 'apophis', summary: 'OSIRIS-APEX plans to meet Apophis after the asteroid passes Earth on April 13, 2029, and follow it for months. The Horizons trajectory puts the spacecraft within about 50 km of Apophis at this time in early June 2029, a planned path that will change.', source: nasa('mission/osiris-rex/') },
  ]),
  ...events('lucy', [
    { title: 'Launch', epoch: at('2021-10-16T11:00'), frame: 'craft', media: ['launch', 'trajectory'], summary: 'Lucy launched on an Atlas V from Cape Canaveral on October 16, 2021 at 09:34 UTC. The Horizons trajectory starts at 11:00 UTC.', source: nasa('mission/lucy/') },
    { title: 'Earth flyby 1', epoch: at('2022-10-16T11:00'), frame: 'earth', summary: 'The first of two Earth gravity assists, a year after launch.' + horizonsNote, source: nasa('mission/lucy/') },
    { title: 'Dinkinesh flyby', epoch: at('2023-11-01T16:54'), frame: 'both', target: 'dinkinesh', media: ['dinkinesh'], summary: 'Lucy tested its tracking system on Dinkinesh, a small asteroid about 790 m across, and found it had a moon, Selam, which is itself two small bodies stuck together. Closest approach was about 430 km.', source: nasa('mission/lucy/') },
    { title: 'Earth flyby 2', epoch: at('2024-12-13T04:20'), frame: 'earth', summary: 'The second Earth gravity assist, on December 12 in US time zones, sent Lucy out to the Trojans.' + horizonsNote, source: nasa('mission/lucy/') },
    { title: 'Donaldjohanson flyby', epoch: at('2025-04-20T17:51'), frame: 'both', target: 'donaldjohanson', media: ['donaldjohanson-approach', 'donaldjohanson'], summary: 'Lucy passed asteroid Donaldjohanson at about 960 km. It is a narrow, elongated body about 8 km long.', source: nasa('mission/lucy/') },
    { title: 'Eurybates flyby', epoch: at('2027-08-11T19:41'), planned: true, frame: 'both', target: 'eurybates', summary: 'The first Trojan encounter: Eurybates and its small moon Queta, passed at less than 1,000 km at about 5.8 km/s. SwRI lists 20:16 UTC; this trajectory places closest approach at 19:41 UTC.', source: 'https://lucy.swri.edu/Eurybates.html' },
    { title: 'Polymele flyby', epoch: at('2027-09-15T03:12'), planned: true, frame: 'both', target: 'polymele', summary: 'A pass of the small Trojan Polymele and its moon, listed by NASA for September 14 in US time zones.', source: nasa('mission/lucy/') },
    { title: 'Leucus flyby', epoch: at('2028-04-18T19:33'), planned: true, frame: 'both', target: 'leucus', summary: 'A pass of Leucus, an elongated Trojan that spins once about every 445 hours.', source: nasa('mission/lucy/') },
    { title: 'Orus flyby', epoch: at('2028-11-11T20:49'), planned: true, frame: 'both', target: 'orus', summary: 'A pass of Orus, the last Trojan visited in the first swarm.', source: nasa('mission/lucy/') },
    { title: 'Patroclus flyby', epoch: noon('2033-03-03'), dateOnly: true, planned: true, frame: 'target', target: 'patroclus', summary: 'The final encounter, with the binary Patroclus and Menoetius, is listed by NASA for March 3, 2033. The Horizons trajectory for this date is too uncertain to place the spacecraft near them, so only the asteroid is shown. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/lucy/') },
  ]),
  ...events('dart', [
    { title: 'Launch', epoch: at('2021-11-24T07:20'), frame: 'craft', summary: 'DART launched on a Falcon 9 from Vandenberg Space Force Base at 06:21 UTC on November 24, 2021 (10:21 pm PST on November 23). The Horizons trajectory starts at 07:20 UTC.', source: nasa('mission/dart/') },
    { title: 'LICIACube released', epoch: noon('2022-09-11'), dateOnly: true, frame: 'both', target: 'didymos', summary: 'On September 11, 2022 DART released the Italian cubesat LICIACube, which followed it in to photograph the impact. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/dart/') },
    { title: 'Impact', epoch: at('2022-09-26T23:14'), frame: 'both', target: 'didymos', media: ['impact', 'penultimate', 'last-seconds', 'licia-aftermath'], summary: 'DART hit Dimorphos at about 22,500 km/h (6.3 km/s), at 23:14:24 UTC on September 26, 2022. The clock is set to 23:14:00, the last moment in the trajectory data. The pictures show how the asteroid grew larger and rockier until the last frame.', source: nasa('mission/dart/') },
    { title: 'Orbit change measured', epoch: noon('2022-10-11'), dateOnly: true, frame: 'target', target: 'didymos', media: ['hubble-tail'], summary: 'On October 11, 2022 NASA announced that the impact had shortened the orbit of Dimorphos around Didymos by 32 minutes, from 11 h 55 min to 11 h 23 min. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/dart/') },
  ]),
  ...events('psyche', [
    { title: 'Launch', epoch: at('2023-10-13T16:00'), frame: 'craft', media: ['launch'], summary: 'Psyche launched on a Falcon Heavy from Kennedy Space Center on October 13, 2023 at 14:19 UTC. The Horizons trajectory starts at 16:00 UTC.', source: nasa('mission/psyche/') },
    { title: 'Mars flyby', epoch: at('2026-05-15T19:30'), frame: 'mars', media: ['mars'], summary: 'A gravity assist at Mars, at about 4,600 km above the surface, added speed and tilted the orbit toward 16 Psyche.' + horizonsNote, source: nasa('mission/psyche/') },
    { title: 'Arrival at Psyche', epoch: noon('2029-08-15'), dateOnly: true, planned: true, frame: 'target', target: 'psyche', media: ['illustration', 'vlt'], summary: 'Psyche is planned to enter orbit around the asteroid in August 2029. The day is not fixed here, so the clock is set to the middle of the month, and only the asteroid is shown, since the Horizons trajectory for the spacecraft ends in February 2029.', source: nasa('mission/psyche/') },
  ]),
  ...events('hera', [
    { title: 'Launch', epoch: at('2024-10-07T16:30'), frame: 'craft', media: ['design'], summary: 'Hera launched on a Falcon 9 from Cape Canaveral on October 7, 2024. The Horizons trajectory starts at 16:30 UTC.', source: 'https://www.esa.int/Space_Safety/Hera' },
    { title: 'Mars flyby', epoch: at('2025-03-12T12:50'), frame: 'mars', media: ['deimos'], summary: 'A gravity assist at Mars on March 12, 2025 set the course to Didymos. Hera photographed the moon Deimos and the planet’s surface on the way.' + horizonsNote, source: 'https://www.esa.int/Space_Safety/Hera' },
    { title: 'At Didymos', epoch: noon('2026-11-11'), dateOnly: true, frame: 'both', target: 'didymos', media: ['didymos-aligned', 'didymos-shadow'], summary: 'By November 11, 2026 Hera was 25–30 km from the asteroids, flying a "rectangular" path in its early characterisation phase. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-spacecraft-in-rectangular-orbit-around-target-asteroids' },
    { title: 'Close survey begins', epoch: noon('2026-12-13'), dateOnly: true, frame: 'both', target: 'didymos', media: ['didymos-low-phase'], summary: 'In mid-December 2026 Hera moved to 13–25 km for its detailed characterisation phase. On December 13 it photographed Dimorphos from about 17 km, at a resolution of about 1.7 m per pixel. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-closes-in-on-worldlet-in-motion' },
    { title: 'Juventas release', epoch: noon('2027-01-16'), dateOnly: true, planned: true, frame: 'both', target: 'didymos', summary: 'Hera is planned to release the Juventas cubesat on January 16, 2027. Juventas will use low-frequency radar to probe an asteroid interior for the first time, circling a nominal 2 km from the asteroids before eventually attempting a landing on Dimorphos. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-asteroid-mission-versus-boulders-what-next' },
    { title: 'Milani release', epoch: noon('2027-01-30'), dateOnly: true, planned: true, frame: 'both', target: 'didymos', summary: 'ESA listed Milani’s release two weeks after Juventas. The cubesat will prospect asteroid materials and surrounding dust, flying a planned 3.3 km away. The clock is set to January 30, 2027, two weeks after the published Juventas date, at 12:00 UTC.', source: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-asteroid-mission-versus-boulders-what-next' },
    { title: 'Benguella flyby', epoch: noon('2028-05-08'), dateOnly: true, planned: true, frame: 'craft', summary: 'After the Didymos work and an 11-month cruise, Hera is planned to fly past the 12 km asteroid Benguella on May 8, 2028. ESA says the visit will last a single day. Benguella is not drawn here, and no flyby distance has been published. A date without a published hour is placed at 12:00 UTC.', source: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/extended-hera-mission-will-go-on-to-unknown-asteroid' },
  ]),
  ...events('new-horizons', [
    { title: 'First sighting', epoch: noon('2018-08-16'), dateOnly: true, frame: 'both', target: 'arrokoth', summary: 'New Horizons first picked out its target in its camera on August 16, 2018, as a point of light among the background stars. A date without a published hour is placed at 12:00 UTC.', source: nasa('mission/new-horizons/') },
    { title: 'Arrokoth flyby', epoch: at('2019-01-01T05:33'), frame: 'both', target: 'arrokoth', media: ['approach', 'arrokoth', 'arrokoth-color', 'arrokoth-geology'], summary: 'New Horizons passed Arrokoth at 05:33 UTC on January 1, 2019, about 3,500 km away at 14 km/s. The pictures came back to Earth over the next 20 months.' + horizonsNote, source: nasa('mission/new-horizons/') },
  ]),
]

/** Every page: the missions first, then the famous comets and asteroids. */
export const smallBodyMissions: SmallBodyMission[] = [...craftMissions, ...smallBodyObjects, ...smallBodyDwarfs]
export const smallBodyEvents: SmallBodyEvent[] = [...craftEvents, ...smallBodyObjectEvents, ...smallBodyDwarfEvents]

export const smallBodyMission = (id: string) => smallBodyMissions.find(mission => mission.id === id) ?? null
export const smallBodyEventsFor = (id: SmallBodyMissionId) => smallBodyEvents.filter(event => event.mission === id).sort((a, b) => a.epoch - b.epoch)
export const smallBodyEvent = (eventId: string) => smallBodyEvents.find(event => event.id === eventId) ?? null


