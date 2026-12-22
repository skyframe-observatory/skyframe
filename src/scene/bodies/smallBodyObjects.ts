/**
 * Famous comets and asteroids that no spacecraft of ours is flying with: the objects people remember, and the dated
 * moments to jump to. They use the same pages, data files and scene as the missions in smallBodyMissions.ts, with
 * no spacecraft. Positions come from JPL Horizons (see smallBodyTrajectory.ts); every date below is UTC.
 *
 * Closest-approach and perihelion times were found in the cached Horizons trajectories, to the minute. A date with
 * no published hour is placed at 12:00 UTC and marked `dateOnly`.
 */
import type { SmallBodyEvent, SmallBodyMission, SmallBodyMissionId } from './smallBodyMissions'

export const smallBodyObjectIds = [
  'halley', 'hale-bopp', 'hyakutake', 'mcnaught', 'neowise', 'tsuchinshan-atlas', 'shoemaker-levy-9',
  'oumuamua', 'borisov', 'atlas-3i', 'apophis', 'duende', 'phaethon', 'toutatis',
] as const

const at = (text: string) => Date.parse(text + 'Z')
const noon = (day: string) => at(day + 'T12:00')
const wiki = (page: string) => 'https://en.wikipedia.org/wiki/' + page
const sbdb = (designation: string) => 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=' + encodeURIComponent(designation)
const tail = ' The comet’s tails are drawn as a sketch of where they point and are not to scale.'

