import type { BodyId } from './BodyMission'
import type { MarsTrackId } from './mars/marsTracks'

export type MissionMilestone = {
  id: string
  name: string
  agency: string
  milestone: string
  description: string
  source: string
  /** Last day this launch target stays in Upcoming, as YYYY-MM-DD. */
  until?: string
  image?: { file: string; title: string; credit: string; source: string }
  marsImage?: { id: string; title: string; alt: string; credit: string }
  marsFlightId?: MarsTrackId
  /** A spacecraft with a path and model in the 3D view. */
  probeId?: 'parker' | 'solar-orbiter'
}

const mmxSource = 'https://www.isas.jaxa.jp/en/missions/spacecraft/developing/mmx.html'
const mmx = {
  id: 'mmx',
  name: 'Martian Moons eXploration (MMX)',
  agency: 'JAXA',
  milestone: 'En route · Mars arrival targeted for FY 2027',
  source: mmxSource,
}

export function milestoneIsCurrent(mission: { id?: string; until?: string }, now = Date.now()) {
  if (!mission.until) return true
  const end = Date.parse(mission.until + 'T23:59:59.999Z')
  return Number.isFinite(end) && end >= now
}

export const upcomingMissions: Partial<Record<BodyId, MissionMilestone[]>> = {
  mercury: [
    {
      id: 'bepicolombo-science', name: 'BepiColombo science operations', agency: 'ESA / JAXA',
      milestone: 'In Mercury orbit · Science targeted for April 2027',
      description: 'The spacecraft already reached Mercury. MPO will map the planet while Mio studies its magnetic environment from a different orbit.',
      source: 'https://www.esa.int/media/bepicolombo-arrival-at-mercury-timeline',
    },
  ],
  venus: [
    {
      id: 'venus-orbiter', name: 'Venus Orbiter Mission (VOM)', agency: 'ISRO',
      milestone: 'In development · March 2028 launch target',
      until: '2028-03-31',
      description: 'India’s Venus orbiter will study the planet’s surface, atmosphere, and interaction with the Sun.',
      source: 'https://www.isro.gov.in/UnionCabinetApprovesIndiasMission.html',
    },
    {
      id: 'davinci', name: 'DAVINCI', agency: 'NASA',
      milestone: 'In development · Early 2030s launch target',
      description: 'A descent probe will sample the atmosphere and photograph the Alpha Regio highlands below the clouds.',
      source: 'https://science.nasa.gov/centers-and-facilities/goddard/nasas-davinci-mission-uses-old-data-to-reveal-new-secrets-venus/',
    },
    {
      id: 'veritas', name: 'VERITAS', agency: 'NASA',
      milestone: 'In development · Launch no earlier than 2031',
      description: 'An orbiter will measure Venus’s topography and use radar and infrared observations to study its geology.',
      source: 'https://science.nasa.gov/mission/veritas/overview/',
    },
    {
      id: 'envision', name: 'Envision', agency: 'ESA / NASA',
      milestone: 'In development · November 2031 launch target',
      until: '2031-11-30',
      description: 'An orbiter will investigate how Venus’s interior, surface, and atmosphere evolved together.',
      source: 'https://www.esa.int/missions/about-us/directorates/science/envision',
    },
  ],
  mars: [
    {
      id: 'escapade', name: 'ESCAPADE', agency: 'NASA',
      milestone: 'En route · Mars arrival targeted for 2027',
      description: 'Twin spacecraft will study how the solar wind interacts with Mars’s upper atmosphere and magnetic environment.',
      source: 'https://science.nasa.gov/mission/escapade/',
    },
    { ...mmx, description: 'The spacecraft launched in October 2026. It will enter Mars orbit to study Phobos and Deimos and collect samples from Phobos.' },
    {
      id: 'rosalind-franklin', name: 'ExoMars Rosalind Franklin', agency: 'ESA / NASA',
      milestone: 'In development · 2028 launch target',
      until: '2028-12-31',
      description: 'The rover is planned to arrive at Oxia Planum in 2030 and drill below the surface to look for preserved signs of past life.',
      source: 'https://www.esa.int/missions/about-us/directorates/human-and-robotic-exploration/mars/exomars/rosalind-franklin-rover',
    },
    {
      id: 'tianwen-3', name: 'Tianwen-3', agency: 'CNSA',
      milestone: 'In development · Launch targeted around 2028',
      until: '2028-12-31',
      description: 'China’s planned Mars sample-return mission will collect surface material and bring it back to Earth for laboratory analysis.',
      source: 'https://www.cnsa.gov.cn/english/n6465645/n6465648/c10652198/part/10652214.pdf',
    },
    {
      id: 'skyfall', name: 'SkyFall', agency: 'NASA',
      milestone: 'Mission concept · Late 2028 launch target',
      until: '2028-12-31',
      description: 'NASA’s concept would deliver a fleet of small helicopters to Mars to scout terrain and collect local measurements.',
      source: 'https://science.nasa.gov/mission/skyfall/',
    },
  ],
  phobos: [
    { ...mmx, description: 'MMX will fly in a quasi-satellite orbit around Phobos, deploy the IDEFIX rover, and collect material for return to Earth.' },
  ],
  deimos: [
    { ...mmx, description: 'MMX will observe Deimos during flybys. Its surface operations and sample collection are planned for Phobos.' },
  ],
  moon: [
    {
      id: 'change-7', name: 'Chang’e 7', agency: 'CNSA',
      milestone: 'Delayed · New launch date pending',
      description: 'A robotic mission to survey the lunar south pole and investigate its environment and resources.',
      source: 'https://www.narit.or.th/en/PressRelease-20260824-CE-7-MATCH',
    },
    {
      id: 'blue-ghost-2', name: 'Blue Ghost Mission 2', agency: 'Firefly Aerospace / NASA',
      milestone: 'Planned · Launch no earlier than 2027',
      description: 'A far-side lunar delivery that will carry science instruments and use Firefly’s Elytra vehicle to support communications.',
      source: 'https://fireflyspace.com/missions/blue-ghost-mission-2/',
    },
    {
      id: 'viper', name: 'VIPER', agency: 'NASA / Blue Origin',
      milestone: 'Planned · Late 2027 delivery target',
      until: '2027-12-31',
      description: 'A rover will survey potential water ice and other volatiles in the south polar region after delivery aboard a Blue Moon lander.',
      source: 'https://www.nasa.gov/news-release/nasa-selects-blue-origin-to-deliver-viper-rover-to-moons-south-pole/',
    },
    {
      id: 'blue-ghost-3', name: 'Blue Ghost Mission 3', agency: 'Firefly Aerospace / NASA',
      milestone: 'Planned · Launch no earlier than 2028',
      description: 'A lander and rover will investigate the unusual geology of the Gruithuisen Domes.',
      source: 'https://fireflyspace.com/missions/blue-ghost-elytra-gruithuisen-domes/',
    },
    {
      id: 'blue-ghost-4', name: 'Blue Ghost Mission 4', agency: 'Firefly Aerospace / NASA',
      milestone: 'Planned · Launch no earlier than 2029',
      description: 'A south-pole delivery will carry rovers and science instruments to study conditions near the lunar surface.',
      source: 'https://fireflyspace.com/missions/blue-ghost-elytra-lunar-south-pole/',
    },
    {
      id: 'change-8', name: 'Chang’e 8', agency: 'CNSA',
      milestone: 'In development · Launch targeted around 2029',
      until: '2029-12-31',
      description: 'China plans a south-polar landing to test technologies that use local lunar resources.',
      source: 'https://www.cnsa.gov.cn/n6758823/n6758838/c10663391/content.html',
    },
    {
      id: 'chandrayaan-4', name: 'Chandrayaan-4', agency: 'ISRO',
      milestone: 'Approved · Launch timing subject to change',
      description: 'India’s lunar sample-return mission will demonstrate landing, sample collection, lunar ascent, and return to Earth.',
      source: 'https://www.isro.gov.in/UnionCabinetApprovesIndiasMission.html',
    },
    {
      id: 'lupex', name: 'LUPEX (Chandrayaan-5)', agency: 'JAXA / ISRO',
      milestone: 'In development · Launch timing subject to change',
      description: 'A joint lunar lander and rover mission will investigate the distribution and amount of water near the Moon’s south pole.',
      source: 'https://humans-in-space.jaxa.jp/en/biz-lab/tech/lupex/',
    },
  ],
  sun: [
    {
      id: 'sunrise', name: 'SunRISE', agency: 'NASA',
      milestone: 'In development · Launch no earlier than mid-2027',
      description: 'Six small spacecraft will work as a radio telescope to locate emissions associated with solar eruptions. NASA plans to launch them together as a Falcon Heavy rideshare.',
      source: 'https://science.nasa.gov/blogs/sunrise/2026/10/06/nasas-sunrise-mission-targets-no-earlier-than-mid-2027-launch/',
    },
    {
      id: 'muse', name: 'Multi-slit Solar Explorer (MUSE)', agency: 'NASA',
      milestone: 'In development · 2027 launch target',
      until: '2027-12-31',
      description: 'High-resolution observations will follow the heating of the solar corona and the development of eruptions.',
      source: 'https://science.nasa.gov/mission/muse/',
    },
    {
      id: 'solar-c', name: 'SOLAR-C', agency: 'JAXA',
      milestone: 'In development · FY 2028 launch target',
      until: '2029-03-31',
      description: 'An extreme-ultraviolet spectrograph will study how energy moves through the Sun’s atmosphere.',
      source: 'https://www.isas.jaxa.jp/en/missions/spacecraft/developing/solar-c.html',
    },
    {
      id: 'helioswarm', name: 'HelioSwarm', agency: 'NASA',
      milestone: 'In development · 2029 launch target',
      until: '2029-12-31',
      description: 'Nine spacecraft will measure solar wind turbulence at multiple distances and scales.',
      source: 'https://science.nasa.gov/mission/helioswarm/',
    },
    {
      id: 'vigil', name: 'Vigil', agency: 'ESA',
      milestone: 'Planned · 2031 launch target',
      until: '2031-12-31',
      description: 'From the Sun–Earth L5 region, Vigil will view the Sun from the side and improve warnings of approaching space weather.',
      source: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/vigil/vigil-mission-overview',
    },
  ],
}

