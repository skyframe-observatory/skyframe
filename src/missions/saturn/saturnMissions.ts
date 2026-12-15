import type { SaturnMoonId } from '../../scene/bodies/saturnSystem'
import type { GiantPlanetTrackId } from '../giantPlanetTracks'

export const saturnDiscoverySource = 'https://ssd.jpl.nasa.gov/sats/discovery.html'
export const saturnElementsSource = 'https://ssd.jpl.nasa.gov/sats/elem/'
export const saturnPhysicalSource = 'https://ssd.jpl.nasa.gov/sats/phys_par/'

type Encounter = { id: GiantPlanetTrackId; label: string; kind: 'flyby' | 'orbit' | 'descent'; source?: string }
export const saturnMissionGroups = {
  'Orbit and flyby': 'Orbit and flyby missions',
  'Surface and atmosphere': 'Surface and atmosphere missions',
  Observatories: 'Observatory missions',
  Planned: 'Planned missions',
  Concepts: 'Mission concepts',
} as const
export type SaturnMissionVideo = {
  id: string
  title: string
  file: string
  credit: string
  source: string
}

export type SaturnMission = {
  group: keyof typeof saturnMissionGroups;
  galleryImage?: string;
  id: string
  name: string
  period: string
  agency: string
  description: string
  source: string
  moons: readonly SaturnMoonId[]
  encounters: Encounter[]
  model?: { label: string; url: string }
  videos?: SaturnMissionVideo[]
}

const flyby = (id: GiantPlanetTrackId, label: string, source?: string): Encounter => ({ id, label, kind: 'flyby', source })
const voyagerMoonPasses = (craft: 'voyager-1' | 'voyager-2', moons: readonly SaturnMoonId[]) => moons.map(moon =>
  flyby((moon + '-' + craft) as GiantPlanetTrackId, moon[0].toUpperCase() + moon.slice(1) + (craft === 'voyager-1' ? ' · November 1980' : ' · August 1981')))