export const smallBodyObjects: SmallBodyMission[] = [
  {
    id: 'halley', object: true, name: 'Halley’s Comet', agency: 'Seen since at least 240 BC', kind: 'comet', years: 'Last seen 1986, back 2061', status: 'active', color: '#9fd3ff', horizons: null,
    tagline: 'The most famous comet',
    intro: [
      'Halley’s Comet, 1P/Halley, returns about every 76 years, so many people see it once in a lifetime. Chinese astronomers recorded it as far back as 240 BC, and it appears on the Bayeux Tapestry in 1066. In 1705 Edmond Halley showed that the comets seen in 1531, 1607 and 1682 were one object and predicted it would return in 1758. It did, on Christmas night, 16 years after he died.',
      'Its orbit is a long, narrow ellipse that goes around the Sun backward, against the planets. It crosses inside the orbit of Venus at its closest and travels out beyond Neptune, 35 times farther from the Sun than Earth is. It reached that far point on December 9, 2023 and is now falling back toward the Sun.',
      'In 1986 a fleet of five spacecraft met the comet, including ESA’s Giotto, which came within about 600 km of the nucleus. It showed a dark, potato-shaped lump about 15 km long that gave off jets of dust from only a few spots on its sunlit side.',
    ],
    targets: [
      { key: 'halley', name: '1P/Halley', kind: 'comet', blurb: 'A dark nucleus, about 15 km by 8 km, that reflects only about 4% of the light it receives, darker than coal.' },
    ],
    notes: [
      'The trajectory here is a JPL Horizons orbit fitted around the apparitions of 1910, 1986 and 2061, so the long stretch between them is approximate.',
      'In May 1910 Earth passed through the comet’s tail. Newspapers warned of poison gas from its cyanide, and some people bought "comet pills". Nothing happened: the tail is far too thin to be felt.',
      'Halley’s Comet is the source of two meteor showers, the Eta Aquariids in May and the Orionids in October, which are grains it has shed along its orbit.',
      'The 2061 return is a prediction. The comet should be brighter than in 1986, because it will pass Earth, at about 0.48 AU, just a day after it passes the Sun.' + tail,
    ],
    sources: [
      { label: 'Wikipedia · Halley’s Comet', url: wiki('Halley%27s_Comet') },
      { label: 'ESA · Giotto', url: 'https://www.esa.int/Science_Exploration/Space_Science/Giotto_overview' },
      { label: 'NASA · Comet 1P/Halley', url: 'https://science.nasa.gov/solar-system/comets/1p-halley/' },
    ],
  },
  {
    id: 'hale-bopp', object: true, name: 'Comet Hale-Bopp', agency: 'Alan Hale and Thomas Bopp, 1995', kind: 'comet', years: '1997', status: 'ended', color: '#7ec8ff', horizons: null,
    tagline: 'Visible for 18 months',
    intro: [
      'Comet Hale-Bopp was found on July 23, 1995 by two amateur astronomers, Alan Hale in New Mexico and Thomas Bopp in Arizona, who spotted it on the same night. It was then about 7 AU from the Sun, beyond Jupiter, far farther out than any bright comet had been found before. That gave the world nearly two years of warning.',
      'It reached its closest point to the Sun on April 1, 1997, at about 0.91 AU, and passed Earth on March 22 at 1.3 AU. It was easy to see with the naked eye for about 18 months, longer than any other comet on record, and showed two bright tails, one of pale dust and one of blue gas.',
      'Its nucleus, estimated at about 60 km across, is one of the largest ever measured for a comet, several times the size of Halley’s.',
    ],
    targets: [
      { key: 'hale-bopp', name: 'C/1995 O1 (Hale-Bopp)', kind: 'comet', blurb: 'A giant, very active comet on an orbit tilted nearly straight up from the plane of the planets.' },
    ],
    notes: [
      'Besides the dust and ion tails, Hale-Bopp showed a third, faint tail made of sodium atoms, the first of its kind seen in a comet.',
      'It will not come back for about 2,400 years. Its orbit was changed by an encounter with Jupiter in April 1996.',
      'The path is a JPL Horizons orbit fitted around 1997, shown from mid-1993 to the end of 2029.' + tail,
    ],
    sources: [
      { label: 'Wikipedia · Comet Hale-Bopp', url: wiki('Comet_Hale%E2%80%93Bopp') },
      { label: 'NASA · Comet Hale-Bopp', url: 'https://science.nasa.gov/solar-system/comets/hale-bopp/' },
    ],
  },
  {
    id: 'hyakutake', object: true, name: 'Comet Hyakutake', agency: 'Yuji Hyakutake, 1996', kind: 'comet', years: '1996', status: 'ended', color: '#70f0d0', horizons: null,
    tagline: 'A very close pass',
    intro: [
      'Comet Hyakutake was found on January 30, 1996 by Yuji Hyakutake, an amateur astronomer using binoculars from southern Japan. Only 2 months later, on March 25, it passed Earth at about 15 million km, one of the closest approaches of a bright comet in 200 years.',
      'So close, it was a spectacular sight. Under dark skies its tail stretched across much of the sky, and it was visible even from cities. On May 1 it reached its closest point to the Sun, at 0.23 AU, inside the orbit of Mercury.',
      'Scientists made an unexpected find: the comet was giving off X-rays, the first time that had been seen from a comet. And in May 1996 the Ulysses spacecraft, by chance, flew through its tail, almost 600 million km behind the nucleus.',
    ],
    targets: [
      { key: 'hyakutake', name: 'C/1996 B2 (Hyakutake)', kind: 'comet', blurb: 'A small nucleus, only about 4 km across, that came close enough to look huge.' },
    ],
    notes: [
      'Ulysses found that the tail was at least 3.8 AU long, about 570 million km, a surprise to astronomers.',
      'Its orbit takes it away for tens of thousands of years.',
      'The path is a JPL Horizons orbit fitted around the 1996 appearance and covers January to September 1996.' + tail,
    ],
    sources: [
      { label: 'Wikipedia · Comet Hyakutake', url: wiki('Comet_Hyakutake') },
      { label: 'NASA · Comet Hyakutake', url: 'https://science.nasa.gov/solar-system/comets/hyakutake/' },
    ],
  },
  {
    id: 'mcnaught', object: true, name: 'Comet McNaught', agency: 'Robert McNaught, 2006', kind: 'comet', years: '2007', status: 'ended', color: '#ffc27a', horizons: null,
    tagline: 'Brighter than Venus, even by day',
    intro: [
      'Comet McNaught, C/2006 P1, was discovered by Robert McNaught on August 7, 2006 with the Siding Spring survey telescope in Australia. It was faint at first, but became one of the brightest comets in 40 years.',
      'It reached its closest point to the Sun on January 12, 2007, at 0.17 AU, well inside the orbit of Mercury. At that moment it was bright enough to see in the daytime sky next to the Sun, brighter than Venus. A week later it appeared in the evening sky of the southern hemisphere with a huge, fan-shaped tail of dust that reached about 35 degrees across the sky.',
    ],
    targets: [
      { key: 'mcnaught', name: 'C/2006 P1 (McNaught)', kind: 'comet', blurb: 'A comet that came from the outer solar system and passed the Sun closer than Mercury.' },
    ],
    notes: [
      'The nucleus was never measured. It is hidden inside the coma, so the sphere here is a 2 km placeholder.',
      'The comet’s orbit was changed by the Sun’s pull and the planets. It is unlikely to come back for a very long time, if it does at all.',
      'The bright streaks in the tail, seen in the photos, are bands of dust released at different times.' + tail,
    ],
    sources: [
      { label: 'Wikipedia · Comet McNaught', url: wiki('Comet_McNaught') },
      { label: 'ESO · Comet McNaught at Paranal', url: 'https://www.eso.org/public/news/eso0705/' },
    ],
  },
  {
    id: 'neowise', object: true, name: 'Comet NEOWISE', agency: 'NASA’s NEOWISE telescope, 2020', kind: 'comet', years: '2020', status: 'ended', color: '#ffe08a', horizons: null,
    tagline: 'A summer comet found from space',
    intro: [
      'Comet NEOWISE, C/2020 F3, was found on March 27, 2020 by NASA’s NEOWISE space telescope, which looks at the sky in infrared light to search for asteroids that could come close to Earth. It became the brightest comet in the northern sky since Hale-Bopp in 1997.',
      'It passed the Sun on July 3, 2020, at 0.29 AU, closer than Mercury. It survived this, which many comets do not, and in the middle of July it was visible low in the northern sky before dawn and then after dusk, with a long, curved dust tail. It came closest to Earth on July 23 at about 103 million km.',
    ],
    targets: [
      { key: 'neowise', name: 'C/2020 F3 (NEOWISE)', kind: 'comet', blurb: 'A comet whose icy nucleus is about 5 km wide, shown here at that estimated size.', extentKm: [5, 5] },
    ],
    notes: [
      'The comet will not return for about 6,800 years.',
      'Astronauts on the International Space Station photographed it from orbit.',
      'The 5 km size is an estimate from infrared observations and is uncertain.' + tail,
    ],
    sources: [
      { label: 'NASA · Comet NEOWISE', url: 'https://science.nasa.gov/solar-system/comets/c-2020-f3-neowise/' },
      { label: 'Wikipedia · Comet NEOWISE', url: wiki('Comet_NEOWISE') },
    ],
  },
  {
    id: 'tsuchinshan-atlas', object: true, name: 'Comet Tsuchinshan–ATLAS', agency: 'Purple Mountain Observatory and ATLAS, 2023', kind: 'comet', years: '2024', status: 'ended', color: '#b7e3ff', horizons: null,
    tagline: 'Bright in the October evening sky',
    intro: [
      'Comet Tsuchinshan–ATLAS, C/2023 A3, was found in January 2023 by the Purple Mountain Observatory in China and then, independently, by the ATLAS survey in South Africa in February. It was expected to put on a show, and it did.',
      'It passed the Sun on September 27, 2024, at 0.39 AU, then rushed toward Earth. On October 12 it came within 71 million km. In mid-October people around the world saw it as a bright, long-tailed streak in the evening sky just after sunset.',
    ],
    targets: [
      { key: 'tsuchinshan-atlas', name: 'C/2023 A3 (Tsuchinshan-ATLAS)', kind: 'comet', blurb: 'A long-period comet from the distant outer solar system.' },
    ],
    notes: [
      'The nucleus has not been measured, so the sphere here is a 2 km placeholder.',
      'Its orbit is almost on the edge of being open. It might not come back, or might return in many thousands of years.',
      'The path is a JPL Horizons orbit and covers 2024 to early 2025.' + tail,
    ],
    sources: [
      { label: 'NASA · Comet C/2023 A3', url: 'https://science.nasa.gov/solar-system/comets/c-2023-a3-tsuchinshan-atlas/' },
      { label: 'Wikipedia · Comet Tsuchinshan–ATLAS', url: wiki('Comet_Tsuchinshan%E2%80%93ATLAS') },
    ],
  },
  {
    id: 'shoemaker-levy-9', object: true, name: 'Comet Shoemaker–Levy 9', agency: 'Shoemaker, Shoemaker and Levy, 1993', kind: 'comet', years: '1994', status: 'ended', color: '#ffb36b', horizons: null,
    tagline: 'A comet that crashed into Jupiter',
    intro: [
      'Comet Shoemaker–Levy 9 was discovered on March 24, 1993 by Carolyn and Eugene Shoemaker and David Levy on a photograph taken at Palomar Observatory in California. It was unlike any comet seen before: instead of orbiting the Sun it was orbiting Jupiter, and it looked like a string of 21 bright fragments.',
      'The comet had passed very close to Jupiter in July 1992, and Jupiter’s gravity tore it apart. On the next orbit, between July 16 and 22, 1994, the pieces crashed into Jupiter one by one. It was the first time anyone had watched two solar system bodies collide.',
      'The impacts were seen by Hubble, by telescopes on Earth, and by the Galileo spacecraft, which saw some of them directly. They left dark scars in the clouds, some about as wide as Earth, that lasted for months.',
    ],
    targets: [
      { key: 'fragment-g', name: 'D/1993 F2-G (Shoemaker–Levy 9)', kind: 'comet', blurb: 'Fragment G, one of the biggest. Its impact gave the most energetic explosion, roughly 6 million megatons of TNT.' },
    ],
    notes: [
      'Only fragment G is tracked here, up to the end of its flight. The comet was orbiting Jupiter, so in these Sun-centered positions it travels along with the planet.',
      'Fragment sizes were never measured directly. Estimates are around a kilometer, so the sphere here is a 2 km placeholder.',
      'The impacts happened just out of view, on the side of Jupiter facing away from Earth. Jupiter’s fast spin carried the scars into sight within about 20 minutes.',
    ],
    sources: [
      { label: 'NASA · Comet Shoemaker-Levy 9', url: 'https://science.nasa.gov/solar-system/comets/d-1993-f2-shoemaker-levy-9/' },
      { label: 'Wikipedia · Comet Shoemaker–Levy 9', url: wiki('Comet_Shoemaker%E2%80%93Levy_9') },
    ],
  },
  {
    id: 'oumuamua', object: true, name: '‘Oumuamua', agency: 'Pan-STARRS 1, Hawaii, 2017', kind: 'asteroid', years: '2017', status: 'ended', color: '#ff9a9a', horizons: null,
    tagline: 'The first interstellar visitor',
    intro: [
      '‘Oumuamua, 1I/2017 U1, was discovered on October 19, 2017 by Robert Weryk using the Pan-STARRS 1 telescope in Hawaii. Within days it was clear that its path was not an ellipse. It was on an open curve, moving at about 26 km/s relative to the Sun, too fast to be held by the Sun’s pull, so it had to have come from another star.',
      'It was the first object from outside our solar system that had ever been seen. It had passed closest to the Sun on September 9, 2017, at 0.26 AU, and flew within 24 million km of Earth on October 14, five days before it was found. It was already leaving.',
      'Its brightness changed by a factor of about 10 every 7.9 hours, which suggests a long, thin, tumbling body, probably several times longer than it is wide. The Hawaiian name means "a messenger from afar arriving first".',
    ],
    targets: [
      { key: 'oumuamua', name: '1I/2017 U1 (‘Oumuamua)', kind: 'asteroid', blurb: 'A tumbling, elongated object, roughly 400 m long. Its true shape is not known.', extentKm: [0.4, 0.07] },
    ],
    notes: [
      'It showed no coma or tail, but it sped up slightly as it left, more than the Sun’s gravity can explain. Scientists have debated why, with ideas such as outgassing of hydrogen ice or a very thin shape.',
      'The size and shape are estimated from its brightness changes only; they could be quite different.',
      'It is now heading toward the constellation Pegasus.',
    ],
    sources: [
      { label: 'NASA · ‘Oumuamua', url: 'https://science.nasa.gov/solar-system/comets/oumuamua/' },
      { label: 'Wikipedia · ‘Oumuamua', url: wiki('%CA%BBOumuamua') },
    ],
  },
  {
    id: 'borisov', object: true, name: 'Comet Borisov', agency: 'Gennady Borisov, 2019', kind: 'comet', years: '2019–2020', status: 'ended', color: '#9ad0ff', horizons: null,
    tagline: 'The first interstellar comet',
    intro: [
      'Comet 2I/Borisov was found on August 30, 2019 by Gennady Borisov, an amateur astronomer in Crimea, who used a telescope he had built himself. Within weeks, its orbit showed it was not bound to the Sun. It was the second object seen from outside the solar system, and the first with a visible coma and tail.',
      'It passed the Sun on December 8, 2019 at about 2 AU, outside the orbit of Mars, and Earth on December 28 at 1.9 AU. Hubble and other telescopes followed it as it left. It looked much like a comet from our own system, which was reassuring: comets in other systems may be like ours.',
    ],
    targets: [
      { key: 'borisov', name: '2I/Borisov', kind: 'comet', blurb: 'An interstellar comet whose nucleus is at most about 1 km wide.', extentKm: [0.8, 0.8] },
    ],
    notes: [
      'Hubble set an upper limit on the nucleus radius of about 0.5 km, so the 0.8 km sphere is a rough size.',
      'Radio observations found it to be rich in carbon monoxide, which means it formed in a very cold place.',
      'It moves at about 32 km/s relative to the Sun at the point where it entered the solar system.' + tail,
    ],
    sources: [
      { label: 'NASA · Comet 2I/Borisov', url: 'https://science.nasa.gov/solar-system/comets/2i-borisov/' },
      { label: 'Wikipedia · 2I/Borisov', url: wiki('2I/Borisov') },
    ],
  },
  {
    id: 'atlas-3i', object: true, name: '3I/ATLAS', agency: 'ATLAS survey, Chile, 2025', kind: 'comet', years: '2025–2026', status: 'active', color: '#ffd98a', horizons: null,
    tagline: 'The third interstellar object',
    intro: [
      '3I/ATLAS, C/2025 N1, was discovered on July 1, 2025 by the ATLAS survey telescope in Chile. It is the third object seen from outside the solar system, after ‘Oumuamua and Borisov. It is the fastest of the three, at about 58 km/s relative to the Sun, and may be billions of years old.',
      'It passed Mars on October 3, 2025 at about 29 million km, and several spacecraft at Mars turned their cameras on it. It reached its closest point to the Sun on October 29, at 1.36 AU, inside the orbit of Mars. It passed Earth on December 19 at 1.8 AU, and went by Jupiter on March 16, 2026 at about 54 million km. Now it is on its way out.',
    ],
    targets: [
      { key: 'atlas-3i', name: '3I/ATLAS', kind: 'comet', blurb: 'An interstellar comet with an unknown nucleus size, estimated to be between about 0.5 and 5.6 km across.' },
    ],
    notes: [
      'The nucleus size is uncertain, so the sphere here is a 2 km placeholder.',
      'The Mars and Jupiter milestones show the comet and the planet at the closest approach date, which is given without an exact hour here.',
      'The path is a JPL Horizons orbit and extends to 2030.' + tail,
    ],
    sources: [
      { label: 'NASA · Comet 3I/ATLAS', url: 'https://science.nasa.gov/solar-system/comets/3i-atlas/' },
      { label: 'Wikipedia · 3I/ATLAS', url: wiki('3I/ATLAS') },
    ],
  },
  {
    id: 'apophis', object: true, name: '99942 Apophis', agency: 'Tucker, Tholen and Bernardi, 2004', kind: 'asteroid', years: 'April 13, 2029', status: 'active', color: '#ff7d6b', horizons: null,
    tagline: 'Inside the satellite ring in 2029',
    intro: [
      'Apophis was discovered in June 2004. A few months later, early calculations gave it a small chance of hitting Earth in 2029, which made it famous. Further observations, and radar in 2021, ruled out any impact for at least the next 100 years.',
      'On April 13, 2029 it will pass Earth at about 32,000 km above the surface, closer than the satellites in geostationary orbit. At that moment it will be bright enough to see without a telescope over Europe, Africa and Asia. Earth’s gravity will change its orbit and its spin.',
      'It is a stony asteroid about 340 m across. NASA’s OSIRIS-APEX spacecraft plans to rendezvous with it after the pass, and ESA is planning a mission called Ramses to meet it before.',
    ],
    targets: [
      { key: 'apophis', name: '99942 Apophis', kind: 'asteroid', blurb: 'A stony, elongated asteroid about 340 m across that rotates every 30.6 hours.' },
    ],
    notes: [
      'The 2029 pass is a prediction from today’s best orbit. The shape drawn is JPL’s radar model, which the 2029 flyby will test and sharpen.',
      'The closest approach is 38,000 km from the center of Earth, about 6 Earth radii.',
      'OSIRIS-APEX’s own trajectory is on the OSIRIS-REx page.',
    ],
    sources: [
      { label: 'NASA · Apophis', url: 'https://science.nasa.gov/solar-system/asteroids/apophis/' },
      { label: 'ESA · Ramses', url: 'https://www.esa.int/Space_Safety/Ramses' },
      { label: 'Wikipedia · 99942 Apophis', url: wiki('99942_Apophis') },
    ],
  },
  {
    id: 'duende', object: true, name: '2012 DA14 (Duende)', agency: 'La Sagra Observatory, Spain, 2012', kind: 'asteroid', years: 'February 15, 2013', status: 'ended', color: '#9fe8a6', horizons: null,
    tagline: 'A close shave in 2013',
    intro: [
      'Asteroid 2012 DA14, later named Duende, was discovered on February 23, 2012 at La Sagra Observatory in Spain. A year later, on February 15, 2013, it passed Earth at about 27,700 km above the surface, closer than the satellites in geostationary orbit, the closest known pass of an asteroid of that size at the time.',
      'It was about 30 m across, an estimate, the size of a large building, and it was visible in binoculars from Europe, Asia and Australia. It missed Earth by a very safe margin, but it showed how many such rocks are still unfound.',
      'The same day, a different, much smaller object entered the atmosphere over Chelyabinsk, Russia. It happened about 16 hours before Duende’s closest approach, came from a different direction, and had nothing to do with it.',
    ],
    targets: [
      { key: 'duende', name: '367943 Duende (2012 DA14)', kind: 'asteroid', blurb: 'A small near-Earth asteroid, roughly 30 to 40 m wide, spinning every 8.7 hours.' },
    ],
    notes: [
      'No photographs are included for this asteroid, because no suitable freely licensed images were found.',
      'Its closest distance was about 34,000 km from the center of Earth.',
    ],
    sources: [
      { label: 'NASA · 2012 DA14 flyby', url: 'https://science.nasa.gov/solar-system/asteroids/2012-da14/' },
      { label: 'Wikipedia · 367943 Duende', url: wiki('367943_Duende') },
    ],
  },
  {
    id: 'phaethon', object: true, name: '3200 Phaethon', agency: 'IRAS satellite, 1983', kind: 'asteroid', years: 'December 2017', status: 'ended', color: '#ffb86a', horizons: null,
    tagline: 'The parent of the Geminids',
    intro: [
      '3200 Phaethon was discovered in October 1983 by the IRAS infrared satellite. It is about 6 km across and it moves on a long, thin orbit that takes it inside Mercury’s orbit to just 0.14 AU from the Sun, where its surface heats to about 750 °C.',
      'It is the source of the Geminid meteor shower, one of the best each year, which peaks around December 14. That makes it an odd object: an asteroid that behaves like a comet. It brightens near the Sun and sheds dust, though it is made of rock.',
      'On December 16, 2017 it passed Earth at about 10 million km, its closest pass since its discovery. Radar from the Arecibo telescope showed a nearly round body with a ridge, rotating every 3.6 hours. Japan’s DESTINY+ spacecraft is planned to fly by it.',
    ],
    targets: [
      { key: 'phaethon', name: '3200 Phaethon', kind: 'asteroid', blurb: 'A dark, rocky asteroid about 6 km wide, the source of the Geminid meteors.' },
    ],
    notes: [
      'Its trajectory shown here covers September 2017 to March 2018, including the close pass and the next perihelion on January 25, 2018.',
      'Parker Solar Probe’s camera saw a faint trail of dust along its orbit in 2018, a clue to how the Geminids are made.',
    ],
    sources: [
      { label: 'NASA · Phaethon', url: 'https://science.nasa.gov/solar-system/asteroids/3200-phaethon/' },
      { label: 'Wikipedia · 3200 Phaethon', url: wiki('3200_Phaethon') },
    ],
  },
  {
    id: 'toutatis', object: true, name: '4179 Toutatis', agency: 'Christian Pollas, France, 1989', kind: 'asteroid', years: 'December 2012', status: 'ended', color: '#d6b98c', horizons: null,
    tagline: 'A tumbling asteroid',
    intro: [
      '4179 Toutatis is an elongated asteroid, about 4.5 km long, discovered in 1989 and named for a Gaulish god. It comes close to Earth about every four years, and it tumbles: it spins around two axes at once, with a period of days instead of hours.',
      'On December 12, 2012 it passed Earth at about 6.9 million km, 18 times the distance to the Moon. The next day, China’s Chang’e 2 spacecraft flew by it at about 3 km, the first Chinese asteroid flyby. Its pictures showed an object like two lumps joined together, with a large crater and a surface of rocks and boulders.',
    ],
    targets: [
      { key: 'toutatis', name: '4179 Toutatis', kind: 'asteroid', blurb: 'An elongated, tumbling asteroid, about 4 km long, whose orbit reaches from Earth’s out into the asteroid belt.' },
    ],
    notes: [
      'Chang’e 2 was on an extended mission after orbiting the Moon. Its trajectory is not in the Horizons system, so only the asteroid is shown.',
      'The shape drawn is NASA’s radar model of the asteroid. Chang’e 2 measured about 4.75 by 1.95 by 2.15 km.',
    ],
    sources: [
      { label: 'NASA · Toutatis', url: 'https://science.nasa.gov/solar-system/asteroids/4179-toutatis/' },
      { label: 'Wikipedia · 4179 Toutatis', url: wiki('4179_Toutatis') },
    ],
  },
]

