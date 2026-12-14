
import type { LaunchPhase } from '../scene/bodies/LaunchReplayDialog'

export type LaunchTelescope = 'hubble' | 'webb' | 'roman'
type Stage = 'stack' | 'core' | 'upper' | 'coast' | 'open' | 'release' | 'deployed'
export type TelescopeLaunchPhase = LaunchPhase & { stage: Stage }
type Launch = {
  title: string; rocket: string; site: string; photo: string; photoCredit: string; photoSource: string
  phases: readonly TelescopeLaunchPhase[]
  links: readonly { label: string; href: string }[]
  clips?: Record<string, { title: string; id: string }>
}

const nasa = 'https://science.nasa.gov/'
const hubble = nasa + 'mission/hubble/observatory/missions-to-hubble/'
const roman = nasa + 'mission/roman-space-telescope/roman-launch/'
export const telescopeLaunchDuration = 40

export const telescopeLaunches: Record<LaunchTelescope, Launch> = {
  hubble: {
    title: 'Hubble launch and deployment', rocket: 'Space Shuttle Discovery · STS-31', site: 'Kennedy Space Center · LC-39B, Florida',
    photo: 'hubble-launch', photoCredit: 'NASA', photoSource: nasa + 'image-detail/hubble-launch-discovery/',
    links: [{ label: 'NASA STS-31 flight history', href: 'https://www.nasa.gov/mission/sts-31/' },
      { label: 'NASA deployment account', href: hubble + 'deployment/' },
      { label: 'Original NASA footage', href: nasa + 'svs/hubbles-25th-anniversary-resource-b-roll-collection/' }],
    phases: [
      { at: 0, stage: 'stack', title: 'Liftoff', time: 'April 24, 1990 · 12:33:51 UTC', text: 'Discovery lifted off with five astronauts from Pad 39B. Hubble rode inside the shuttle’s payload bay.' },
      { at: 6, stage: 'core', title: 'Boosters separate', time: 'Early ascent', text: 'The two solid rocket boosters separated. Discovery continued upward on its three main engines, fed by the orange external tank.' },
      { at: 12, stage: 'coast', title: 'Earth orbit', time: 'April 24, 1990 · Flight day 1', text: 'Discovery shut down its main engines, discarded the external tank, and used its orbital maneuvering system to reach an orbit about 330 nautical miles above Earth.' },
      { at: 20, stage: 'open', title: 'Canadarm lifts Hubble', time: 'April 25, 1990 · Flight day 2', text: 'Mission specialist Steven Hawley used the shuttle’s robotic arm to lift Hubble from the payload bay. The crew oversaw deployment of the telescope’s solar arrays and antennas.' },
      { at: 30, stage: 'release', title: 'Hubble released', time: 'April 25, 1990 · Flight day 2', text: 'Discovery released the observatory into low Earth orbit. Hubble’s first-light image followed on May 20.' },
    ],
  },
  webb: {
    title: 'Webb launch and deployment', rocket: 'Ariane 5 · Flight VA256', site: 'Europe’s Spaceport · ELA-3, Kourou, French Guiana',
    photo: 'webb-launch', photoCredit: 'NASA / Bill Ingalls', photoSource: nasa + 'asset/webb/ariane-5-rocket-launch-of-the-jwst-mission/',
    links: [{ label: 'NASA launch account', href: nasa + 'mission/webb/launch/' },
      { label: 'NASA flight milestones', href: nasa + 'blogs/webb/2021/12/24/key-milestones-after-liftoff/' }],
    clips: { separation: { title: 'Original ESA separation footage', id: 'dRqHlta6lr8' } },
    phases: [
      { at: 0, stage: 'stack', title: 'Liftoff', time: 'December 25, 2021 · 12:20 UTC', text: 'Ariane 5 launched with Webb folded inside its fairing. The telescope’s segmented mirror and sunshield were stowed for ascent.' },
      { at: 5, stage: 'core', title: 'Boosters separate', time: 'About T+2 min', text: 'The solid boosters fell away while the central stage continued the climb.' },
      { at: 10, stage: 'open', title: 'Fairing opens', time: 'About T+3 min', text: 'The payload fairing separated as the rocket climbed above the dense atmosphere, exposing the folded telescope to space.' },
      { at: 15, stage: 'upper', title: 'Upper stage takes over', time: 'About T+9 min', text: 'The main stage separated. Ariane 5’s upper stage continued to accelerate Webb onto a trajectory toward Sun–Earth L2.' },
      { at: 23, stage: 'release', title: 'Webb separates', time: 'About T+27 min', text: 'Webb separated from the upper stage. A camera on the stage captured the observatory drifting away above Earth.' },
      { at: 30, stage: 'release', title: 'Solar array opens', time: 'About T+33 min', text: 'Webb unfolded its solar array and began generating its own electrical power. Its mirror and sunshield were still folded at this point.' },
      { at: 36, stage: 'deployed', title: 'Telescope unfolds', time: 'December 2021–January 2022', text: 'The sunshield and mirrors unfolded over the following weeks. Webb reached its orbit around Sun–Earth L2 on January 24, 2022.' },
    ],
  },
  roman: {
    title: 'Roman launch and deployment', rocket: 'SpaceX Falcon Heavy', site: 'Kennedy Space Center · LC-39A, Florida',
    photo: 'roman-launch', photoCredit: 'NASA', photoSource: nasa + 'image-article/apod-2026-august-31-launch-of-the-roman-space-telescope/',
    links: [{ label: 'NASA Roman launch account and footage', href: roman },
      { label: 'NASA flight timeline', href: nasa + 'blogs/roman/2026/08/30/nasa-roman-space-telescope-key-milestones-for-726-a-m-edt-launch/' },
      { label: 'NASA L2 insertion update', href: nasa + 'blogs/roman/2026/12/11/nasas-roman-completes-orbital-insertion-burn-arrives-at-l2/' }],
    phases: [
      { at: 0, stage: 'stack', title: 'Liftoff', time: 'August 30, 2026 · 11:26 UTC', text: 'Falcon Heavy lifted off from Pad 39A with Roman enclosed in its fairing.' },
      { at: 5, stage: 'core', title: 'Side boosters separate', time: 'About T+2 min 27 s', text: 'The side boosters separated and began their return. The center core continued to carry the upper stage and observatory.' },
      { at: 10, stage: 'upper', title: 'Upper stage takes over', time: 'About T+3 min 54 s', text: 'The center core separated and the upper stage ignited. The fairing separated about 21 seconds after stage separation.' },
      { at: 17, stage: 'coast', title: 'Parking orbit', time: 'About T+8 min 28 s', text: 'The first upper-stage burn ended. After a coast in Earth orbit, the stage restarted around T+24 min 33 s to send Roman toward L2.' },
      { at: 26, stage: 'release', title: 'Roman separates', time: 'About T+31 min 31 s', text: 'Roman separated from the upper stage. It established independent flight on a trajectory toward Sun–Earth L2.' },
      { at: 32, stage: 'deployed', title: 'Sun shield opens', time: 'Within about 30 min of separation', text: 'Four outer panels deployed to complete the six-panel Solar Array Sun Shield, which provides power and shades the observatory.' },
      { at: 37, stage: 'deployed', title: 'Insertion at L2', time: 'December 11, 2026', text: 'Roman completed its insertion burn and entered orbit around Sun–Earth L2.' },
    ],
  },
}

