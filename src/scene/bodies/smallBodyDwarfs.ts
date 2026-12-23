/**
 * Dwarf planets, shown under Planets & Pluto: Ceres, Eris, Haumea, Makemake and Sedna. They use the same pages, data
 * files and scene as the famous comets and asteroids (see smallBodyObjects.ts), with no spacecraft of ours. Pluto is a
 * planet in this app and keeps its own page. Positions come from JPL Horizons; every date below is UTC.
 *
 * Eris, Haumea, Makemake and Sedna have no published shape model, and none of them has been visited, so each is drawn
 * as a smooth ellipsoid at its measured size, tinted to its approximate color. Only Ceres, which NASA's Dawn orbited,
 * has a real shape model. Sizes, masses and moons are from the papers named in each source link. Dysnomia, Hiʻiaka and
 * Namaka are drawn from 2000 through 2029. Makemake's moon is not, because its orbit is not known well enough to place it.
 */
import type { SmallBodyEvent, SmallBodyMission, SmallBodyMissionId } from './smallBodyMissions'

export const smallBodyDwarfIds = ['ceres', 'eris', 'haumea', 'makemake', 'sedna'] as const

const at = (text: string) => Date.parse(text + 'Z')
const noon = (day: string) => at(day + 'T12:00')
const wiki = (page: string) => 'https://en.wikipedia.org/wiki/' + page
const where = ' Its position comes from the JPL Horizons orbit.'
const dateNote = ' A date without a published hour is placed at 12:00 UTC.'

