
import MissionImage from '../missions/MissionImage'
import { missionGroupTone } from '../missions/missionGroupTone'
import TelescopeLaunchReplay from './TelescopeLaunchReplay'
import { telescopeLaunches } from './telescopeLaunches'
import type { LaunchTelescope } from './telescopeLaunches'

const nasa = 'https://science.nasa.gov/'
const hubble = nasa + 'mission/hubble/observatory/missions-to-hubble/'
type FlightPhoto = { file: string; title: string; description: string; source: string; credit: string }

function nasaPhoto(file: string, title: string, description: string, slug: string): FlightPhoto {
  return { file, title, description, source: nasa + 'image-detail/' + slug + '/', credit: 'NASA' }
}

const deployment = nasaPhoto('hubble-deployment', 'Hubble above Discovery’s payload bay', 'The shuttle crew used Canadarm to position Hubble above the bay before release on April 25, 1990.', 'hst-deployment')

const servicing = [
  { id: '1', name: 'Servicing Mission 1 · STS-61', shuttle: 'Endeavour', dates: 'December 2–13, 1993', spacewalks: 5,
    description: 'Astronauts corrected the effects of Hubble’s misshapen primary mirror by installing COSTAR and the Wide Field and Planetary Camera 2, which carried its own corrective optics. They also replaced the solar arrays.',
    photos: [
      nasaPhoto('sts61-costar', 'Kathryn Thornton handles COSTAR', 'Thornton lifts the corrective optics package before it is installed in Hubble.', '28127833015-670c3f0243-o-2'),
      nasaPhoto('sts61-hubble', 'Hubble with new solar arrays', 'A view from Endeavour shows Hubble with its replacement solar arrays stowed alongside the telescope.', '28248597841-0750914c49-o'),
    ] },
  { id: '2', name: 'Servicing Mission 2 · STS-82', shuttle: 'Discovery', dates: 'February 11–21, 1997', spacewalks: 5,
    description: 'The crew installed the Space Telescope Imaging Spectrograph and the Near Infrared Camera and Multi-Object Spectrometer, expanding Hubble’s spectroscopy and infrared capabilities.',
    photos: [
      nasaPhoto('sts82-bay', 'Hubble in Discovery’s cargo bay', 'Hubble sits in Discovery’s payload bay with Australia visible below.', '28023997425-05817a182e-o'),
      nasaPhoto('sts82-spacewalk', 'Servicing a Fine Guidance Sensor', 'Gregory Harbaugh and Joseph Tanner work together at the guidance sensor bay.', '28023994695-5736c1ea69-o'),
    ] },
  { id: '3a', name: 'Servicing Mission 3A · STS-103', shuttle: 'Discovery', dates: 'December 19–27, 1999', spacewalks: 3,
    description: 'Hubble had entered safe mode after gyroscope failures. Discovery’s crew replaced all six gyroscopes, upgraded the computer, and restored the telescope’s ability to observe.',
    photos: [
      nasaPhoto('sts103-spacewalk', 'Astronauts work on Hubble', 'Steven Smith and John Grunsfeld work outside Discovery during the gyroscope replacement mission.', 'eva-3'),
      nasaPhoto('sts103-release', 'Hubble leaves Discovery', 'Hubble floats above Earth after being released at the end of the servicing visit.', 'hubble-space-telescope-hst-4'),
    ] },
  { id: '3b', name: 'Servicing Mission 3B · STS-109', shuttle: 'Columbia', dates: 'March 1–12, 2002', spacewalks: 5,
    description: 'Astronauts installed the Advanced Camera for Surveys, replaced the solar arrays and power control unit, and revived NICMOS with a new cooling system.',
    photos: [
      nasaPhoto('sts109-capture', 'Columbia’s arm holds Hubble', 'The telescope hangs above the shuttle on Columbia’s robotic arm.', '27947790171-849723abba-o'),
      nasaPhoto('sts109-bay', 'Hubble berthed on Columbia', 'Hubble is secured in the shuttle payload bay for servicing.', 'hst-columbia-3'),
    ] },
  { id: '4', name: 'Servicing Mission 4 · STS-125', shuttle: 'Atlantis', dates: 'May 11–24, 2009', spacewalks: 5,
    description: 'The final shuttle visit installed Wide Field Camera 3 and the Cosmic Origins Spectrograph, repaired ACS and STIS, and replaced batteries and gyroscopes.',
    photos: [
      nasaPhoto('sts125-massimino', 'Mike Massimino during the fourth spacewalk', 'Massimino pauses for a photo during the fourth spacewalk of Atlantis’s servicing visit.', '28075653522-aeb5056eb7-o'),
      nasaPhoto('sts125-bay', 'Hubble in Atlantis’s cargo bay', 'Atlantis holds the telescope in its payload bay during the fifth and final shuttle visit.', '28046214380-a8cc17b1d1-o'),
    ] },
] as const

function FlightImage({ photo }: { photo: FlightPhoto }) {
  return <figure className="encounter-photo">
    <MissionImage src={import.meta.env.BASE_URL + 'telescopes/launch/' + photo.file + '.webp'} title={photo.title} alt={photo.description}
      caption={<><span>{photo.credit} · </span><a href={photo.source}>Official image</a></>} />
    <figcaption>{photo.title} · {photo.credit}</figcaption>
  </figure>
}

export default function TelescopeFlightHistory({ telescope }: { telescope: LaunchTelescope }) {
  const launch = telescopeLaunches[telescope]
  const photo: FlightPhoto = {
    file: launch.photo, title: launch.rocket + ' at liftoff',
    description: launch.rocket + ' lifting off from ' + launch.site,
    source: launch.photoSource, credit: launch.photoCredit,
  }
  return <>
    <TelescopeLaunchReplay telescope={telescope} />
    <details className="mission-group" data-tone={missionGroupTone('Orbit and flyby')}>
      <summary>Launch and deployment</summary>
      <div className="mission-group-list">
        <p><strong>{launch.rocket}</strong><br />{launch.site}<br />{launch.phases[0].time}</p>
        <FlightImage photo={photo} />
        {telescope === 'hubble' && <FlightImage photo={deployment} />}
        <p className="sources">{launch.links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}</p>
      </div>
    </details>
    {telescope === 'hubble' && <details className="mission-group" data-tone={missionGroupTone('Orbit and flyby')}>
      <summary>Space shuttle servicing missions ({servicing.length})</summary>
      <div className="mission-group-list">
        {servicing.map(mission => <details className="mission-entry" key={mission.id}>
          <summary><strong>{mission.name}</strong></summary>
          <div className="mission-entry-body">
            <p className="muted">{mission.shuttle} · {mission.dates} · {mission.spacewalks} spacewalks</p>
            <p>{mission.description}</p>
            {mission.photos.map(photo => <FlightImage key={photo.file} photo={photo} />)}
            <p className="sources"><a href={hubble + 'servicing-mission-' + mission.id + '/'}>NASA mission history</a></p>
          </div>
        </details>)}
      </div>
    </details>}
  </>
}

