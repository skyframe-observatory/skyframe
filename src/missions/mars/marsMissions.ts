import type { MarsSite } from '../../scene/bodies/marsSystem'
import perseverance from './perseverance-route.json'
import curiosity from './curiosity-route.json'

export type RoverSurvey = {
  latestSol: number
  latestSite: MarsSite
  route: MarsSite[][]
  photoSites: Record<string, { sol: number; site: MarsSite }>
}

export type MarsMission = {
  name: string
  kind: 'Surface' | 'Orbit and flyby'
  agency: string
  year: number
  source: string
  description: string
  landing?: { name: string; site: MarsSite }
  survey?: RoverSurvey
  pictures?: MarsPicture[]
}

export type MarsPicture = { id: string; title: string; credit: string; article: string; sol?: number }

function picture(id: string, title: string, path: string, credit = 'NASA/JPL-Caltech', sol?: number): MarsPicture {
  return { id, title, credit, article: 'https://science.nasa.gov/' + path + '/', sol }
}

const sitePair = ([longitude, latitude]: number[]): MarsSite => [longitude, latitude]

function normalizeSurvey(data: {
  latestSol: number
  latestSite: number[]
  route: number[][][]
  photoSites: Record<string, { sol: number; site: number[] }>
}): RoverSurvey {
  return {
    ...data,
    latestSite: sitePair(data.latestSite),
    route: data.route.map(segment => segment.map(sitePair)),
    photoSites: Object.fromEntries(Object.entries(data.photoSites).map(([sol, waypoint]) => [sol, { ...waypoint, site: sitePair(waypoint.site) }])),
  }
}

