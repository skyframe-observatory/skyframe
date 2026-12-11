import type { BodyId } from './BodyMission'
import type { MissionMilestone } from './upcomingMissions'

const marsChronology = 'https://nssdc.gsfc.nasa.gov/planetary/chronology_mars.html'
const solar = 'https://science.nasa.gov/mission/'
const mariner = 'https://nssdc.gsfc.nasa.gov/planetary/mars/mariner.html'
const eclipses = 'https://science.nasa.gov/photojournal/martian-eclipses-deimos-and-phobos/'
const marsExpress = 'https://hrscview.fu-berlin.de/eng/projects/mars/hrsc455-PhobosandDeimos.php'

function image(file: string, title: string, credit: string, source: string) {
  return { file, title, credit, source }
}

const sharedMoonObservations: MissionMilestone[] = [
  { id: 'mars-express', name: 'Mars Express', agency: 'ESA / DLR / FU Berlin',
    milestone: '2009 · Phobos and Deimos photographed together',
    description: 'The High Resolution Stereo Camera observed both moons in the same frame from Mars orbit.',
    source: marsExpress },
  { id: 'opportunity', name: 'Opportunity', agency: 'NASA',
    milestone: '2004 · Solar transits viewed from Mars',
    description: 'Opportunity’s Panoramic Camera recorded both moons passing in front of the Sun.',
    source: eclipses, image: image('eclipses.jpg', 'Phobos and Deimos transits from the Martian surface', 'NASA/JPL/Cornell', eclipses) },
  { id: 'mariner-9', name: 'Mariner 9', agency: 'NASA',
    milestone: '1971–1972 · Observations from Mars orbit',
    description: 'The first spacecraft to orbit Mars photographed both Phobos and Deimos during its survey.',
    source: mariner },
]

export const historicalMissionGroups: Partial<Record<BodyId, { title: string; entries: MissionMilestone[] }>> = {
  sun: { title: 'Solar missions', entries: [
    { id: 'solar-orbiter', name: 'Solar Orbiter', agency: 'ESA / NASA',
      milestone: '2020 · Launch',
      description: 'Combines close-up solar images with measurements of the solar wind. Its Extreme Ultraviolet Imager revealed small brightenings nicknamed campfires.',
      source: solar + 'solar-orbiter/',
      image: image('solar-orbiter.png', 'Solar Orbiter’s first full-Sun images at several wavelengths', 'ESA/NASA/Solar Orbiter/EUI team; PHI and other teams credited at source', 'https://science.nasa.gov/svs/esa-and-nasa-release-first-images-from-solar-orbiter-mission/') },
    { id: 'parker', name: 'Parker Solar Probe', agency: 'NASA',
      milestone: '2018 · Launch',
      description: 'Uses Venus gravity assists to pass through the Sun’s corona and measure the solar wind at its source.',
      source: solar + 'parker-solar-probe/',
      image: image('parker.jpg', 'WISPR view from Parker Solar Probe’s close solar pass', 'NASA/Johns Hopkins APL/Naval Research Laboratory', 'https://science.nasa.gov/svs/the-closest-images-ever-taken-of-the-suns-atmosphere/') },
    { id: 'sdo', name: 'Solar Dynamics Observatory (SDO)', agency: 'NASA',
      milestone: '2010 · Launch',
      description: 'Observes the changing solar atmosphere and magnetic fields in multiple wavelengths from Earth orbit.',
      source: solar + 'sdo/', image: image('sdo.jpg', 'Solar Dynamics Observatory archive image', 'NASA/SDO', solar + 'sdo/') },
    { id: 'stereo', name: 'STEREO A & B', agency: 'NASA',
      milestone: '2006 · Launch',
      description: 'Two spacecraft observed the Sun from different angles to track solar eruptions and study how they travel through space.',
      source: solar + 'stereo/', image: image('stereo.jpg', 'Sun imagery from the STEREO mission', 'NASA/STEREO', solar + 'stereo/') },
    { id: 'soho', name: 'Solar and Heliospheric Observatory (SOHO)', agency: 'ESA / NASA',
      milestone: '1995 · Launch',
      description: 'Observes the Sun and its corona from near Sun–Earth L1. Its LASCO coronagraph tracks eruptions leaving the Sun.',
      source: solar + 'soho/', image: image('soho.jpg', 'SOHO coronagraph view of the Sun’s surroundings', 'ESA/NASA/SOHO', solar + 'soho/') },
  ] },
  phobos: { title: 'Phobos exploration and observations', entries: [
    ...sharedMoonObservations.slice(0, 1),
    { id: 'fobos-grunt', name: 'Fobos-Grunt', agency: 'Roscosmos',
      milestone: '2011 · Sample-return attempt',
      description: 'Intended to collect material from Phobos. The spacecraft failed to leave Earth orbit.',
      source: marsChronology },
    { id: 'mro', name: 'Mars Reconnaissance Orbiter', agency: 'NASA',
      milestone: '2008 · HiRISE imaging',
      description: 'HiRISE photographed Phobos from Mars orbit.',
      source: 'https://science.nasa.gov/photojournal/phobos-from-5800-kilometers-color/',
      marsImage: { id: 'phobos', title: 'Phobos from 5,800 kilometers', alt: 'Phobos and the Stickney crater', credit: 'NASA/JPL-Caltech/University of Arizona' } },
    sharedMoonObservations[1],
    { id: 'phobos-2', name: 'Phobos 2', agency: 'USSR',
      milestone: '1989 · Mars orbit and observations of Phobos',
      description: 'Returned observations before contact was lost. Its two surface probes were never deployed.',
      source: 'https://pdssbn.astro.umd.edu/data_sb/missions/phobos2/index.shtml' },
    { id: 'phobos-1', name: 'Phobos 1', agency: 'USSR',
      milestone: '1988 · Flyby and landing attempt',
      description: 'Lost contact during the cruise to Mars before it could encounter Phobos.',
      source: marsChronology },
    sharedMoonObservations[2],
  ] },
  deimos: { title: 'Deimos observations', entries: [
    { id: 'hera', name: 'Hera', agency: 'ESA',
      milestone: '2025 · Mars gravity assist',
      description: 'Observed the side of Deimos that faces away from Mars. The mission image shows the moon silhouetted against the planet.',
      source: 'https://www.esa.int/ESA_Multimedia/Images/2025/03/Mars_and_Deimos_viewed_by_Hera_s_Asteroid_Framing_Camera' },
    ...sharedMoonObservations.slice(0, 1),
    { id: 'mro', name: 'Mars Reconnaissance Orbiter', agency: 'NASA',
      milestone: '2009 · HiRISE imaging',
      description: 'HiRISE returned a close view of Deimos during its survey from Mars orbit.',
      source: 'https://science.nasa.gov/photojournal/martian-moon-deimos-in-high-resolution/',
      marsImage: { id: 'deimos', title: 'Deimos in high resolution', alt: 'Orbital photograph of Deimos', credit: 'NASA/JPL-Caltech/University of Arizona' } },
    ...sharedMoonObservations.slice(1),
  ] },
}
