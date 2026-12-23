import type { RefObject } from 'react'
import RoadsterLaunchReplay from './RoadsterLaunchReplay'
import { earthLaunchPadSource, earthLaunchPhase } from './earthLaunchPath'
import type { EarthLaunchReplay } from './earthLaunchPath'
import MissionImage from '../../missions/MissionImage'
import { roadsterColor, roadsterCoverage, roadsterMissionSource, roadsterName, roadsterOrbitSource, useRoadsterEphemerides } from './roadsterTrajectory'
import { missionGroupTone } from '../../missions/missionGroupTone'
import DrawerBack from '../../ui/DrawerBack'

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export default function RoadsterMission({ heading, available, distance, earthLaunch, launchAvailable, onBackToEarth, onBackToMissions, onInspect, onOrbit, onEarthLaunch }: {
  heading: RefObject<HTMLHeadingElement | null>
  available: boolean
  distance: number | null
  onBackToEarth: () => void
  onBackToMissions: () => void
  onInspect: () => void
  onOrbit: () => void
  earthLaunch: EarthLaunchReplay | null
  launchAvailable: boolean
  onEarthLaunch: () => void
}) {
  useRoadsterEphemerides()
  return <>
    <DrawerBack>
      <button type="button" className="quiet" onClick={onBackToEarth}>← Earth</button>
      <button type="button" className="quiet" onClick={onBackToMissions}>← Missions</button>
    </DrawerBack>
    <p className="eyebrow">Falcon Heavy demonstration flight</p>
    <h1 ref={heading} tabIndex={-1} style={{ color: roadsterColor }}>{roadsterName}</h1>
    <p>Falcon Heavy launched Elon Musk’s red Roadster from Kennedy Space Center on February 6, 2018. Starman, a mannequin in a SpaceX suit, rode at the wheel.</p>
    <div className="roadster-launch-chapters">
      <button type="button" className="quiet" onClick={onInspect} disabled={!available}>Inspect Roadster</button>
      <button type="button" className="quiet" onClick={onOrbit} disabled={!available}>View orbit</button>
    </div>
    <RoadsterLaunchReplay onOrbit={onOrbit} orbitAvailable={available} />
    <div className="roadster-launch-chapters">
      <button type="button" className="quiet" disabled={!launchAvailable} onClick={onEarthLaunch}>
        {earthLaunch ? 'Restart Earth liftoff' : 'Replay Earth liftoff'}
      </button>
    </div>
    {earthLaunch && <p className="muted">{earthLaunchPhase(earthLaunch.progress)} &middot; Illustrated path from <a href={earthLaunchPadSource}>Launch Complex 39A</a>. Time compressed and rocket enlarged for visibility.</p>}
    <h2 className="mission-subheading">Distance traveled</h2>
    {distance === null ? <p>Distance unavailable at this date.</p> : <p className="roadster-distance">
      <strong>{number.format(distance)} km</strong> / {number.format(distance / 1.609344)} mi
    </p>}
    <p className="muted">Estimated path length around the Sun, starting with the first bundled JPL sample after Earth departure. Coverage {roadsterCoverage() || 'loading'}.</p>
    <details className="mission-group" data-tone={missionGroupTone('Fun facts')}>
      <summary>Mission notes</summary>
      <div className="mission-entry-body">
        <ul>
          <li>All 27 Merlin first-stage engines fired for liftoff. The two side boosters returned for parallel landings in Florida.</li>
          <li>The Roadster was the test flight’s only payload. It is still attached to the Falcon Heavy upper stage.</li>
          <li>Onboard cameras gave viewers a look over Starman’s shoulder with Earth in the background.</li>
          <li>A solar lap takes about 557 days. In October 2020 the car passed about five million miles from Mars.</li>
          {distance !== null && <li>That distance is roughly {number.format(distance / 384400)} one-way trips from Earth to the Moon.</li>}
        </ul>
      </div>
    </details>
    <MissionImage src={import.meta.env.BASE_URL + 'roadster/starman.webp'}
      title="Starman in Earth orbit" alt="Starman sits in the red Tesla Roadster with Earth behind it"
      caption={<a href="https://commons.wikimedia.org/wiki/File:Elon_Musk%27s_Tesla_Roadster_(40110297852).jpg">SpaceX onboard camera (CC0)</a>} />
    <p className="muted">The orbit view and launch replay use the supplied detailed 3D model of Starman and the Roadster.</p>
    <p className="sources">
      <a href={roadsterMissionSource}>NASA flight history</a>
      <a href={roadsterOrbitSource}>JPL Horizons · object −143205</a>
    </p>
  </>
}
