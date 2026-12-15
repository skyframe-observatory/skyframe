import type { UranusMoonId } from '../../scene/bodies/uranusSystem'
import type { EncounterPhoto, OuterSystemEncounter, OuterSystemMission } from '../OuterSystemMissionCatalog'

const nasa = 'https://science.nasa.gov/'
const voyagerCredit = 'NASA / JPL'
function voyager(file: string, title: string, caption: string, article: string): EncounterPhoto {
  return { file: 'uranus/' + file + '.webp', title, caption, credit: voyagerCredit, source: nasa + 'photojournal/' + article + '/' }
}

export const uranusMoonPhotos: Record<UranusMoonId, EncounterPhoto[]> = {
  puck: [voyager('puck', 'Voyager 2’s view of Puck', 'Several impact craters can be seen on Uranus’s largest inner moon.', 'uranus-moon-1985u1')],
  miranda: [
    voyager('miranda', 'Miranda’s patchwork terrain', 'Voyager 2 assembled this detailed view from frames of Miranda’s cratered and grooved southern terrain.', 'miranda-high-resolution-mosaic'),
    voyager('miranda-fault', 'A giant fault on Miranda', 'A steep cliff cuts across the rugged terrain photographed during the close pass.', 'miranda-high-resolution-of-large-fault'),
  ],
  ariel: [
    voyager('ariel', 'Ariel in color', 'Long valleys cross the cratered southern hemisphere in Voyager’s best color view.', 'ariel-highest-resolution-color-picture'),
    voyager('ariel-valleys', 'Ariel’s crossing valleys', 'This detail shows how deep valleys cut across one another and through older terrain.', 'ariels-transecting-valleys'),
  ],
  umbriel: [voyager('umbriel', 'Umbriel near closest approach', 'Umbriel’s dark terrain is densely cratered. A bright ring inside Wunda stands out near the top of the disk.', 'umbriel-at-closest-approach')],
  titania: [
    voyager('titania', 'Titania in color', 'The color composite shows craters and long fractures in the largest Uranian moon.', 'titania-high-resolution-color-composite'),
    voyager('titania-faults', 'Titania in Voyager’s finest detail', 'The highest-resolution Voyager view shows faults crossing older craters.', 'titania-highest-resolution-voyager-picture'),
  ],
  oberon: [voyager('oberon', 'Oberon near closest approach', 'Bright rays and dark crater floors are visible on the outermost of the large Uranian moons.', 'oberon-at-voyager-closest-approach')],
}

export const uranusVoyagerGallery = [
  voyager('montage', 'The five largest moons', 'A Voyager 2 montage compares the five major moons and their different surfaces.', 'uranus-montage-of-uranus-five-largest-satellites'),
  voyager('family', 'Approach family portrait', 'The five major moons appear in order from Miranda to Oberon in these early approach views.', 'uranus-family-portrait'),
  voyager('inner-moons', 'Newly discovered inner moons', 'Three of the small satellites Voyager 2 discovered appear in this approach frame.', 'uranus-satellites'),
]

export const uranusEncounters: OuterSystemEncounter[] = [
  { id: 'uranus-voyager-2', label: 'Uranus · January 24, 1986', note: 'Voyager 2 measured the atmosphere and magnetic field, found new rings and moons, and used Uranus’s gravity to continue toward Neptune. The archived closest sample is 18:00 UTC at about 107,160 km from Uranus’s center.' },
  { id: 'uranus-voyager-2-miranda', label: 'Miranda close flyby', note: 'The closest encounter with a major Uranian moon resolved Miranda’s grooved regions and steep fault scarps. The archived closest sample is 17:05 UTC at about 28,353 km from Miranda’s center, inside the documented January 24 encounter window.' },
  { id: 'uranus-voyager-2-ariel', label: 'Ariel encounter', note: 'Voyager photographed canyons and cratered terrain in Ariel’s illuminated southern hemisphere.' },
  { id: 'uranus-voyager-2-umbriel', label: 'Umbriel encounter', note: 'Voyager saw a dark, heavily cratered moon with a bright deposit inside the crater Wunda.' },
  { id: 'uranus-voyager-2-titania', label: 'Titania encounter', note: 'The spacecraft recorded long fractures crossing older impact craters.' },
  { id: 'uranus-voyager-2-oberon', label: 'Oberon encounter', note: 'Voyager’s approach images show bright crater rays and dark deposits on crater floors.' },
  { id: 'uranus-voyager-2-puck', label: 'Puck encounter', note: 'Voyager discovered the largest small inner moon of Uranus in approach images and obtained a closer view showing craters.' },
]