const voyagerOneMoons = ['titan', 'mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'iapetus'] as const
const voyagerTwoMoons = [...voyagerOneMoons, 'hyperion'] as const

const cassiniMoons = [
  flyby('phoebe-cassini', 'Phoebe · June 2004'),
  flyby('titan-cassini', 'Titan · October 2004'),
  flyby('enceladus-cassini', 'Enceladus · July 2005'),
  flyby('tethys-cassini', 'Tethys · September 2005'),
  flyby('hyperion-cassini', 'Hyperion · September 2005'),
  flyby('dione-cassini', 'Dione · October 2005'),
  flyby('rhea-cassini', 'Rhea · November 2005'),
  flyby('iapetus-cassini', 'Iapetus · September 2007'),
  flyby('mimas-cassini', 'Mimas · February 2010'),
  flyby('hyperion-cassini-final', 'Hyperion farewell · May 2015', 'https://science.nasa.gov/mission/cassini-huygens/'),
  flyby('dione-cassini-final', 'Dione farewell · August 2015', 'https://science.nasa.gov/missions/cassini/dione-flyby-5-d-5-aug-17-2015/'),
  flyby('enceladus-cassini-e21', 'Enceladus plume dive · October 2015', 'https://science.nasa.gov/missions/cassini/cassini-significant-events-102815-110315/'),
  flyby('enceladus-cassini-e22', 'Enceladus farewell · December 2015', 'https://science.nasa.gov/missions/cassini/enceladus-flyby-22-e-22-final-visit-to-enceladus/'),
  flyby('titan-cassini-t126', 'Titan’s last close pass · April 2017', 'https://science.nasa.gov/mission/cassini/grand-finale/grand-finale-orbit-guide/'),
  flyby('titan-cassini-goodbye', 'Titan’s final gravity assist · September 2017', 'https://science.nasa.gov/photojournal/titan-lakes/'),
]

export const saturnMissions: SaturnMission[] = [
  {
    id: 'pioneer-11', group: 'Orbit and flyby', name: 'Pioneer 11', period: '1979', agency: 'NASA',
    description: 'The first spacecraft to visit Saturn. It crossed the ring plane, detected the planet’s magnetic field, and observed Titan during the encounter.',
    source: 'https://science.nasa.gov/mission/pioneer-11/', moons: ['titan'],
    encounters: [flyby('saturn-pioneer-11', 'Saturn · September 1979'), flyby('titan-pioneer-11', 'Titan · September 1979')],
    model: { label: 'NASA model of sister spacecraft Pioneer 10', url: 'https://science.nasa.gov/3d-resources/pioneer/' },
  },
  {
    id: 'voyager-1', group: 'Orbit and flyby', name: 'Voyager 1', period: '1980', agency: 'NASA / JPL',
    description: 'Returned detailed views of Saturn, its rings, and icy moons. A close pass through the Titan system revealed a thick, nitrogen-rich atmosphere and bent the spacecraft out of the planetary plane.',
    source: 'https://science.nasa.gov/mission/voyager/voyager-1/',
    moons: voyagerOneMoons,
    encounters: [flyby('saturn-voyager-1', 'Saturn · November 1980'), ...voyagerMoonPasses('voyager-1', voyagerOneMoons)],
    model: { label: 'NASA Voyager model', url: 'https://science.nasa.gov/resource/voyager-3d-model/' },
  },
  {
    id: 'voyager-2', group: 'Orbit and flyby', name: 'Voyager 2', period: '1981', agency: 'NASA / JPL',
    description: 'Imaged Saturn’s rings and moons at different viewing angles, then used Saturn’s gravity to continue to Uranus and Neptune.',
    source: 'https://www.nasa.gov/history/40-years-ago-voyager-2-explores-saturn/',
    moons: [...voyagerTwoMoons, "phoebe"],
    encounters: [flyby('saturn-voyager-2', 'Saturn · August 1981'), ...voyagerMoonPasses('voyager-2', voyagerTwoMoons),
      flyby('phoebe-voyager-2', 'Phoebe · September 1981', 'https://www.nasa.gov/history/40-years-ago-voyager-2-explores-saturn/')],
    model: { label: 'NASA Voyager model', url: 'https://science.nasa.gov/resource/voyager-3d-model/' },
  },
  {
    id: 'cassini', group: 'Orbit and flyby', name: 'Cassini', period: '2004–2017', agency: 'NASA / ESA / ASI',
    description: 'Saturn’s first orbiter studied its atmosphere, rings, and moons for 13 years. It discovered the plumes of Enceladus, mapped Titan’s lakes, and ended its mission with a plunge into Saturn.',
    source: 'https://science.nasa.gov/mission/cassini/',
    moons: ['titan', 'enceladus', 'mimas', 'tethys', 'dione', 'rhea', 'iapetus', 'hyperion', 'phoebe'],
    encounters: [
      { id: 'saturn-cassini-insertion', label: 'Saturn orbit insertion · July 2004', kind: 'orbit' },
      { id: 'saturn-cassini-first-dive', label: 'First Grand Finale dive · April 2017', kind: 'orbit', source: 'https://science.nasa.gov/missions/cassini/nasa-spacecraft-dives-between-saturn-and-its-rings/' },
      { id: 'saturn-cassini-finale', label: 'Saturn Grand Finale · September 2017', kind: 'orbit' },
      ...cassiniMoons,
    ],
    model: { label: 'NASA Cassini model', url: 'https://science.nasa.gov/resource/cassini-3d-model/' },
  },
  {
    id: 'huygens', group: 'Surface and atmosphere', name: 'Huygens', period: '2005', agency: 'ESA / NASA / ASI',
    description: 'Carried to Saturn by Cassini, the Huygens probe descended by parachute through Titan’s haze on January 14 and returned measurements and images from the surface—the only landing so far on a moon in the outer solar system.',
    source: 'https://www.esa.int/Science_Exploration/Space_Science/Cassini-Huygens', moons: ['titan'],
    encounters: [{ id: 'titan-huygens', label: 'Titan atmospheric descent · January 2005', kind: 'descent' }],
    model: { label: 'NASA Cassini–Huygens model', url: 'https://science.nasa.gov/resource/cassini-3d-model/' },
    videos: [
      {
        id: 'titan-touchdown',
        title: 'Titan Touchdown · Huygens descent',
        file: 'saturn/media/titan-touchdown.mp4',
        credit: 'NASA / ESA / University of Arizona / E. Karkoschka',
        source: 'https://science.nasa.gov/resource/titan-touchdown/',
      },
    ],
  },
  {
    id: 'dragonfly', group: 'Planned', name: 'Dragonfly', period: 'NET July 2028', agency: 'NASA / Johns Hopkins APL',
    description: 'Dragonfly is in development, with launch targeted no earlier than July 2028 and arrival planned for late 2034. The rotorcraft will study prebiotic chemistry at sites including Titan’s dunes and Selk crater.',
    source: 'https://science.nasa.gov/mission/dragonfly/', moons: ['titan'], encounters: [],
  },
  {
    id: 'hubble', group: 'Observatories', name: 'Hubble Space Telescope', period: '1990–present', agency: 'NASA / ESA',
    description: 'Hubble monitors Saturn’s seasons, storms, rings, and auroras from Earth orbit. Its observations revealed a changing ten-sided wave around Saturn’s south pole. Hubble also mapped contrasts on Titan’s surface through its haze in 1994.',
    source: 'https://science.nasa.gov/missions/hubble/nasas-hubble-tracks-new-decagon-encircling-saturns-south-pole/',
    galleryImage: 'saturn-decagon', moons: ['titan'], encounters: [],
  },
  {
    id: 'webb', group: 'Observatories', name: 'James Webb Space Telescope', period: '2023–present', agency: 'NASA / ESA / CSA',
    description: 'Saturn’s methane-rich atmosphere absorbs near-infrared light, making its icy rings stand out. Webb has also observed weather on Titan and a giant plume from Enceladus.',
    source: 'https://science.nasa.gov/asset/webb/saturn-nircam/',
    galleryImage: 'saturn-webb-rings', moons: ['titan', 'enceladus'], encounters: [],
  },
  {
    id: 'voyage-2050-enceladus', group: 'Concepts', name: 'Voyage 2050 Enceladus concept', period: 'In study', agency: 'ESA',
    description: 'ESA is studying a Saturn-system tour and a landing near Enceladus’s south pole to investigate its ocean and plumes. This is a candidate mission in preparation.',
    source: 'https://sci.esa.int/documents/34490/36224/Science_Programme_Technology_Development_Plan_Web_June2025.pdf#page=9',
    moons: ['enceladus'], encounters: [],
  },
]

export const saturnImages = {
  titan: { id: 'PIA20016', title: 'Titan in infrared', credit: 'NASA / JPL-Caltech / University of Arizona / University of Idaho' },
  enceladus: { id: 'PIA07724', title: 'Enceladus from Cassini', credit: 'NASA / JPL / Space Science Institute' },
  mimas: { id: 'PIA12570', title: 'Mimas and Herschel crater', credit: 'NASA / JPL-Caltech / Space Science Institute' },
  tethys: { id: 'PIA07738', title: 'Tethys from Cassini', credit: 'NASA / JPL / Space Science Institute' },
  dione: { id: 'PIA07746', title: 'Dione in full view', credit: 'NASA / JPL / Space Science Institute' },
  rhea: { id: 'PIA07764', title: 'Rhea from Cassini', credit: 'NASA / JPL / Space Science Institute' },
  iapetus: { id: 'PIA08384', title: 'Iapetus from Cassini', credit: 'NASA / JPL / Space Science Institute' },
  hyperion: { id: 'PIA07761', title: 'Hyperion from Cassini', credit: 'NASA / JPL / Space Science Institute' },
  phoebe: { id: 'PIA06073', title: 'Phoebe in high resolution', credit: 'NASA / JPL / Space Science Institute' },
  saturn: { id: 'PIA08329', title: 'In Saturn’s shadow', credit: 'NASA / JPL / Space Science Institute' },
  huygens: { id: 'PIA06438', title: 'Titan’s surface from Huygens', credit: 'ESA / NASA / JPL / University of Arizona' },
  finale: { id: 'PIA21897', title: 'Saturn’s rings during the Grand Finale', credit: 'NASA / JPL-Caltech / Space Science Institute' },
}
