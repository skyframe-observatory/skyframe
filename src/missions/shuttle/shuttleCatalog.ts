import shuttleFlights from './shuttleFlights.json'
import shuttlePurposes from './shuttlePurposes.json'

export const shuttleArchive = 'https://www.nasa.gov/history/space-shuttle-history-resources/'
export const shuttleManifest = 'https://www.nasa.gov/wp-content/uploads/2015/03/537939main_ss-launches-080311.pdf'
export const shuttleTiming = 'https://en.wikipedia.org/wiki/List_of_Space_Shuttle_missions#Launches_and_orbital_flights'
export const shuttleEngineering = 'https://www.nasa.gov/reference/the-space-shuttle/'
export const enterpriseSource = 'https://www.nasa.gov/wp-content/uploads/2022/05/afrc_contributions_to_shuttle_ebook_tagged.pdf#page=117'
export const shuttleColor = '#c6d6ea'

export const shuttleOrbiters = [
  {
    name: 'Enterprise', id: 'OV-101', color: '#d3d8f4',
    description: 'Atmospheric test orbiter. It flew behind and released from a modified Boeing 747 at Edwards Air Force Base.',
    patch: 'Approach and Landing Test patch', patchSource: 'https://www.nasa.gov/image-article/patch-space-shuttle-approach-landing-test-program-sca-crew/',
  },
  {
    name: 'Columbia', id: 'OV-102', color: '#ff9294',
    description: 'The first orbiter to reach space. Its missions ranged from early flight tests to laboratory research.',
    patch: 'STS-1 patch', patchSource: 'https://www.nasa.gov/mission/sts-1/',
  },
  {
    name: 'Challenger', id: 'OV-099', color: '#83daf1',
    description: 'Originally a structural test article, Challenger became the second Shuttle to fly in orbit.',
    patch: 'STS-6 patch', patchSource: 'https://images.nasa.gov/details/S82-39531',
  },
  {
    name: 'Discovery', id: 'OV-103', color: '#96aeff',
    description: 'The most flown orbiter. It launched Hubble and flew both post-accident return-to-flight missions.',
    patch: 'STS-41D patch', patchSource: 'https://www.nasa.gov/mission/sts-41d/',
  },
  {
    name: 'Atlantis', id: 'OV-104', color: '#ffb582',
    description: 'Atlantis flew to Mir and the ISS and closed the Shuttle program with STS-135.',
    patch: 'STS-51J patch', patchSource: 'https://www.nasa.gov/mission/sts-51j/',
  },
  {
    name: 'Endeavour', id: 'OV-105', color: '#f5dd83',
    description: 'The last orbiter built. It carried out the first Hubble service mission and delivered the Unity module to the ISS.',
    patch: 'STS-49 patch', patchSource: 'https://www.nasa.gov/mission/sts-49/',
  },
] as const

export type ShuttleFlight = typeof shuttleFlights[number] & { purpose: string }
export const flights: ShuttleFlight[] = shuttleFlights.map(flight => ({
  ...flight,
  purpose: shuttlePurposes[flight.id as keyof typeof shuttlePurposes],
}))

export const enterpriseFreeFlights = [
  { date: '1977-08-12', detail: 'Fred Haise and Gordon Fullerton flew the first independent glide and landing.' },
  { date: '1977-09-13', detail: 'Joe Engle and Richard Truly flew the second release test with the tail cone installed.' },
  { date: '1977-09-23', detail: 'Haise and Fullerton tested the microwave landing system during the approach.' },
  { date: '1977-10-12', detail: 'Engle and Truly flew the first free flight with the tail cone removed.' },
  { date: '1977-10-26', detail: 'Haise and Fullerton completed the final approach and landing test.' },
]

export const shuttleMilestones: Readonly<Record<string, string>> = {
  'STS-7': 'Sally Ride became the first American woman in space.',
  'STS-9': 'The crew ran experiments around the clock in two shifts.',
  'STS-41-B': 'Bruce McCandless and Robert Stewart made the first untethered spacewalks.',
  'STS-41-G': 'Kathryn Sullivan became the first American woman to walk in space.',
  'STS-51-L': 'Challenger and all seven crew were lost during ascent, 73 seconds after liftoff.',
  'STS-63': 'Eileen Collins became the first woman to pilot a Shuttle.',
  'STS-95': 'At age 77, John Glenn returned to orbit aboard Discovery.',
  'STS-133': 'This was Discovery?s final flight.',
  'STS-134': 'This was Endeavour?s final flight.',
  'STS-135': 'This was the final flight of the Shuttle program.',
}