const nasa = 'https://science.nasa.gov/mission/'
const timeline = 'https://nssdc.gsfc.nasa.gov/planetary/chronology_mars.html'
export const marsMissions: MarsMission[] = [
  { name: 'Perseverance', kind: 'Surface', agency: 'NASA', year: 2021, source: nasa + 'mars-2020-perseverance/location-map/', description: 'Explores Jezero Crater and collects samples of rock and sediment.', landing: { name: 'Octavia E. Butler Landing', site: [77.4509, 18.4446] }, survey: normalizeSurvey(perseverance), pictures: [
    picture('westernmost', 'Westernmost selfie', 'photojournal/nasas-perseverance-rover-snaps-westernmost-selfie', 'NASA/JPL-Caltech/MSSS', 1797),
    picture('crocodile', 'Crocodile Bridge panorama', 'photojournal/nasas-perseverance-mars-rover-surveys-crocodile-bridge', 'NASA/JPL-Caltech/ASU/MSSS', 1717),
    picture('dust-devil', 'Dust devil photobombs Perseverance', 'photojournal/dust-devil-photobombs-perseverances-selfie', 'NASA/JPL-Caltech/MSSS', 1500),
    picture('cheyava', 'Selfie with Cheyava Falls', 'resource/perseverances-selfie-with-cheyava-falls', 'NASA/JPL-Caltech/MSSS', 1218),
  ] },
  { name: 'Curiosity', kind: 'Surface', agency: 'NASA', year: 2012, source: nasa + 'msl-curiosity/location-map/', description: 'Climbs Mount Sharp in Gale Crater to study environments that once held water.', landing: { name: 'Bradbury Landing', site: [137.4416, -4.5895] }, survey: normalizeSurvey(curiosity), pictures: [
    picture('gediz', 'Gediz Vallis channel', 'resource/curiosity-views-gediz-vallis-channel', 'NASA/JPL-Caltech/MSSS', 4142),
    picture('mercou', 'Selfie at Mont Mercou', 'photojournal/curiositys-selfie-at-mont-mercou', 'NASA/JPL-Caltech/MSSS', 3070),
  ] },
  { name: 'Ingenuity', kind: 'Surface', agency: 'NASA', year: 2021, source: nasa + 'mars-2020-perseverance/ingenuity-mars-helicopter/', description: 'Made the first powered flights on another planet and flew 72 times. It arrived aboard Perseverance.', landing: { name: 'Mars 2020 arrival site', site: [77.4509, 18.4446] }, pictures: [picture('ingenuity', 'Ingenuity at Valinor Hills', 'photojournal/ingenuity-at-valinor-hills', 'NASA/JPL-Caltech/ASU/MSSS')] },
  { name: 'Zhurong', kind: 'Surface', agency: 'CNSA', year: 2021, source: timeline, description: 'The Tianwen-1 rover explored southern Utopia Planitia.', landing: { name: 'Utopia Planitia', site: [109.925, 25.066] } },
  { name: 'InSight', kind: 'Surface', agency: 'NASA', year: 2018, source: nasa + 'insight/', description: 'Used a seismometer to measure marsquakes and probe the planet’s interior.', landing: { name: 'Elysium Planitia', site: [135.623, 4.502] }, pictures: [picture('insight', "InSight's first selfie", 'photojournal/insights-first-selfie')] },
  { name: 'Phoenix', kind: 'Surface', agency: 'NASA', year: 2008, source: nasa + 'phoenix/', description: 'Dug into the northern plains and confirmed water ice beneath the surface.', landing: { name: 'Vastitas Borealis', site: [-125.75, 68.22] }, pictures: [picture('phoenix', 'Phoenix landing site and deck', 'resource/mars-panorama-of-phoenix-landing-site-and-lander-deck', 'NASA/JPL-Caltech/University of Arizona')] },
  { name: 'Opportunity', kind: 'Surface', agency: 'NASA', year: 2004, source: nasa + 'mer-opportunity/', description: 'Found evidence of past water at Meridiani Planum and explored Endeavour Crater.', landing: { name: 'Eagle Crater', site: [-5.527, -1.946] }, pictures: [picture('opportunity', 'Panorama of Eagle Crater', 'photojournal/eyeing-eagle-crater', 'NASA/JPL/Cornell')] },
  { name: 'Spirit', kind: 'Surface', agency: 'NASA', year: 2004, source: nasa + 'mer-spirit/', description: 'Investigated Gusev Crater and climbed the Columbia Hills.', landing: { name: 'Columbia Memorial Station', site: [175.4729, -14.5692] } },
  { name: 'Pathfinder and Sojourner', kind: 'Surface', agency: 'NASA', year: 1997, source: 'https://science.nasa.gov/resource/mars-pathfinder-landing-site/', description: 'Delivered the first rover to operate on Mars.', landing: { name: 'Ares Vallis', site: [-33.21, 19.17] }, pictures: [picture('pathfinder', 'Pathfinder landing site from orbit', 'resource/mars-pathfinder-landing-site', 'NASA/JPL')] },
  { name: 'Viking 2', kind: 'Surface', agency: 'NASA', year: 1976, source: nasa + 'viking/', description: 'Returned surface panoramas and searched for signs of life in the soil.', landing: { name: 'Utopia Planitia', site: [134.28, 47.67] }, pictures: [picture('viking-2', "Viking 2's first surface image", 'photojournal/viking-lander-2s-first-picture-on-the-surface-of-mars', 'NASA/JPL')] },
  { name: 'Viking 1', kind: 'Surface', agency: 'NASA', year: 1976, source: nasa + 'viking/', description: 'Returned the first images from a long-lived Mars lander.', landing: { name: 'Chryse Planitia', site: [-47.95, 22.27] }, pictures: [picture('viking-1', 'First close-up from the surface of Mars', 'photojournal/first-photograph-taken-on-mars-surface', 'NASA/JPL'), picture('viking-color', 'First color image from Viking 1', 'photojournal/first-color-image-from-viking-lander-1', 'NASA/JPL')] },
  { name: 'Hope', kind: 'Orbit and flyby', agency: 'UAE Space Agency', year: 2021, source: timeline, description: 'Maps Martian weather across local times and seasons.' },
  { name: 'Tianwen-1 orbiter', kind: 'Orbit and flyby', agency: 'CNSA', year: 2021, source: timeline, description: 'Surveyed Mars from orbit and relayed data for Zhurong.' },
  { name: 'Trace Gas Orbiter', kind: 'Orbit and flyby', agency: 'ESA and Roscosmos', year: 2016, source: timeline, description: 'Studies trace gases in the atmosphere and relays surface mission data.' },
  { name: 'MAVEN', kind: 'Orbit and flyby', agency: 'NASA', year: 2014, source: nasa + 'maven/', description: 'Measured the upper atmosphere and how it escapes to space.' },
  { name: 'Mars Orbiter Mission', kind: 'Orbit and flyby', agency: 'ISRO', year: 2014, source: timeline, description: 'India’s first Mars mission demonstrated interplanetary navigation and studied the surface and atmosphere.' },
  { name: 'Mars Reconnaissance Orbiter', kind: 'Orbit and flyby', agency: 'NASA', year: 2006, source: nasa + 'mars-reconnaissance-orbiter/', description: 'HiRISE maps surface detail and the spacecraft relays rover data.', pictures: [{ id: 'phobos', title: 'Phobos through HiRISE', credit: 'NASA/JPL-Caltech/University of Arizona', article: 'https://science.nasa.gov/photojournal/phobos-from-5800-kilometers-color/' }, { id: 'deimos', title: 'Deimos through HiRISE', credit: 'NASA/JPL-Caltech/University of Arizona', article: 'https://science.nasa.gov/photojournal/martian-moon-deimos-in-high-resolution/' }] },
  { name: 'Mars Express', kind: 'Orbit and flyby', agency: 'ESA', year: 2003, source: 'https://www.esa.int/Science_Exploration/Space_Science/Mars_Express', description: 'Studies the surface, atmosphere, and subsurface with a stereo camera, spectrometers, and radar.' },
  { name: 'Mars Odyssey', kind: 'Orbit and flyby', agency: 'NASA', year: 2001, source: nasa + 'odyssey/', description: 'Mapped surface chemistry and used infrared imaging to study geology.', pictures: [picture('odyssey', 'Mars horizon in infrared', 'photojournal/odysseys-themis-views-the-horizon-of-mars', 'NASA/JPL-Caltech/ASU')] },
  { name: 'Mars Global Surveyor', kind: 'Orbit and flyby', agency: 'NASA', year: 1997, source: timeline, description: 'Mapped Mars with cameras, a laser altimeter, and other instruments.' },
  { name: 'Mariner 9', kind: 'Orbit and flyby', agency: 'NASA', year: 1971, source: timeline, description: 'The first spacecraft to orbit another planet. Its images revealed volcanoes and giant canyons.' },
  { name: 'Mariner 4', kind: 'Orbit and flyby', agency: 'NASA', year: 1965, source: timeline, description: 'Returned the first close-up pictures of Mars during a flyby.' },
]

export const marsPhoto = (id: string) => import.meta.env.BASE_URL + 'mars/' + id + '.webp'
