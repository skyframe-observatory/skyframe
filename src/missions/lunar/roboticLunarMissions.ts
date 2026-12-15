import type { Landing, LunarMission } from './lunarMissions'

const chronology = 'https://science.nasa.gov/moon/missions/'
const coordinates = 'https://lroc.im-ldi.com/data/support/downloads/2016_LROC_Coordinates_of_Human_Features.pdf'
const lroc = 'NASA/Goddard/Arizona State University'
const luna9 = 'https://science.nasa.gov/resource/first-photo-from-the-surface-of-the-moon/'
const surveyor = 'https://science.nasa.gov/mission/surveyor-1/'
const change3 = 'https://science.nasa.gov/resource/change-lunar-rover-landing-site/'
const change6 = 'https://www.nasa.gov/centers-and-facilities/goddard/nasas-lro-spots-chinas-change-6-spacecraft-on-lunar-far-side/'
const chandrayaan = 'https://www.nasa.gov/image-article/nasas-lro-observes-chandrayaan-3-landing-site/'

function site(name: string, date: string, lat: number, lon: number, photoSource = coordinates): Landing {
  return { name, date, lat, lon, photoSource }
}

function image(file: string, alt: string, caption: string, source: string) {
  return { file, alt, caption, source, archive: true }
}

function lunaImage(number: number) {
  return image('luna-' + number + '.jpg', 'LRO view of the Luna ' + number + ' landing site', lroc,
    'https://lroc.im-ldi.com/featured_sites/luna-' + number + '/site_images')
}

const odysseus = 'https://www.nasa.gov/image-article/nasas-lro-views-intuitive-machines-1-landing-site/'