export const uranusMissions: OuterSystemMission[] = [
  { id: 'voyager-2', group: 'Orbit and flyby', name: 'Voyager 2', period: '1986', agency: 'NASA / JPL',
    description: 'The only spacecraft to visit Uranus. It flew past on January 24, 1986 and returned the first close views of its atmosphere, rings, and moons.',
    source: nasa + 'gallery/voyager-at-uranus/', moons: ['puck', 'miranda', 'ariel', 'umbriel', 'titania', 'oberon'] },
  { id: 'webb', group: 'Observatories', name: 'James Webb Space Telescope', period: '2023–present', agency: 'NASA / ESA / CSA',
    description: 'Webb’s infrared views show faint rings and seasonal polar clouds. A 2025 observation also revealed the inner moon S/2025 U 1.',
    source: nasa + 'asset/webb/uranus-new-moon-annotated/', moons: ['puck', 'miranda'],
    galleryIds: ['uranus-discovery-webb', 'uranus-webb-wide', 'uranus-rings'] },
  { id: 'hubble', group: 'Observatories', name: 'Hubble Space Telescope', period: '1990s–present', agency: 'NASA / ESA',
    description: 'Hubble tracked Uranus’s changing seasons and imaged its faint rings and inner moons from Earth orbit.',
    source: nasa + 'missions/hubble/20-year-hubble-study-of-uranus-yields-new-atmospheric-insights/', moons: ['puck'],
    galleryIds: ['uranus-hubble-seasons', 'uranus-hubble-moons', 'uranus-hubble-atmosphere'] },
  { id: 'keck', group: 'Observatories', name: 'Keck Observatory', period: '2012 image', agency: 'W. M. Keck Observatory',
    description: 'Keck’s adaptive optics resolved bright clouds, bands, and storms in near-infrared light from Earth.',
    source: nasa + 'resource/uranus-in-detail/', moons: [], galleryIds: ['uranus-keck-clouds'] },
  { id: 'vla', group: 'Observatories', name: 'Very Large Array', period: '2021–2022 data', agency: 'NSF / NRAO / JPL',
    description: 'Microwave observations revealed a persistent warm feature near Uranus’s north pole consistent with a cyclone.',
    source: nasa + 'photojournal/uranus-cyclone-with-color-added/', moons: [], galleryIds: ['uranus-polar-cyclone'] },
  { id: 'europa-clipper', group: 'Observatories', name: 'Europa Clipper', period: '2025 image', agency: 'NASA / JPL',
    description: 'While cruising to Jupiter, Clipper’s star tracker photographed Uranus as a point of light from about 3.2 billion km away.',
    source: nasa + 'photojournal/europa-clipper-captures-uranus-with-star-tracker-camera/', moons: [],
    galleryIds: ['uranus-clipper-star-tracker'] },
  { id: 'uranus-orbiter-probe', group: 'Concepts', name: 'Uranus Orbiter and Probe', period: 'Mission study', agency: 'NASA / JPL',
    description: 'The decadal-survey study pairs a long-lived orbiter with an atmospheric entry probe. The proposed tour would investigate the rings, magnetic field, and major moons.',
    source: nasa + 'wp-content/uploads/2023/10/uranus-orbiter-and-probe.pdf', moons: ['miranda', 'ariel', 'umbriel', 'titania', 'oberon'] },
]