export const smallBodyDwarfs: SmallBodyMission[] = [
  {
    id: 'ceres', object: true, name: 'Ceres', agency: 'Giuseppe Piazzi, 1801', kind: 'dwarf', years: 'Orbited by Dawn 2015–2018', status: 'ended', color: '#c4b49c', horizons: null,
    tagline: 'The only dwarf planet in the asteroid belt',
    intro: [
      'Ceres is the largest body in the asteroid belt and the only dwarf planet in the inner solar system: about 940 km across, it holds roughly a third of the belt’s mass. Giuseppe Piazzi found it on New Year’s Day 1801 from Palermo, Sicily, at the spot where astronomers had guessed a missing planet should be, between Mars and Jupiter. It was called a planet for about half a century, then an asteroid, and since 2006 a dwarf planet.',
      'NASA’s Dawn spacecraft went into orbit around it on March 6, 2015, the first visit to any dwarf planet. It found a dark, cratered world with a crust rich in clays and carbonates, a lone 4 km mountain called Ahuna Mons that is probably a frozen mud volcano, and more than 100 bright areas. The brightest, in Occator Crater, are sodium carbonate salts left behind when salty water from below reached the surface.',
      'Dawn ran out of the fuel it needs to point its antenna in October 2018 and is still circling Ceres, and will for decades. Ceres takes 4.6 years to go around the Sun, and a day on it is about 9 hours long.',
    ],
    targets: [
      { key: 'ceres', name: '1 Ceres', kind: 'dwarf', blurb: 'The largest object in the asteroid belt, a rocky and icy world that has a thin crust over a mixture of rock and ice, and may have salty water below.',
        facts: [
          { label: 'Mass', value: '9.38 × 10²⁰ kg, about 1/80 of the Moon’s, from the Small-Body Database’s GM' },
          { label: 'Surface gravity', value: 'about 0.28 m/s², under 3% of Earth’s' },
          { label: 'Surface', value: 'Dark, carbon-rich crust with clays and carbonates; ice close under the surface, especially near the poles; bright salt deposits in Occator Crater' },
          { label: 'Moons', value: 'None' },
        ] },
    ],
    notes: [
      'The shape drawn is NASA’s model from Dawn’s measurements, with Dawn’s colors, at its real size. Dawn’s own trajectory is on the Dawn page.',
      'Ceres was the first object of its kind found, and astronomers first called it a planet. When more bodies were found in the same region, from 1802 on, it was reclassified as an asteroid, and in 2006 it became a dwarf planet: a body massive enough to be round, but one that shares its orbit with others.',
      'The path is a JPL Horizons orbit from 1801 to 2100, sampled every 45 days.',
    ],
    sources: [
      { label: 'NASA · Ceres', url: 'https://science.nasa.gov/dwarf-planets/ceres/' },
      { label: 'NASA · Dawn', url: 'https://science.nasa.gov/mission/dawn/' },
      { label: 'Wikipedia · Ceres', url: wiki('Ceres_(dwarf_planet)') },
    ],
  },
  {
    id: 'eris', object: true, name: 'Eris', agency: 'Mike Brown, Chad Trujillo and David Rabinowitz, 2005', kind: 'dwarf', years: 'Found in 2005', status: 'ended', color: '#e7e9ee', horizons: null,
    tagline: 'The dwarf planet that demoted Pluto',
    intro: [
      'Eris is the most massive dwarf planet known, about 27% heavier than Pluto, and the ninth most massive body orbiting the Sun. A team led by Mike Brown at Caltech found it in 2005 in images taken at Palomar Observatory. They first thought they had found a tenth planet. Because it is as big as Pluto, its discovery forced astronomers to decide what a planet is, and in August 2006 the International Astronomical Union defined planets, which put Pluto and Eris in the new class of dwarf planets.',
      'Eris is a long way from the Sun, now about 95 AU, 95 times as far as Earth, so far that sunlight takes about 13 hours to reach it and is about 1/9,000 as bright as at Earth. It follows an orbit that takes 560 years, and it passed its farthest point in 1977 and is on its way in.',
      'Its surface is covered with methane ice and reflects about 96% of the light that hits it, brighter than fresh snow. It has one known moon, Dysnomia, named for the goddess of lawlessness, who is the daughter of Eris, the Greek goddess of discord.',
    ],
    targets: [
      { key: 'eris', name: '136199 Eris', kind: 'dwarf', blurb: 'A bright, icy world about the size of Pluto, on a long orbit tilted 44° from the plane of the planets.',
        published: { diameter: '2326 km', albedo: '0.96' }, tint: [0.88, 0.88, 0.86],
        facts: [
          { label: 'Mass', value: '1.66 × 10²² kg, about 1/360 of Earth’s and 27% more than Pluto’s' },
          { label: 'Moon', value: 'Dysnomia, found September 10, 2005, about 700 km wide (uncertain), orbiting every 15.8 days about 37,000 km out' },
          { label: 'Surface', value: 'Methane ice, one of the most reflective surfaces in the solar system; about −240 °C' },
          { label: 'Size', value: 'Measured when Eris passed in front of a star on November 6, 2010. Pluto is 2,377 km wide, a little larger, but less massive' },
        ] },
      { key: 'dysnomia', name: 'Dysnomia', kind: 'moon', blurb: 'Eris’s only known moon, found in 2005. Its orbit gave the first measurement of Eris’s mass.',
        published: { diameter: '700 km', albedo: '0.04' }, tint: [0.32, 0.3, 0.28],
        facts: [
          { label: 'Size', value: 'About 700 km across. The radius from JPL is 350 ± 58 km, so the size is uncertain' },
          { label: 'Orbit', value: 'Every 15.8 days, about 37,000 km from Eris' },
          { label: 'Surface', value: 'Dark, reflecting about 4% of the light that hits it' },
        ] },
    ],
    notes: [
      'No spacecraft has visited Eris and no shape model exists, so it is drawn as a smooth sphere at its measured size, in a pale gray color. The craters, mountains and any other features are unknown, and it is not drawn as photographed.',
      'Dysnomia is drawn beside Eris from January 1, 2000 through December 31, 2029. Its shape has not been measured, so it is a sphere at about 700 km.',
      'Its orbit is tilted 44° and is much more elongated than that of the planets. The path is a JPL Horizons orbit from 1600 to 2500, sampled every two years.',
      'Eris was nicknamed Xena by its discoverers, after the television heroine. Its official name was chosen in September 2006.',
      'The Orbits panel can draw Eris’s whole orbit with the other dwarf planets.',
    ],
    sources: [
      { label: 'NASA · Eris', url: 'https://science.nasa.gov/dwarf-planets/eris/' },
      { label: 'Wikipedia · Eris', url: wiki('Eris_(dwarf_planet)') },
      { label: 'Sicardy et al. 2011 · Size and shape of Eris', url: 'https://www.nature.com/articles/nature10550' },
    ],
  },
  {
    id: 'haumea', object: true, name: 'Haumea', agency: 'Mike Brown’s team and José Luis Ortiz’s team, 2004–2005', kind: 'dwarf', years: 'Found in 2005', status: 'ended', color: '#8fc3ff', horizons: null,
    tagline: 'A spinning, egg-shaped world with a ring',
    intro: [
      'Haumea is a dwarf planet in the Kuiper Belt that spins once every 3.9 hours, one of the fastest rotations of any large body in the solar system. The spin has stretched it into a long ellipsoid about 2,300 km long, a bit like an American football, and it is only half as thick, about 1,100 km, through the poles. Its surface is mostly crystalline water ice, with a dark red patch.',
      'Two teams found it: a Caltech team led by Mike Brown in images from December 2004, and a Spanish team led by José Luis Ortiz in older images from 2003, who reported it first in July 2005. It was named in 2008 after the Hawaiian goddess of childbirth.',
      'It has two small moons, Hiʻiaka and Namaka, found in 2005, and a family of about ten icy fragments in nearby orbits, which astronomers think came from a giant collision. In January 2017 it passed in front of a star, and the way the star winked out revealed a thin ring around Haumea, the first ring found around a dwarf planet.',
    ],
    targets: [
      { key: 'haumea', name: '136108 Haumea', kind: 'dwarf', blurb: 'A fast-spinning ellipsoid of water ice, with two moons and a ring.',
        extentKm: [2322, 1704, 1138], published: { albedo: '0.51' }, tint: [0.88, 0.9, 0.95],
        facts: [
          { label: 'Mass', value: 'about 4.0 × 10²¹ kg, about a third of Pluto’s' },
          { label: 'Moons', value: 'Hiʻiaka (roughly 300 km wide, every 49 days, about 49,900 km out) and Namaka (roughly 150 km wide, every 18 days, about 25,700 km out)' },
          { label: 'Ring', value: 'About 70 km wide at about 2,290 km from the center, orbiting three times for each turn of Haumea, found on January 21, 2017' },
          { label: 'Surface', value: 'Crystalline water ice, with a dark red spot' },
        ] },
      { key: 'hiiaka', name: 'Hiʻiaka', kind: 'moon', blurb: 'Haumea’s larger moon, found in January 2005. Its orbit, with Namaka’s, gave Haumea’s mass.',
        published: { diameter: '300 km' }, tint: [0.86, 0.88, 0.93],
        facts: [
          { label: 'Size', value: 'Roughly 300 km across. The size is uncertain' },
          { label: 'Orbit', value: 'Every 49 days, about 49,900 km from Haumea' },
        ] },
      { key: 'namaka', name: 'Namaka', kind: 'moon', blurb: 'Haumea’s smaller moon, found in June 2005. Its orbit is changing because of Hiʻiaka.',
        published: { diameter: '150 km' }, tint: [0.82, 0.84, 0.9],
        facts: [
          { label: 'Size', value: 'Roughly 150 km across. The size is poorly known' },
          { label: 'Orbit', value: 'Every 18 days, about 25,700 km from Haumea' },
        ] },
    ],
    notes: [
      'No spacecraft has visited Haumea. It is drawn as a smooth ellipsoid with the axes measured from the 2017 star occultation (2,322 × 1,704 × 1,138 km), in a pale color. The real surface is unknown. Its pole direction is not drawn either: the long axis is fixed in the scene.',
      'The ring is drawn in the equator, about 2,290 km from the center. The real ring is about 70 km wide, too thin to see at this scale, so the drawn ring is wider. Opening Haumea also frames the moons, so zoom in on Haumea to see the ring. Choosing the ring milestone frames Haumea and the ring.',
      'Hiʻiaka and Namaka are drawn beside Haumea from January 1, 2000 through December 31, 2029. Their shapes are unknown, so each is a sphere at its estimated size.',
      'The ring and the moons are why Haumea is the best known example of how a fast spin and a collision can shape a dwarf planet.',
      'The path is a JPL Horizons orbit from 1600 to 2500, sampled once a year.',
    ],
    sources: [
      { label: 'NASA · Haumea', url: 'https://science.nasa.gov/dwarf-planets/haumea/' },
      { label: 'Wikipedia · Haumea', url: wiki('Haumea') },
      { label: 'Ortiz et al. 2017 · A ring around Haumea', url: 'https://www.nature.com/articles/nature24051' },
    ],
  },
  {
    id: 'makemake', object: true, name: 'Makemake', agency: 'Mike Brown, Chad Trujillo and David Rabinowitz, 2005', kind: 'dwarf', years: 'Found in 2005', status: 'ended', color: '#e0946a', horizons: null,
    tagline: 'A bright, reddish world with a moon',
    intro: [
      'Makemake is one of the largest objects in the Kuiper Belt, about 1,430 km wide, roughly two thirds as wide as Pluto, and the second brightest of the belt’s objects in our sky after Pluto. It was found on March 31, 2005 by the same Caltech team that found Eris, a few days after Easter, which gave it the nickname Easterbunny. It was named in 2009 after the creator god of the Rapa Nui people of Easter Island.',
      'Its surface is covered with frozen methane, ethane and possibly nitrogen, and reflects about 80% of the light it gets. It has a reddish-brown color. Unlike Pluto, it has no thick atmosphere: in 2011 it passed in front of a star, and the star disappeared and reappeared instantly.',
      'In 2015 the Hubble Space Telescope found a small dark moon, nicknamed MK 2, roughly 21,000 km away. Its orbit gave a first estimate of Makemake’s mass.',
    ],
    targets: [
      { key: 'makemake', name: '136472 Makemake', kind: 'dwarf', blurb: 'A bright, red-brown world of methane ice, near the far end of an orbit that takes 306 years.',
        published: { diameter: '1430 km', albedo: '0.8' }, tint: [0.74, 0.5, 0.38],
        facts: [
          { label: 'Mass', value: 'about 3 × 10²¹ kg, from the orbit of its moon' },
          { label: 'Moon', value: 'S/2015 (136472) 1, nicknamed MK 2, about 175 km wide, found in Hubble images from April 2015 and announced in April 2016. It is not drawn; its orbit is not well known' },
          { label: 'Surface', value: 'Methane and ethane ice, reddish brown; about −240 °C' },
          { label: 'Atmosphere', value: 'None thick enough to detect in the 2011 occultation' },
        ] },
    ],
    notes: [
      'No spacecraft has visited Makemake. It is drawn as a smooth sphere at its measured size (the equivalent diameter from the April 23, 2011 occultation), in a reddish color. The real shape and surface are unknown.',
      'It is now near aphelion, its farthest point from the Sun, which it reaches in June 2033.',
      'The path is a JPL Horizons orbit from 1600 to 2500, sampled once a year.',
    ],
    sources: [
      { label: 'NASA · Makemake', url: 'https://science.nasa.gov/dwarf-planets/makemake/' },
      { label: 'Wikipedia · Makemake', url: wiki('Makemake') },
      { label: 'Ortiz et al. 2012 · Makemake’s size and atmosphere', url: 'https://www.nature.com/articles/nature11597' },
    ],
  },
  {
    id: 'sedna', object: true, name: 'Sedna', agency: 'Mike Brown, Chad Trujillo and David Rabinowitz, 2003', kind: 'dwarf', years: 'Found in 2003; closest to the Sun in 2076', status: 'ended', color: '#e0584a', horizons: null,
    tagline: 'A deep-red world on an 11,400-year orbit',
    intro: [
      'Sedna is a very red, icy world that never comes near any planet. Its orbit is a huge ellipse, 76 AU from the Sun at its closest and about 940 AU at its farthest, so one trip around the Sun takes about 11,400 years. It is so far out that Neptune’s gravity hardly reaches it, and no one knows how it got there. Possible answers include a passing star in the Sun’s early days, and a distant planet that no one has seen.',
      'Mike Brown, Chad Trujillo and David Rabinowitz found it on November 14, 2003 in images from Palomar Observatory, when it was at about 90 AU, the most distant object known in the solar system at that time. It was announced in March 2004 and named for the Inuit goddess of the sea.',
      'It is now at about 83 AU and getting closer: it reaches its closest point, 76 AU, in July 2076, something that happens only once every 11,400 years. It is one of the "sednoids", a group of objects with such distant orbits, and since 2014 two more have been found.',
    ],
    targets: [
      { key: 'sedna', name: '90377 Sedna', kind: 'dwarf', blurb: 'A very red, icy body about 1,000 km across, on one of the most extreme orbits known.',
        published: { diameter: '995 km', albedo: '0.32' }, tint: [0.62, 0.22, 0.12],
        facts: [
          { label: 'Size', value: '995 ± 80 km, from heat measured by the Herschel Space Observatory (in 2012); the uncertainty is large' },
          { label: 'Surface', value: 'Among the reddest in the solar system, nearly as red as Mars; likely ices of water, methane and nitrogen mixed with dark organic material' },
          { label: 'Moons', value: 'None found' },
          { label: 'Status', value: 'The International Astronomical Union has not ruled on it, so it is a candidate dwarf planet, not an official one' },
        ] },
    ],
    notes: [
      'Sedna is a likely dwarf planet but not an official one: it is probably round, but its size is poorly known. It is shown here with the other dwarf planets because astronomers usually treat it as one.',
      'No one has seen what Sedna looks like. It is drawn as a smooth sphere at about its measured size, in a deep red. The real shape and surface are unknown.',
      'The Small-Body Database gives an orbit of 12,700 years, which measures from the Sun. Measured from the balance point of the solar system, the usual way for such a distant orbit, it is about 11,400 years, and the orbit drawn in the Orbits panel is that one.',
      'The path is a JPL Horizons orbit from 1600 to 2500, sampled every two years, so it covers only a small part of Sedna’s orbit. Open the Orbits panel for the whole orbit. The perihelion date is a prediction.',
    ],
    sources: [
      { label: 'Mike Brown · Sedna', url: 'https://web.gps.caltech.edu/~mbrown/sedna/' },
      { label: 'Wikipedia · Sedna', url: wiki('90377_Sedna') },
      { label: 'Brown et al. 2004 · Discovery of Sedna', url: 'https://iopscience.iop.org/article/10.1086/422095' },
    ],
  },
]