export const roboticLunarMissions: LunarMission[] = [
  { id: 'change-6', name: 'Chang’e 6', period: '2024', status: 'CNSA · Far-side sample return',
    description: 'Returned the first samples from the far side of the Moon, collected in the Apollo basin.',
    source: change6, landing: site('Apollo basin', '2024-06-01', -42, 206, change6),
    image: image('change-6.png', 'Orbital view of the Chang’e 6 landing site', lroc, change6) },
  { id: 'im-1', name: 'Intuitive Machines 1 (Odysseus)', period: '2024', status: 'NASA CLPS · Commercial lander',
    description: 'Odysseus soft-landed near Malapert A in the south polar region, the first U.S. soft lunar landing since Apollo.',
    source: odysseus, landing: site('Near Malapert A', '2024-02-22', -80.13, -1.44, odysseus) },
  { id: 'chandrayaan-3', name: 'Chandrayaan-3', period: '2023', status: 'ISRO · Lander and rover',
    description: 'Vikram soft-landed in the southern high latitudes and deployed the Pragyan rover.',
    source: chandrayaan, landing: site('Chandrayaan-3 landing site', '2023-08-23', -69.37, 32.35, chandrayaan),
    image: image('chandrayaan-3.png', 'LRO view of Vikram and its shadow', lroc, chandrayaan) },
  { id: 'change-5', name: 'Chang’e 5', period: '2020', status: 'CNSA · Sample return',
    description: 'Returned basalt samples from Oceanus Procellarum near Mons Rümker, the first lunar sample return since Luna 24.',
    source: 'https://science.nasa.gov/mission/change-5/',
    landing: site('Mons Rümker / Oceanus Procellarum', '2020-12-01', 43.0576, -51.916, 'https://lroc.im-ldi.com/featured_sites/change5/') },
  { id: 'change-4', name: 'Chang’e 4 and Yutu-2', period: '2019', status: 'CNSA · Lander and rover',
    description: 'Made the first soft landing on the lunar far side and explored Von Kármán crater in the South Pole–Aitken basin.',
    source: 'https://science.nasa.gov/resource/change-4-landing-site/',
    landing: site('Von Kármán crater', '2019-01-03', -45.4446, 177.5991, 'https://lroc.im-ldi.com/featured_sites/change4/') },
  { id: 'change-3', name: 'Chang’e 3 and Yutu', period: '2013', status: 'CNSA · Lander and rover',
    description: 'Delivered the first Yutu rover to Mare Imbrium.',
    source: change3, landing: site('Mare Imbrium', '2013-12-14', 44.12, -19.51, change3),
    image: image('change-3.jpg', 'Oblique LRO view of the Chang’e 3 landing site', lroc, change3) },
  { id: 'lro', name: 'Lunar Reconnaissance Orbiter', period: '2009', status: 'NASA · Orbiter',
    description: 'Maps lunar terrain, investigates the poles, and photographs historic spacecraft landing sites.',
    source: 'https://science.nasa.gov/mission/lro/about/' },
  { id: 'luna-24', name: 'Luna 24', period: '1976', status: 'USSR · Sample return',
    description: 'Drilled and returned a core from Mare Crisium.',
    source: chronology, landing: site('Mare Crisium', '1976-08-18', 12.7142, 62.2129), image: lunaImage(24) },
  { id: 'luna-21', name: 'Luna 21 and Lunokhod 2', period: '1973', status: 'USSR · Lander and rover',
    description: 'Deployed Lunokhod 2 inside Le Monnier crater to image and sample the local terrain.',
    source: chronology, landing: site('Le Monnier crater', '1973-01-15', 25.9994, 30.4076), image: lunaImage(21) },
  { id: 'luna-20', name: 'Luna 20', period: '1972', status: 'USSR · Sample return',
    description: 'Returned material from the highlands between Mare Fecunditatis and Mare Crisium.',
    source: chronology, landing: site('Highlands near Mare Fecunditatis', '1972-02-21', 3.7863, 56.6242), image: lunaImage(20) },
  { id: 'luna-17', name: 'Luna 17 and Lunokhod 1', period: '1970', status: 'USSR · Lander and rover',
    description: 'Delivered Lunokhod 1, the first remotely operated rover to drive on the Moon.',
    source: chronology, landing: site('Mare Imbrium', '1970-11-17', 38.23764, -35.00163), image: lunaImage(17) },
  { id: 'luna-16', name: 'Luna 16', period: '1970', status: 'USSR · Sample return',
    description: 'Made the first robotic return of lunar soil to Earth, from Mare Fecunditatis.',
    source: chronology, landing: site('Mare Fecunditatis', '1970-09-20', -0.5137, 56.3638), image: lunaImage(16) },
  { id: 'surveyor-7', name: 'Surveyor 7', period: '1968', status: 'NASA · Lander',
    description: 'Studied highland soil near Tycho crater.',
    source: chronology, landing: site('Near Tycho crater', '1968-01-10', -40.9798, -11.6783) },
  { id: 'surveyor-6', name: 'Surveyor 6', period: '1967', status: 'NASA · Lander',
    description: 'Surveyed Sinus Medii and lifted off briefly to measure how its engine disturbed the soil.',
    source: chronology, landing: site('Sinus Medii', '1967-11-10', 0.474, -1.427) },
  { id: 'surveyor-5', name: 'Surveyor 5', period: '1967', status: 'NASA · Lander',
    description: 'Analyzed lunar soil in Mare Tranquillitatis with an alpha-scattering instrument.',
    source: chronology, landing: site('Mare Tranquillitatis', '1967-09-11', 1.455, 23.195) },
  { id: 'surveyor-4', name: 'Surveyor 4', period: '1967', status: 'NASA · Landing attempt',
    description: 'Stopped transmitting shortly before its expected landing.', source: chronology },
  { id: 'surveyor-2', name: 'Surveyor 2', period: '1966', status: 'NASA · Landing attempt',
    description: 'Lost control on the way to the Moon and impacted near Copernicus crater.', source: chronology },
  { id: 'surveyor-3', name: 'Surveyor 3', period: '1967', status: 'NASA · Lander',
    description: 'Landed in Oceanus Procellarum. Apollo 12 later retrieved hardware from the lander.',
    source: 'https://science.nasa.gov/mission/surveyor-3/',
    landing: site('Oceanus Procellarum', '1967-04-20', -3.0162, -23.418),
    image: image('surveyor-3.jpg', 'An Apollo 12 astronaut examines Surveyor 3 on the Moon', 'NASA', 'https://science.nasa.gov/resource/apollo-12-and-surveyor-3/') },
  { id: 'luna-13', name: 'Luna 13', period: '1966', status: 'USSR · Lander',
    description: 'Photographed the surface and measured soil properties in Oceanus Procellarum.',
    source: chronology, landing: site('Oceanus Procellarum', '1966-12-24', 18.868, -62.053) },
  { id: 'surveyor-1', name: 'Surveyor 1', period: '1966', status: 'NASA · Lander',
    description: 'Made the first U.S. soft lunar landing and transmitted images from Oceanus Procellarum.',
    source: surveyor, landing: site('Oceanus Procellarum', '1966-06-02', -2.474, -43.339),
    image: image('surveyor-1.jpg', 'NASA archive image of the Surveyor spacecraft', 'NASA', surveyor) },
  { id: 'luna-9', name: 'Luna 9', period: '1966', status: 'USSR · Lander',
    description: 'Made the first successful soft landing on the Moon and sent back the first photos from its surface. The exact landing spot remains uncertain.',
    source: luna9, image: image('luna-9.jpg', 'Rocky lunar surface photographed by Luna 9', 'Soviet Luna 9 imagery via NASA', luna9) },
]
