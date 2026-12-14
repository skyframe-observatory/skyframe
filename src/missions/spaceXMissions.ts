import type { BodyId } from './BodyMission'
import type { MissionMilestone } from './upcomingMissions'

export const spaceXMissions: Partial<Record<BodyId, MissionMilestone[]>> = {
  mars: [
    {
      id: 'starship-mars', name: 'Starship to Mars', agency: 'SpaceX',
      milestone: 'Mission proposal · Launch date unconfirmed',
      description: 'SpaceX is developing Starship for eventual cargo and crew transport to Mars. The company describes a mission architecture, with no firm Mars flight date published.',
      source: 'https://www.spacex.com/mars',
    },
  ],
  deimos: [
    {
      id: 'hera-deimos', name: 'Hera’s Deimos flyby', agency: 'ESA · Falcon 9 launch by SpaceX',
      milestone: 'Flyby completed · March 12, 2025',
      description: 'During a Mars gravity assist on its way to the Didymos system, Hera imaged the side of Deimos that normally faces away from Mars.',
      source: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-asteroid-mission-spies-mars-s-deimos-moon',
      marsImage: { id: 'hera-deimos', title: 'Hera sees Deimos against Mars', alt: 'Dark Deimos silhouetted against brighter Martian terrain', credit: 'ESA / Hera Asteroid Framing Camera (resized)' },
    },
  ],
  moon: [
    {
      id: 'starship-hls', name: 'Starship Human Landing System', agency: 'NASA / SpaceX · Lunar lander development',
      milestone: 'In development · Artemis',
      description: 'SpaceX is developing a lunar Starship to transport astronauts between lunar orbit and the surface. NASA says readiness will determine which provider flies the first Artemis landing.',
      source: 'https://www.nasa.gov/missions/artemis/nasa-partners-accelerate-lander-development-for-2028-moon-missions/',
    },
    {
      id: 'starship-lunar-cargo', name: 'Starship lunar cargo', agency: 'SpaceX',
      milestone: 'Proposed service · No earlier than 2028',
      description: 'SpaceX advertises cargo delivery to the lunar surface using Starship and in-orbit refilling. This is a proposed service window.',
      source: 'https://new.spacex.com/humanspaceflight/moon',
    },
    {
      id: 'griffin-1', name: 'Griffin-1', agency: 'Astrobotic / NASA · Falcon Heavy launch contracted',
      milestone: 'Planned lunar delivery',
      description: 'Griffin is designed to deliver payloads to the lunar south pole region. NASA identifies Falcon Heavy as its launch vehicle.',
      source: 'https://www.jpl.nasa.gov/news/nasa-jpl-testing-readies-voyager-technologies-lander-for-moon-mission/',
    },
    {
      id: 'im-2', name: 'IM-2 Athena', agency: 'Intuitive Machines / NASA · Falcon 9 launch by SpaceX',
      milestone: 'Surface mission ended · March 2025',
      description: 'Athena touched down near the lunar south pole. Its final orientation limited power and shortened operations, though NASA received payload data.',
      source: 'https://www.nasa.gov/news-release/nasa-receives-some-data-before-intuitive-machines-ends-lunar-mission/',
    },
    {
      id: 'lunar-trailblazer', name: 'Lunar Trailblazer', agency: 'NASA · Falcon 9 rideshare by SpaceX',
      milestone: 'Mission ended after the February 2025 launch',
      description: 'NASA’s water-mapping orbiter rode with IM-2. Contact was lost after launch, before lunar mapping could begin.',
      source: 'https://science.nasa.gov/mission/lunar-trailblazer/',
    },
    {
      id: 'blue-ghost-1', name: 'Blue Ghost Mission 1', agency: 'Firefly Aerospace / NASA · Falcon 9 launch by SpaceX',
      milestone: 'Landed · March 2, 2025',
      description: 'Blue Ghost landed in Mare Crisium and operated NASA science payloads for more than 14 days.',
      source: 'https://fireflyspace.com/news/blue-ghost-mission-1-live-updates/',
    },
    {
      id: 'hakuto-r-2', name: 'HAKUTO-R Mission 2 (RESILIENCE)', agency: 'ispace · Falcon 9 launch by SpaceX',
      milestone: 'Landing attempt unsuccessful · June 2025',
      description: 'RESILIENCE shared the Blue Ghost launch. ispace lost contact during descent and concluded the lander struck the surface.',
      source: 'https://www.ispace-inc.com/2025/06/06/status-update-on-ispace-mission-2-smbc-x-hakuto-r-venture-moon/',
    },
    {
      id: 'im-1', name: 'IM-1 Odysseus', agency: 'Intuitive Machines / NASA · Falcon 9 launch by SpaceX',
      milestone: 'Landed · February 22, 2024',
      description: 'Odysseus reached the lunar south polar region and transmitted data from the surface.',
      source: 'https://www.nasa.gov/news-release/nasa-tech-contributes-to-soft-moon-landing-agency-science-underway/',
    },
    {
      id: 'hakuto-r-1', name: 'HAKUTO-R Mission 1', agency: 'ispace · Falcon 9 launch by SpaceX',
      milestone: 'Landing attempt unsuccessful · April 2023',
      description: 'ispace reached lunar orbit before losing contact during the landing attempt.',
      source: 'https://2022.ispace-inc.com/news-en/?p=4691',
    },
    {
      id: 'danuri', name: 'Danuri (KPLO)', agency: 'KARI · Falcon 9 launch by SpaceX',
      milestone: 'Lunar orbiter · Launched August 2022',
      description: 'South Korea’s first lunar orbiter carries cameras and instruments to map the Moon, including NASA’s ShadowCam for permanently shadowed terrain.',
      source: 'https://www.kari.re.kr//eng/article/BBSMSTR_000000000031/17974',
    },
    {
      id: 'beresheet', name: 'Beresheet', agency: 'SpaceIL / Israel Aerospace Industries · Falcon 9 rideshare by SpaceX',
      milestone: 'Landing attempt unsuccessful · April 2019',
      description: 'Beresheet entered lunar orbit and reached the surface during a failed landing attempt in Mare Serenitatis.',
      source: 'https://science.nasa.gov/moon/missions/',
    },
  ],
  jupiter: [
    {
      id: 'europa-clipper', name: 'Europa Clipper', agency: 'NASA · Falcon Heavy launch by SpaceX',
      milestone: 'En route · Jupiter arrival targeted for 2030',
      description: 'The spacecraft will orbit Jupiter and make repeated flybys of Europa to investigate its ice shell, ocean, and potential habitability. Its Mars encounter is replayable in the Mars catalog.',
      source: 'https://science.nasa.gov/mission/europa-clipper/mission-faq/',
    },
  ],
  saturn: [
    {
      id: 'dragonfly', name: 'Dragonfly to Titan', agency: 'NASA · Falcon Heavy launch contracted to SpaceX',
      milestone: 'In development · Launch no earlier than July 2028',
      description: 'Dragonfly is a rotorcraft lander that will fly between sites on Titan to study its chemistry and habitability.',
      source: 'https://www.nasa.gov/news-release/nasa-awards-launch-services-contract-for-dragonfly-mission/',
    },
  ],
  sun: [
    {
      id: 'solar-1', name: 'SOLAR-1 (formerly SWFO-L1)', agency: 'NOAA / NASA · Falcon 9 launch by SpaceX',
      milestone: '2025 · Launch / 2026 · Sun–Earth L1 orbit',
      description: 'Launched alongside IMAP. It measures the incoming solar wind and uses the CCOR-2 coronagraph to track coronal mass ejections for space-weather forecasting.',
      source: 'https://science.nasa.gov/mission/solar-1/',
    },
    {
      id: 'imap', name: 'IMAP', agency: 'NASA · Falcon 9 launch by SpaceX',
      milestone: 'Launched · September 2025',
      description: 'The Interstellar Mapping and Acceleration Probe samples the solar wind and maps the edge of the Sun’s heliosphere.',
      source: 'https://science.nasa.gov/mission/imap/',
    },
    {
      id: 'punch', name: 'PUNCH', agency: 'NASA · Falcon 9 launch by SpaceX',
      milestone: 'Launched · March 2025',
      description: 'Four spacecraft image how the outer corona turns into the solar wind. They shared the launch with NASA’s SPHEREx observatory.',
      source: 'https://science.nasa.gov/mission/PUNCH/',
    },
    {
      id: 'dscovr', name: 'DSCOVR', agency: 'NOAA / NASA · Falcon 9 launch by SpaceX',
      milestone: 'Launched · February 2015',
      description: 'From near Sun–Earth L1, DSCOVR monitors the solar wind and captures full-disc Earth images with EPIC.',
      source: 'https://science.nasa.gov/mission/dscovr/',
    },
  ],
}