type EventInput = Omit<SmallBodyEvent, 'id' | 'mission'>
const events = (mission: SmallBodyMissionId, items: EventInput[]): SmallBodyEvent[] =>
  items.map(item => ({ ...item, mission, id: mission + '-' + item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }))

const classification = 'The International Astronomical Union voted on August 24, 2006 in Prague to define a planet, and created the class of dwarf planets.'

export const smallBodyDwarfEvents: SmallBodyEvent[] = [
  ...events('ceres', [
    { title: 'Discovery', epoch: noon('1801-01-01'), dateOnly: true, frame: 'sun', target: 'ceres', summary: 'Giuseppe Piazzi saw a moving point of light in the constellation Taurus on the night of January 1, 1801, from Palermo. He followed it until it was lost in the Sun’s glare in February.' + dateNote, source: wiki('Ceres_(dwarf_planet)') },
    { title: 'Found again', epoch: noon('1802-01-01'), dateOnly: true, frame: 'sun', target: 'ceres', summary: 'With too few observations to find Ceres again, astronomers used a new method by the young mathematician Carl Friedrich Gauss to predict where it would reappear. Franz Xaver von Zach found it near that spot on December 31, 1801, and Heinrich Olbers on January 1, 1802.' + dateNote, source: wiki('Ceres_(dwarf_planet)') },
    { title: 'A new class: dwarf planets', epoch: noon('2006-08-24'), dateOnly: true, frame: 'target', target: 'ceres', summary: classification + ' Ceres, Pluto and Eris became the first three.' + dateNote, source: wiki('2006_definition_of_planet') },
    { title: 'Dawn arrives', epoch: noon('2015-03-06'), dateOnly: true, frame: 'target', target: 'ceres', media: ['color', 'bright-spots'], summary: 'NASA’s Dawn was captured by Ceres’s gravity on March 6, 2015, the first spacecraft to visit a dwarf planet. The pictures show Ceres in approximate natural color, and the bright spots in Occator Crater.' + dateNote, source: 'https://science.nasa.gov/mission/dawn/' },
    { title: 'Occator Crater and Ahuna Mons', epoch: noon('2015-12-01'), dateOnly: true, frame: 'target', target: 'ceres', media: ['occator', 'ahuna'], summary: 'In its lowest orbit, from December 2015, Dawn made close maps. The bright salts in Occator and the 4 km mountain Ahuna Mons, a probable cryovolcano, are the best known features. The date is approximate.' + dateNote, source: 'https://science.nasa.gov/dwarf-planets/ceres/' },
    { title: 'Dawn falls silent', epoch: noon('2018-10-31'), dateOnly: true, frame: 'target', target: 'ceres', summary: 'Dawn ran out of the hydrazine it used to aim its antenna at Earth. NASA announced the end of its mission on November 1, 2018. It stays in orbit around Ceres, and will for at least 20 years.' + dateNote, source: 'https://science.nasa.gov/mission/dawn/' },
  ]),
  ...events('eris', [
    { title: 'Aphelion', epoch: noon('1977-05-13'), dateOnly: true, frame: 'sun', target: 'eris', summary: 'Eris was farthest from the Sun in 1977, at about 97.6 AU, and is now closing in. It will be closest in 2257, at 38 AU.' + where + dateNote, source: wiki('Eris_(dwarf_planet)') },
    { title: 'Seen in the pictures', epoch: noon('2003-10-21'), dateOnly: true, frame: 'target', target: 'eris', summary: 'Palomar images taken on October 21, 2003 show Eris as a faint, slow dot. No one noticed it until the team re-examined their data in January 2005.' + dateNote, source: wiki('Eris_(dwarf_planet)') },
    { title: 'Discovery', epoch: noon('2005-01-05'), dateOnly: true, frame: 'target', target: 'eris', media: ['hubble'], summary: 'On January 5, 2005 Mike Brown’s team re-examined the Palomar data and saw that one slow-moving dot had moved in the older images from 2003. It was announced on July 29, 2005.' + dateNote, source: wiki('Eris_(dwarf_planet)') },
    { title: 'Dysnomia found', epoch: noon('2005-09-10'), dateOnly: true, frame: 'target', target: 'eris', media: ['dysnomia', 'jwst'], summary: 'On September 10, 2005 the Keck telescope in Hawaii, using a laser guide star, saw a faint moon next to Eris. Its orbit gave the first measurement of Eris’s mass.' + dateNote, source: wiki('Dysnomia_(moon)') },
    { title: 'Pluto’s demotion', epoch: noon('2006-08-24'), dateOnly: true, frame: 'target', target: 'eris', summary: classification + ' Eris, which was found because astronomers kept finding Pluto-sized bodies, is the reason this vote was needed.' + dateNote, source: wiki('2006_definition_of_planet') },
    { title: 'Star occultation', epoch: noon('2010-11-06'), dateOnly: true, frame: 'target', target: 'eris', media: ['occultation', 'artist'], summary: 'On November 6, 2010 Eris passed in front of a faint star as seen from Chile. Timing the star’s disappearance at several sites gave a diameter of 2,326 km, with an uncertainty of 12 km, a little smaller than Pluto.' + dateNote, source: 'https://www.nature.com/articles/nature10550' },
    { title: 'Seen by JWST', epoch: noon('2024-08-23'), dateOnly: true, frame: 'target', target: 'eris', media: ['jwst'], summary: 'The James Webb Space Telescope’s near-infrared camera photographed Eris and Dysnomia on August 23, 2024.' + dateNote, source: 'https://commons.wikimedia.org/wiki/File:Eris_and_moon_Dysnomia_JWST_NIRCam.jpg' },
    { title: 'Perihelion', epoch: noon('2257-11-25'), dateOnly: true, planned: true, frame: 'sun', target: 'eris', summary: 'Eris is expected to be closest to the Sun on November 25, 2257, at 38 AU, about the distance of Pluto’s closest approach.' + where + dateNote, source: wiki('Eris_(dwarf_planet)') },
  ]),
  ...events('haumea', [
    { title: 'Aphelion', epoch: noon('1991-12-29'), dateOnly: true, frame: 'sun', target: 'haumea', summary: 'Haumea was farthest from the Sun on December 29, 1991, at about 51.5 AU. It reaches its closest, 34.7 AU, in May 2133.' + where + dateNote, source: wiki('Haumea') },
    { title: 'First pictures', epoch: noon('2003-03-07'), dateOnly: true, frame: 'target', target: 'haumea', summary: 'The earliest known image of Haumea, in data from the Sierra Nevada Observatory in Spain, was taken on March 7, 2003. The Spanish team, led by José Luis Ortiz, did not find it until 2005.' + dateNote, source: wiki('Haumea') },
    { title: 'Discovery', epoch: noon('2004-12-28'), dateOnly: true, frame: 'target', target: 'haumea', media: ['hubble-2015'], summary: 'Mike Brown’s team found Haumea in Palomar images taken on December 28, 2004. The Spanish team reported it on July 27, 2005, before Brown’s team announced, which led to a dispute about who found it first.' + dateNote, source: wiki('Haumea') },
    { title: 'Moons found', epoch: noon('2005-06-30'), dateOnly: true, frame: 'target', target: 'haumea', media: ['moons-2008'], summary: 'The Keck telescope found the larger moon, Hiʻiaka, on January 26, 2005, and the smaller moon, Namaka, on June 30, 2005. Their orbits gave Haumea’s mass.' + dateNote, source: wiki('Haumea') },
    { title: 'Seen by New Horizons', epoch: noon('2007-10-15'), dateOnly: true, frame: 'target', target: 'haumea', media: ['new-horizons'], summary: 'In October 2007 NASA’s New Horizons, then on its way to Jupiter, photographed Haumea as a faint dot from 7.3 billion km. The exact day is approximate.' + dateNote, source: 'https://commons.wikimedia.org/wiki/File:Haumea_New_Horizons.gif' },
    { title: 'Named Haumea', epoch: noon('2008-09-17'), dateOnly: true, frame: 'target', target: 'haumea', summary: 'On September 17, 2008 the IAU named it for the Hawaiian goddess of childbirth and fertility, and recognized it as a dwarf planet.' + dateNote, source: wiki('Haumea') },
    { title: 'The ring', epoch: noon('2017-01-21'), dateOnly: true, frame: 'target', target: 'haumea', media: ['ring-simulation'], summary: 'On January 21, 2017 Haumea passed in front of a star, seen from a dozen telescopes in Europe. The star dimmed briefly before and after the main event, which showed a ring about 70 km wide. The result was announced in October 2017.' + dateNote, source: 'https://www.nature.com/articles/nature24051' },
    { title: 'Perihelion', epoch: noon('2133-05-31'), dateOnly: true, planned: true, frame: 'sun', target: 'haumea', summary: 'Haumea is expected to be closest to the Sun on May 31, 2133, at 34.7 AU.' + where + dateNote, source: wiki('Haumea') },
  ]),
  ...events('makemake', [
    { title: 'Discovery', epoch: noon('2005-03-31'), dateOnly: true, frame: 'target', target: 'makemake', media: ['sdss'], summary: 'The Caltech team found Makemake in Palomar images taken on March 31, 2005, and announced it on July 29, 2005. Because it was found shortly after Easter, they nicknamed it Easterbunny. It had been photographed, unnoticed, in an older Sloan survey image from December 2004.' + dateNote, source: wiki('Makemake') },
    { title: 'Seen by New Horizons', epoch: noon('2007-10-15'), dateOnly: true, frame: 'target', target: 'makemake', media: ['new-horizons'], summary: 'In October 2007 NASA’s New Horizons, then on its way to Jupiter, photographed Makemake as a faint dot from about 7.8 billion km. The exact day is approximate.' + dateNote, source: 'https://commons.wikimedia.org/wiki/File:Makemake_New_Horizons.gif' },
    { title: 'Named Makemake', epoch: noon('2009-07-11'), dateOnly: true, frame: 'target', target: 'makemake', summary: 'On July 11, 2009 the IAU named it for the creator god of the Rapa Nui of Easter Island, and recognized it as a dwarf planet.' + dateNote, source: wiki('Makemake') },
    { title: 'Star occultation', epoch: noon('2011-04-23'), dateOnly: true, frame: 'target', target: 'makemake', media: ['artist-surface'], summary: 'On April 23, 2011 Makemake passed in front of a star as seen from Chile and Brazil. The star disappeared and reappeared at once, which shows that there is no thick atmosphere, and the timing gave its size, about 1,430 km.' + dateNote, source: 'https://www.nature.com/articles/nature11597' },
    { title: 'A moon found', epoch: noon('2015-04-27'), dateOnly: true, frame: 'target', target: 'makemake', media: ['moon-hubble', 'moon-pair'], summary: 'Hubble images from April 2015 showed a faint moon, S/2015 (136472) 1, nicknamed MK 2. It was announced on April 26, 2016. The date here is approximate.' + dateNote, source: 'https://commons.wikimedia.org/wiki/File:Makemake_moon_Hubble_image_with_legend.jpg' },
    { title: 'Aphelion', epoch: noon('2033-06-04'), dateOnly: true, planned: true, frame: 'sun', target: 'makemake', summary: 'Makemake is expected to be farthest from the Sun on June 4, 2033, at about 52.8 AU. It is closest, at 38.2 AU, in November 2186.' + where + dateNote, source: wiki('Makemake') },
  ]),
  ...events('sedna', [
    { title: 'Discovery', epoch: noon('2003-11-14'), dateOnly: true, frame: 'target', target: 'sedna', media: ['hubble', 'sdss'], summary: 'On November 14, 2003 the Samuel Oschin telescope at Palomar photographed a point of light that moved a tiny amount in a few hours. That meant it was extremely far away, about 90 AU. Announced on March 15, 2004.' + dateNote, source: wiki('90377_Sedna') },
    { title: 'Hubble photographs Sedna', epoch: noon('2004-03-16'), dateOnly: true, frame: 'target', target: 'sedna', media: ['hubble'], summary: 'Soon after the announcement the Hubble Space Telescope took a picture, which showed that Sedna has no large moon.' + dateNote, source: wiki('90377_Sedna') },
    { title: 'More sednoids', epoch: noon('2014-03-26'), dateOnly: true, frame: 'sun', target: 'sedna', summary: 'On March 26, 2014 Scott Sheppard and Chad Trujillo announced 2012 VP113, a second object with such a distant orbit that Neptune cannot account for it. A third followed in 2018. Their orbits point in similar directions, which led to the idea of a distant, unseen planet.' + dateNote, source: wiki('Sednoid') },
    { title: 'Perihelion', epoch: noon('2076-07-09'), dateOnly: true, planned: true, frame: 'sun', target: 'sedna', summary: 'Sedna’s closest point to the Sun, 76.2 AU, is predicted for July 9, 2076. It then moves out again for thousands of years.' + where + dateNote, source: wiki('90377_Sedna') },
  ]),
]