export const upcomingTelescopes: MissionMilestone[] = [
  {
    id: 'plato', name: 'PLATO', agency: 'ESA',
    milestone: 'Planned · April 2027 launch',
    until: '2027-04-30',
    description: 'Twenty-six cameras will search for terrestrial exoplanets around Sun-like stars and measure the sizes of those worlds. The spacecraft is planned to fly a halo orbit around Sun–Earth L2 after an Ariane 6 launch from French Guiana.',
    source: 'https://www.esa.int/missions/about-us/directorates/science/plato',
  },
  {
    id: 'ariel', name: 'Ariel', agency: 'ESA',
    milestone: 'Planned · 2031 launch',
    until: '2031-12-31',
    description: 'Ariel will inspect the atmospheres of about a thousand exoplanets, from rocky worlds to gas giants, and follow how those atmospheres change. ESA lists a 2031 Ariane 6 launch to a halo orbit around Sun–Earth L2.',
    source: 'https://www.esa.int/missions/about-us/directorates/science/ariel/ariel',
  },
  {
    id: 'hwo', name: 'Habitable Worlds Observatory', agency: 'NASA',
    milestone: 'In development · Next flagship after Roman',
    description: 'NASA’s planned large infrared, optical, and ultraviolet telescope is meant to search for signs of life on planets around other stars. It is the next flagship astrophysics mission after the Nancy Grace Roman Space Telescope. NASA has not published a launch date.',
    source: 'https://science.nasa.gov/astrophysics/programs/habitable-worlds-observatory/',
  },
]