const launchHighlights = 'https://plus.nasa.gov/video/best-of-the-best-provides-new-views-commentary-of-shuttle-launches/'
export const shuttleVideos: Readonly<Record<string, string>> = {
  'STS-31': 'https://plus.nasa.gov/video/sts-31-mission-highlights/',
  'STS-114': 'https://plus.nasa.gov/video/sts-114-mission-highlights/',
  'STS-117': launchHighlights,
  'STS-122': 'https://plus.nasa.gov/video/sts-122-mission-highlights/',
  'STS-125': 'https://science.nasa.gov/svs/hubble-archive-servicing-mission-4-sts-125/',
  'STS-134': 'https://plus.nasa.gov/video/sts-134-the-final-countdown/',
  'STS-135': 'https://plus.nasa.gov/video/sts-135-final-launch-of-the-space-shuttle-program/',
  'STS-3': 'https://plus.nasa.gov/video/sts-3-mission-highlights/',
  'STS-6': 'https://plus.nasa.gov/video/sts-6-mission-highlights/',
  'STS-8': 'https://plus.nasa.gov/video/sts-8-mission-highlights/',
  'STS-9': 'https://plus.nasa.gov/video/sts-9-mission-highlights/',
  'STS-26': 'https://plus.nasa.gov/video/sts-26-mission-highlights/',
  'STS-45': 'https://plus.nasa.gov/video/sts-45-mission-highlights/',
  'STS-49': 'https://plus.nasa.gov/video/sts-49-mission-highlights/',
  'STS-53': 'https://plus.nasa.gov/video/sts-53-mission-highlights/',
  'STS-61': 'https://plus.nasa.gov/video/sts-61-mission-highlights/',
  'STS-62': 'https://plus.nasa.gov/video/sts-62-mission-highlights/',
  'STS-67': 'https://plus.nasa.gov/video/sts-67-mission-highlights/',
  'STS-76': 'https://plus.nasa.gov/video/sts-76-mission-highlights/',
  'STS-83': 'https://plus.nasa.gov/video/sts-83-mission-highlights/',
  'STS-88': 'https://plus.nasa.gov/video/sts-88-mission-highlights/',
  'STS-97': 'https://plus.nasa.gov/video/sts-97-mission-highlights/',
  'STS-98': 'https://plus.nasa.gov/video/sts-98-mission-highlights/',
  'STS-100': 'https://plus.nasa.gov/video/sts-100-mission-highlights/',
  'STS-102': 'https://plus.nasa.gov/video/sts-102-mission-highlights/',
  'STS-104': 'https://plus.nasa.gov/video/sts-104-mission-highlights/',
  'STS-105': 'https://plus.nasa.gov/video/sts-105-mission-highlights/',
  'STS-106': 'https://plus.nasa.gov/video/sts-106-mission-highlights/',
  'STS-108': 'https://plus.nasa.gov/video/sts-108-mission-highlights/',
  'STS-109': 'https://plus.nasa.gov/video/sts-109-mission-highlights/',
  'STS-112': 'https://plus.nasa.gov/video/sts-112-mission-highlights/',
  'STS-113': 'https://plus.nasa.gov/video/sts-113-mission-highlights/',
  'STS-120': 'https://plus.nasa.gov/video/sts-120-mission-highlights/',
  'STS-124': 'https://plus.nasa.gov/video/sts-124-mission-highlights/',
  'STS-7': 'https://plus.nasa.gov/video/sts-7-launch-and-land/',
  'STS-41-B': 'https://plus.nasa.gov/video/sts-41b-mission-highlights/',
  'STS-41-C': 'https://plus.nasa.gov/video/sts-41c-mission-highlights/',
  'STS-61-C': 'https://plus.nasa.gov/video/sts-61-c-mission-highlights/',
  'STS-91': 'https://plus.nasa.gov/video/sts-91mission-highlights/',
}

export function launchStamp(launch: string) {
  return launch.replace('T', ' ').replace('Z', ' UTC')
}