type EventInput = Omit<SmallBodyEvent, 'id' | 'mission'>
const events = (mission: SmallBodyMissionId, items: EventInput[]): SmallBodyEvent[] =>
  items.map(item => ({ ...item, mission, id: mission + '-' + item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }))

const where = ' Its position comes from the JPL Horizons orbit.'
const dateNote = ' A date without a published hour is placed at 12:00 UTC.'

export const smallBodyObjectEvents: SmallBodyEvent[] = [
  ...events('halley', [
    { title: 'Perihelion 1910', epoch: at('1910-04-20T04:17'), frame: 'sun', target: 'halley', media: ['halley-1910'], summary: 'Halley’s Comet passed the Sun at 0.59 AU on April 20, 1910, between the orbits of Mercury and Venus.' + where, source: wiki('Halley%27s_Comet') },
    { title: 'Closest to Earth 1910', epoch: at('1910-05-20T12:50'), frame: 'earth', target: 'halley', summary: 'The comet came within about 23 million km of Earth on May 20, 1910. Two days before, Earth passed through its tail, which caused a panic over poison gas.' + where, source: wiki('Halley%27s_Comet') },
    { title: 'Back in view 1982', epoch: noon('1982-10-16'), dateOnly: true, frame: 'sun', target: 'halley', media: ['bayeux'], summary: 'On October 16, 1982 astronomers at Palomar Observatory recovered the comet on its way in, using an electronic camera, as a faint dot more than 11 AU away. Earlier returns were written down since 240 BC, and the Bayeux Tapestry shows the 1066 one.' + dateNote, source: wiki('Halley%27s_Comet') },
    { title: 'Perihelion 1986', epoch: at('1986-02-09T11:00'), frame: 'sun', target: 'halley', media: ['halley-1986'], summary: 'Halley’s Comet passed the Sun on February 9, 1986, at 0.59 AU. It was a poor apparition for viewing: at perihelion the comet was on the far side of the Sun from Earth, and it came closest to us two months later.' + where, source: wiki('Halley%27s_Comet') },
    { title: 'Giotto flyby', epoch: at('1986-03-14T00:03'), frame: 'target', target: 'halley', media: ['giotto', 'halley-1991'], summary: 'ESA’s Giotto flew within about 600 km of the nucleus on March 14, 1986 at 68 km/s, and sent back the first close-up pictures of one. It showed dark jets coming from a nucleus about 15 km long. Giotto’s trajectory is not shown.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Giotto_overview' },
    { title: 'Closest to Earth 1986', epoch: at('1986-04-10T21:44'), frame: 'earth', target: 'halley', summary: 'The comet passed Earth on April 10, 1986 at 0.42 AU, about 62 million km, a fairly distant pass.' + where, source: wiki('Halley%27s_Comet') },
    { title: 'Farthest from the Sun', epoch: noon('2023-12-09'), dateOnly: true, frame: 'sun', target: 'halley', summary: 'On December 9, 2023 Halley’s Comet reached aphelion, its farthest point, about 35 AU from the Sun, beyond the orbit of Neptune. It is now falling back toward the Sun.' + dateNote, source: wiki('Halley%27s_Comet') },
    { title: 'Perihelion 2061', epoch: at('2061-07-28T17:16'), planned: true, frame: 'sun', target: 'halley', summary: 'The next perihelion is predicted for July 28, 2061. The orbit is a prediction and will change a little by then.' + where, source: wiki('Halley%27s_Comet') },
    { title: 'Closest to Earth 2061', epoch: at('2061-07-29T11:13'), planned: true, frame: 'earth', target: 'halley', summary: 'A day after perihelion the comet is predicted to pass Earth at about 0.48 AU, about 71 million km. It should be a bright naked-eye comet, much better than in 1986.' + where, source: wiki('Halley%27s_Comet') },
  ]),
  ...events('hale-bopp', [
    { title: 'Discovery', epoch: noon('1995-07-23'), dateOnly: true, frame: 'sun', target: 'hale-bopp', summary: 'On the night of July 22–23, 1995 Alan Hale and Thomas Bopp each found the comet at about 7 AU, the greatest distance at which a bright comet had been found.' + dateNote, source: wiki('Comet_Hale%E2%80%93Bopp') },
    { title: 'Closest to Earth', epoch: at('1997-03-22T11:59'), frame: 'earth', target: 'hale-bopp', media: ['salzgeber', 'columbia'], summary: 'On March 22, 1997 the comet was 1.3 AU away, about 197 million km. It was a bright object in the sky for months, even over city lights.' + where, source: wiki('Comet_Hale%E2%80%93Bopp') },
    { title: 'Perihelion', epoch: at('1997-04-01T03:11'), frame: 'sun', target: 'hale-bopp', media: ['tails', 'nucleus'], summary: 'Hale-Bopp passed the Sun on April 1, 1997 at 0.91 AU, with about 100 tons of material leaving it every second.' + where, source: wiki('Comet_Hale%E2%80%93Bopp') },
  ]),
  ...events('hyakutake', [
    { title: 'Discovery', epoch: noon('1996-01-30'), dateOnly: true, frame: 'target', target: 'hyakutake', summary: 'Yuji Hyakutake found the comet on January 30, 1996 with 25×150 binoculars, just a few weeks after he had found another one.' + dateNote, source: wiki('Comet_Hyakutake') },
    { title: 'Closest to Earth', epoch: at('1996-03-25T07:01'), frame: 'earth', target: 'hyakutake', media: ['ingalls', 'nucleus'], summary: 'On March 25, 1996 Hyakutake passed Earth at 15 million km, about 40 times the distance to the Moon. Its tail stretched across the sky.' + where, source: wiki('Comet_Hyakutake') },
    { title: 'Perihelion', epoch: at('1996-05-01T09:27'), frame: 'sun', target: 'hyakutake', media: ['tails'], summary: 'Hyakutake passed the Sun on May 1, 1996 at 0.23 AU, within the orbit of Mercury.' + where, source: wiki('Comet_Hyakutake') },
  ]),
  ...events('mcnaught', [
    { title: 'Discovery', epoch: noon('2006-08-07'), dateOnly: true, frame: 'sun', target: 'mcnaught', summary: 'Robert McNaught found a faint comet on August 7, 2006 in images taken at Siding Spring Observatory in Australia.' + dateNote, source: wiki('Comet_McNaught') },
    { title: 'Perihelion', epoch: at('2007-01-12T19:09'), frame: 'sun', target: 'mcnaught', media: ['paranal-aurora'], summary: 'McNaught passed the Sun on January 12, 2007 at 0.17 AU, at a peak brightness of about magnitude −5.5, brighter than any star or planet except the Sun and Moon.' + where, source: wiki('Comet_McNaught') },
    { title: 'Closest to Earth', epoch: at('2007-01-15T11:13'), frame: 'earth', target: 'mcnaught', media: ['cometary-show', 'parliament-house'], summary: 'McNaught passed Earth at 0.82 AU on January 15, 2007. In the following week it blazed in the evening sky in the southern hemisphere, with a huge fan of a tail.' + where, source: wiki('Comet_McNaught') },
  ]),
  ...events('neowise', [
    { title: 'Discovery', epoch: noon('2020-03-27'), dateOnly: true, frame: 'sun', target: 'neowise', summary: 'NASA’s NEOWISE infrared telescope found the comet on March 27, 2020, when it was still faint, at about 2 AU from the Sun.' + dateNote, source: 'https://science.nasa.gov/solar-system/comets/c-2020-f3-neowise/' },
    { title: 'Perihelion', epoch: at('2020-07-03T16:17'), frame: 'sun', target: 'neowise', summary: 'NEOWISE passed the Sun on July 3, 2020 at 0.29 AU. Solar telescopes watched it. It held together, to everyone’s relief.' + where, source: wiki('Comet_NEOWISE') },
    { title: 'Closest to Earth', epoch: at('2020-07-23T01:05'), frame: 'earth', target: 'neowise', media: ['neowise-cc0', 'carver', 'iss'], summary: 'On July 23, 2020 the comet was 103 million km away at its closest. Through the month it was visible to the naked eye in the northern sky.' + where, source: wiki('Comet_NEOWISE') },
  ]),
  ...events('tsuchinshan-atlas', [
    { title: 'Perihelion', epoch: at('2024-09-27T17:47'), frame: 'sun', target: 'tsuchinshan-atlas', media: ['atlas-a3'], summary: 'The comet passed the Sun on September 27, 2024 at 0.39 AU, about as close to the Sun as Mercury gets.' + where, source: wiki('Comet_Tsuchinshan%E2%80%93ATLAS') },
    { title: 'Closest to Earth', epoch: at('2024-10-12T15:12'), frame: 'earth', target: 'tsuchinshan-atlas', media: ['ohio', 'timelapse'], summary: 'On October 12, 2024 the comet was about 71 million km from Earth. In the days around it, it was easy to see in the evening sky for those with a clear western horizon.' + where, source: wiki('Comet_Tsuchinshan%E2%80%93ATLAS') },
  ]),
  ...events('shoemaker-levy-9', [
    { title: 'Discovery', epoch: noon('1993-03-24'), dateOnly: true, frame: 'jupiter', target: 'fragment-g', summary: 'Carolyn and Eugene Shoemaker and David Levy found a strange comet near Jupiter on March 24, 1993. Fragment G is shown here, one of the 21 pieces.' + dateNote, source: wiki('Comet_Shoemaker%E2%80%93Levy_9') },
    { title: 'Hubble photograph', epoch: noon('1994-05-17'), dateOnly: true, frame: 'jupiter', target: 'fragment-g', media: ['pearls', 'collision-course'], summary: 'Hubble photographed the chain of fragments in July 1993 and again on May 17, 1994, two months before the impacts.' + dateNote, source: wiki('Comet_Shoemaker%E2%80%93Levy_9') },
    { title: 'First impact', epoch: at('1994-07-16T20:13'), frame: 'jupiter', target: 'fragment-g', media: ['first-impact'], summary: 'Fragment A hit Jupiter at about 20:13 UTC on July 16, 1994, the first of the impacts. Fragment G, shown here, followed two days later.', source: wiki('Comet_Shoemaker%E2%80%93Levy_9') },
    { title: 'Fragment G hits Jupiter', epoch: at('1994-07-18T07:33'), frame: 'jupiter', target: 'fragment-g', media: ['g-impact', 'bruised', 'scars'], summary: 'Fragment G hit Jupiter at about 07:33 UTC on July 18, 1994, at about 60 km/s. It was the biggest of the impacts: a fireball rose thousands of kilometers, and the scar it left was about as wide as Earth.', source: wiki('Comet_Shoemaker%E2%80%93Levy_9') },
  ]),
  ...events('oumuamua', [
    { title: 'Perihelion', epoch: at('2017-09-09T11:51'), frame: 'sun', target: 'oumuamua', summary: '‘Oumuamua passed the Sun on September 9, 2017, at 0.26 AU, on its way in from the direction of the constellation Lyra. No one had noticed it yet.' + where, source: wiki('%CA%BBOumuamua') },
    { title: 'Closest to Earth', epoch: at('2017-10-14T17:49'), frame: 'earth', target: 'oumuamua', summary: 'It passed within 24 million km of Earth, 60 times the distance to the Moon, on October 14, 2017, five days before anyone saw it.' + where, source: wiki('%CA%BBOumuamua') },
    { title: 'Discovery', epoch: noon('2017-10-19'), dateOnly: true, frame: 'earth', target: 'oumuamua', media: ['vlt', 'deep'], summary: 'Robert Weryk saw a fast-moving object in Pan-STARRS images on October 19, 2017. It was already on its way out.' + dateNote, source: wiki('%CA%BBOumuamua') },
    { title: 'A tiny push', epoch: noon('2018-06-27'), dateOnly: true, frame: 'sun', target: 'oumuamua', media: ['position'], summary: 'In June 2018 astronomers reported that ‘Oumuamua had accelerated more than gravity could explain.' + dateNote, source: 'https://www.eso.org/public/news/eso1820/' },
  ]),
  ...events('borisov', [
    { title: 'Discovery', epoch: noon('2019-08-30'), dateOnly: true, frame: 'sun', target: 'borisov', summary: 'Gennady Borisov saw a faint, fuzzy object on August 30, 2019 from the MARGO observatory in Crimea, at about 3 AU.' + dateNote, source: wiki('2I/Borisov') },
    { title: 'Perihelion', epoch: at('2019-12-08T13:16'), frame: 'sun', target: 'borisov', media: ['hubble-borisov', 'gemini'], summary: 'Borisov passed the Sun on December 8, 2019, at 2.0 AU, outside the orbit of Mars.' + where, source: wiki('2I/Borisov') },
    { title: 'Closest to Earth', epoch: at('2019-12-28T04:09'), frame: 'earth', target: 'borisov', media: ['hubble-video', 'hubble-2020', 'artist'], summary: 'Its closest pass was 1.9 AU, about 290 million km, on December 28, 2019.' + where, source: wiki('2I/Borisov') },
  ]),
  ...events('atlas-3i', [
    { title: 'Discovery', epoch: noon('2025-07-01'), dateOnly: true, frame: 'sun', target: 'atlas-3i', media: ['rubin-discovery'], summary: 'The ATLAS telescope in Chile found the comet on July 1, 2025, when it was 4.5 AU from the Sun. Older images from other telescopes showed it earlier.' + dateNote, source: wiki('3I/ATLAS') },
    { title: 'Passes Mars', epoch: noon('2025-10-03'), dateOnly: true, frame: 'mars', target: 'atlas-3i', media: ['mars-jupiter'], summary: 'On October 3, 2025 it passed within about 29 million km of Mars, and orbiters there took pictures.' + dateNote, source: 'https://www.esa.int/Science_Exploration/Space_Science/Comet_3I_ATLAS' },
    { title: 'Perihelion', epoch: at('2025-10-29T11:33'), frame: 'sun', target: 'atlas-3i', summary: 'Closest to the Sun on October 29, 2025, at 1.36 AU. It was out of view from Earth then, behind the Sun.' + where, source: wiki('3I/ATLAS') },
    { title: 'Closest to Earth', epoch: at('2025-12-19T05:50'), frame: 'earth', target: 'atlas-3i', media: ['spherex', 'rubin-december'], summary: 'On December 19, 2025 it passed Earth at 1.8 AU, about 270 million km.' + where, source: wiki('3I/ATLAS') },
    { title: 'Passes Jupiter', epoch: noon('2026-03-16'), dateOnly: true, frame: 'jupiter', target: 'atlas-3i', summary: 'On March 16, 2026 it passed Jupiter at about 54 million km, the last big planet it will meet.' + dateNote, source: wiki('3I/ATLAS') },
  ]),
  ...events('apophis', [
    { title: 'Discovery', epoch: noon('2004-06-19'), dateOnly: true, frame: 'sun', target: 'apophis', summary: 'Roy Tucker, David Tholen and Fabrizio Bernardi found the asteroid on June 19, 2004, at Kitt Peak, Arizona.' + dateNote, source: wiki('99942_Apophis') },
    { title: 'Radar clears the next century', epoch: noon('2021-03-26'), dateOnly: true, frame: 'earth', target: 'apophis', media: ['radar'], summary: 'In March 2021, radar observations by the Goldstone and Green Bank telescopes refined its orbit so well that NASA could say there is no impact danger for at least 100 years.' + dateNote, source: 'https://www.jpl.nasa.gov/news/nasa-analysis-earth-is-safe-from-asteroid-apophis-for-100-plus-years/' },
    { title: 'Closest to Earth', epoch: at('2029-04-13T21:45'), planned: true, frame: 'earth', target: 'apophis', media: ['flyby-video', 'flyby-orbit'], summary: 'On April 13, 2029 at about 21:45 UTC Apophis will pass 38,000 km from the center of Earth (about 32,000 km above the surface), inside the ring of geostationary satellites. This is a prediction from the best orbit today.' + where, source: 'https://science.nasa.gov/solar-system/asteroids/apophis/' },
  ]),
  ...events('duende', [
    { title: 'Chelyabinsk meteor', epoch: at('2013-02-15T03:20'), frame: 'earth', target: 'duende', summary: 'At 03:20 UTC on February 15, 2013 a small asteroid, unrelated to Duende, exploded over Chelyabinsk, Russia. Duende was about 16 hours from its closest approach.' + where, source: wiki('Chelyabinsk_meteor') },
    { title: 'Closest to Earth', epoch: at('2013-02-15T19:25'), frame: 'earth', target: 'duende', summary: 'On February 15, 2013 at about 19:25 UTC the asteroid passed 27,700 km above Earth’s surface, nearer than the geostationary satellites, at about 7.8 km/s.' + where, source: 'https://science.nasa.gov/solar-system/asteroids/2012-da14/' },
  ]),
  ...events('phaethon', [
    { title: 'Closest to Earth', epoch: at('2017-12-16T22:59'), frame: 'earth', target: 'phaethon', media: ['radar'], summary: 'On December 16, 2017, Phaethon passed Earth at 10 million km, 27 times the distance to the Moon. Arecibo radar images show a round body about 5 km wide.' + where, source: 'https://science.nasa.gov/solar-system/asteroids/3200-phaethon/' },
    { title: 'Perihelion', epoch: at('2018-01-25T08:16'), frame: 'sun', target: 'phaethon', media: ['trail'], summary: 'Phaethon passed the Sun on January 25, 2018, at 0.14 AU, where it is heated to about 750 °C.' + where, source: wiki('3200_Phaethon') },
  ]),
  ...events('toutatis', [
    { title: 'Closest to Earth', epoch: at('2012-12-12T06:39'), frame: 'earth', target: 'toutatis', media: ['eso-2004'], summary: 'On December 12, 2012 Toutatis passed Earth at 6.9 million km, 18 times the distance to the Moon.' + where, source: wiki('4179_Toutatis') },
    { title: 'Chang’e 2 flyby', epoch: at('2012-12-13T08:30'), frame: 'target', target: 'toutatis', media: ['change2', 'change2-closeup'], summary: 'China’s Chang’e 2 flew past Toutatis on December 13, 2012 at about 08:30 UTC, at a distance of about 3 km, and photographed it with a camera. The spacecraft’s trajectory is not shown.', source: wiki('4179_Toutatis') },
  ]),
]
