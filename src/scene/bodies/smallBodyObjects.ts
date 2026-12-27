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
  'swift-tuttle', 'encke', 'ikeya-seki', 'ison', 'great-comet-1811', 'great-comet-1882', 'eros', 'bennu', 'vesta',
] as const

const at = (text: string) => Date.parse(text + 'Z')
const noon = (day: string) => at(day + 'T12:00')
const wiki = (page: string) => 'https://en.wikipedia.org/wiki/' + page
const sbdb = (designation: string) => 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=' + encodeURIComponent(designation)
const tail = ' The comet’s tails are drawn as a sketch of where they point and are not to scale.'

/** The Shoemaker–Levy 9 fragments with a cached orbit, and the time each reached Jupiter's cloud tops (UTC, at Jupiter), from Horizons. */
const sl9Fragments = [
  { letter: 'A', impact: '1994-07-16T19:29', blurb: 'The first fragment to hit Jupiter.' },
  { letter: 'C', impact: '1994-07-17T06:29', blurb: 'A fragment from the front of the chain.' },
  { letter: 'E', impact: '1994-07-17T14:30', blurb: 'A fragment from the front of the chain.' },
  { letter: 'G', impact: '1994-07-18T06:52', blurb: 'One of the biggest fragments. Its impact gave the most energetic explosion, roughly 6 million megatons of TNT.' },
  { letter: 'H', impact: '1994-07-18T18:50', blurb: 'A fragment from the middle of the chain.' },
  { letter: 'K', impact: '1994-07-19T09:42', blurb: 'A fragment from the middle of the chain.' },
  { letter: 'L', impact: '1994-07-19T21:35', blurb: 'A fragment from the middle of the chain.' },
  { letter: 'N', impact: '1994-07-20T09:47', blurb: 'A fragment from the second half of the chain.' },
  { letter: 'P2', impact: '1994-07-20T14:39', blurb: 'One of the two pieces fragment P split into.' },
  { letter: 'Q1', impact: '1994-07-20T19:32', blurb: 'One of the two pieces fragment Q split into.' },
  { letter: 'Q2', impact: '1994-07-20T19:02', blurb: 'One of the two pieces fragment Q split into.' },
  { letter: 'R', impact: '1994-07-21T04:53', blurb: 'A fragment from the end of the chain.' },
  { letter: 'S', impact: '1994-07-21T14:34', blurb: 'A fragment from the end of the chain.' },
  { letter: 'V', impact: '1994-07-22T03:41', blurb: 'A fragment from the end of the chain.' },
  { letter: 'W', impact: '1994-07-22T07:24', blurb: 'The last fragment to hit Jupiter.' },
]

export const smallBodyObjects: SmallBodyMission[] = [
  {
    id: 'halley', object: true, name: 'Halley’s Comet', agency: 'Seen since at least 240 BC', kind: 'comet', years: 'Last seen 1986, back 2061', status: 'active', color: '#9fd3ff', horizons: null,
    tagline: 'The most famous comet',
    intro: [
      'Halley’s Comet, 1P/Halley, returns about every 76 years, so many people see it once in a lifetime. Chinese astronomers recorded it as far back as 240 BC, and it appears on the Bayeux Tapestry in 1066. In 1705 Edmond Halley showed that the comets seen in 1531, 1607 and 1682 were one object and predicted it would return in 1758. It did, on Christmas night, 16 years after he died.',
      'Its orbit is a long, narrow ellipse that goes around the Sun backward, against the planets. It crosses inside the orbit of Venus at its closest and travels out beyond Neptune, 35 times farther from the Sun than Earth is. It reached that far point on December 9, 2023 and is now falling back toward the Sun.',
      'In 1986 an international fleet met the comet: the Soviet Vega 1 and Vega 2 probes, Japan’s Suisei and Sakigake, NASA’s ICE, and ESA’s Giotto, which came within about 600 km of the nucleus. Giotto showed a dark, potato-shaped lump about 15 km long that gave off jets of dust from only a few spots on its sunlit side.',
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
      { label: 'NASA · Deep Space Chronicle', url: 'https://science.nasa.gov/resource/deep-space-chronicle-a-chronology-of-deep-space-and-planetary-probes-1958-2000/' },
      { label: 'JAXA · Suisei', url: 'https://www.isas.jaxa.jp/en/missions/spacecraft/past/suisei.html' },
      { label: 'JAXA · Sakigake', url: 'https://www.isas.jaxa.jp/en/missions/spacecraft/past/sakigake.html' },
      { label: 'NASA · ISEE-3/ICE', url: 'https://science.nasa.gov/mission/isee-3-ice/' },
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
      { key: 'mcnaught', name: 'C/2006 P1 (McNaught)', kind: 'comet', blurb: 'A comet that came from the outer solar system and passed the Sun closer than Mercury. Its nucleus is thought to be a few kilometers across.', extentKm: [3, 3] },
    ],
    notes: [
      'The nucleus was never measured, because it is hidden inside the coma. The 3 km sphere here is a rough estimate from the comet’s brightness, not a measurement.',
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
      { key: 'tsuchinshan-atlas', name: 'C/2023 A3 (Tsuchinshan-ATLAS)', kind: 'comet', blurb: 'A long-period comet from the distant outer solar system. Its nucleus is no more than a few kilometers across.', extentKm: [5, 5] },
    ],
    notes: [
      'The nucleus has not been measured. Estimates give only an upper limit of a few kilometers, so the 5 km sphere here is probably a little too large.',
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
    targets: sl9Fragments.map(({ letter, blurb }) => ({
      key: 'fragment-' + letter.toLowerCase(), name: `D/1993 F2-${letter} (Shoemaker–Levy 9)`, kind: 'comet' as const,
      blurb: blurb + ' Fragment sizes were never measured directly; a 1 km sphere is drawn.', extentKm: [1, 1] as [number, number],
    })),
    notes: [
      'The 15 fragments that left clear marks on Jupiter are tracked, each until it hits the planet. The other fragments were too faint or merged with their neighbors. The comet was orbiting Jupiter, so in these Sun-centered positions the fragments travel along with the planet.',
      'Fragment sizes were never measured directly. Estimates run from a few hundred meters to about 2 km, so every fragment is drawn as a 1 km sphere.',
      'The times of the impacts are when each fragment reached Jupiter’s cloud tops, from its Horizons orbit. Light takes about 41 minutes to reach Earth from Jupiter, so astronomers on Earth recorded each impact about 41 minutes later.',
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
      { key: 'atlas-3i', name: '3I/ATLAS', kind: 'comet', blurb: 'An interstellar comet. Its nucleus is estimated at about 2.6 km across, though earlier estimates ran from 0.5 to 5.6 km.', extentKm: [2.6, 2.6] },
    ],
    notes: [
      'The nucleus is hidden by the comet’s cloud, so its size is an estimate from telescope observations and is still uncertain. The 2.6 km sphere here is that estimate.',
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
  {
    id: 'swift-tuttle', object: true, name: 'Comet Swift-Tuttle', agency: 'Lewis Swift and Horace Tuttle, 1862', kind: 'comet', years: 'Last seen 1992, back 2126', status: 'active', color: '#a8e0ff', horizons: null,
    tagline: 'The parent of the Perseid meteors',
    intro: [
      'Comet 109P/Swift–Tuttle is the source of the Perseids, the meteor shower every August that is the most watched of the year. Each grain of the shower is a speck of dust the comet left in its path, and when Earth passes through that stream around August 12 the specks burn up in the sky.',
      'Lewis Swift found it on July 16, 1862, and Horace Tuttle independently on July 19. It was then easy to see with the naked eye. Astronomers worked out that it was the same comet seen in 1737, and it was recovered on September 26, 1992 by Tsuruhiko Kiuchi in Japan, on its way back to the Sun. It goes around the Sun every 133 years, in a long ellipse that takes it to just inside the orbit of Earth and out beyond Pluto, to 51 AU.',
      'At about 26 km across it is the largest object known that repeatedly passes close to Earth, and it moves backward, against the planets. It next passes the Sun on July 12, 2126, and Earth at about 23 million km on August 5, 2126. A 1993 prediction that it might hit Earth in 2126 was withdrawn when its orbit was improved.',
    ],
    targets: [
      { key: 'swift-tuttle', name: '109P/Swift–Tuttle', kind: 'comet', blurb: 'A giant comet nucleus, about 26 km across, on an orbit tilted 113° and run backward.' },
    ],
    notes: [
      'No impact with Earth is predicted for at least the next thousand years.',
      'The Perseids are named for the constellation of Perseus, the direction the meteors seem to come from, and the comet’s orbit is nearly the same as the stream’s.',
      'The path is a JPL Horizons orbit from 1862 to 2199, sampled every 90 days far from the Sun and daily near its three perihelia, in 1862, 1992 and 2126.' + tail,
    ],
    sources: [
      { label: 'Wikipedia · 109P/Swift–Tuttle', url: wiki('109P/Swift%E2%80%93Tuttle') },
      { label: 'JPL Small-Body Database · 109P', url: sbdb('109P') },
    ],
  },
  {
    id: 'encke', object: true, name: 'Comet Encke', agency: 'Pierre Méchain, 1786', kind: 'comet', years: 'Every 3.3 years', status: 'active', color: '#9fe2d2', horizons: null,
    tagline: 'The shortest period of any bright comet',
    intro: [
      'Comet 2P/Encke goes around the Sun every 3.3 years, the shortest period of any comet visible to the naked eye, and it has been seen at dozens of returns. Pierre Méchain found it in 1786, and others saw it again in 1795, 1805 and 1818. In 1819 the German astronomer Johann Encke worked out that these were one comet, with a period of 3.3 years, and predicted its return in 1822. It was only the second comet shown to return, after Halley’s.',
      'The comet is small, about 4.8 km across, and very dark, reflecting only about 5% of the light that falls on it. At perihelion, 0.34 AU, it is closer to the Sun than Mercury is on average, and it turns about every 11 hours.',
      'It is the parent of the Taurid meteors, which are seen in October and November.',
    ],
    targets: [
      { key: 'encke', name: '2P/Encke', kind: 'comet', blurb: 'A small, very dark nucleus about 4.8 km across, on the shortest orbit of any bright comet.' },
    ],
    notes: [
      'On April 20, 2007 a burst of solar wind from the Sun hit the comet and tore off its tail, which NASA’s STEREO spacecraft recorded.',
      'In November 2013 NASA’s MESSENGER spacecraft, at Mercury, photographed the comet near perihelion.',
      'The path is a JPL Horizons orbit from 1995 to 2030, sampled every three to four days, and every six hours around the 2013 perihelion.' + tail,
    ],
    sources: [
      { label: 'Wikipedia · Comet Encke', url: wiki('Comet_Encke') },
      { label: 'JPL Small-Body Database · 2P', url: sbdb('2P') },
    ],
  },
  {
    id: 'ikeya-seki', object: true, name: 'Comet Ikeya–Seki', agency: 'Kaoru Ikeya and Tsutomu Seki, 1965', kind: 'comet', years: '1965', status: 'ended', color: '#ffb36b', horizons: null,
    tagline: 'A sungrazer bright by day',
    intro: [
      'Comet Ikeya–Seki, C/1965 S1, was found on September 18, 1965 by two Japanese amateur astronomers, Kaoru Ikeya and Tsutomu Seki, who spotted it independently of each other. On October 21 it passed the Sun at a distance of only 0.0078 AU, about 1.2 million km from the center of the Sun, which is less than half a million km above its surface, so close that it was inside the Sun’s outer atmosphere.',
      'It is one of the Kreutz sungrazers, a family of comets that are fragments of one giant comet that broke up long ago. At perihelion it moved at nearly 500 km/s and was bright enough to see in the daytime sky, next to the Sun, at a magnitude of about −10. Its nucleus broke into pieces in the heat.',
      'In the weeks after, observers in the southern hemisphere saw a long, curved tail rising before dawn. It is often called the brightest comet of the 20th century. It will return in about 880 years.',
    ],
    targets: [
      { key: 'ikeya-seki', name: 'C/1965 S1 (Ikeya–Seki)', kind: 'comet', blurb: 'A fragment of the Kreutz sungrazer family, which broke up when it passed the Sun.' },
    ],
    notes: [
      'The data shown are for the main piece, the one JPL calls C/1965 S1-A.',
      'In 1967 Brian Marsden showed that the comet’s orbit is nearly the same as that of the Great Comet of 1882, so both are probably pieces of one comet that broke up. The Kreutz family is still being found: SOHO has seen thousands of comets, most of them sungrazers of this family.',
      'The nucleus was never measured, because it is hidden inside the coma, so a 2 km placeholder sphere is drawn.',
      'The path is a JPL Horizons orbit from August 1965 to April 1966, sampled every 6 minutes at perihelion.' + tail,
    ],
    sources: [
      { label: 'Wikipedia · Comet Ikeya–Seki', url: wiki('Comet_Ikeya%E2%80%93Seki') },
      { label: 'Wikipedia · Kreutz sungrazers', url: wiki('Kreutz_Sungrazers') },
    ],
  },
  {
    id: 'ison', object: true, name: 'Comet ISON', agency: 'Vitali Nevski and Artyom Novichonok, 2012', kind: 'comet', years: '2012–2013', status: 'ended', color: '#ff9f8a', horizons: null,
    tagline: 'The "comet of the century" that did not survive',
    intro: [
      'Comet ISON, C/2012 S1, was discovered on September 21, 2012 by two amateur astronomers, Vitali Nevski and Artyom Novichonok, in images from a telescope of the International Scientific Optical Network in Russia. It was more than 6 AU from the Sun, far beyond Jupiter, and it was coming in for the first time from the Oort cloud.',
      'Because it was so bright so far out, and was going to pass the Sun at only 0.0125 AU, about 1.9 million km from the center of the Sun, forecasters said it could be the "comet of the century", bright enough to see in daytime. It was watched by dozens of telescopes and spacecraft, including Hubble and probes at Mars.',
      'It reached perihelion on November 28, 2013, and the nucleus fell apart in the heat. A small cloud of debris came out of the Sun’s glare and faded over the following days. It had not been the comet of the century, but it was probably the most closely watched comet in history.',
    ],
    targets: [
      { key: 'ison', name: 'C/2012 S1 (ISON)', kind: 'comet', blurb: 'A first-time visitor from the Oort cloud, a small nucleus a few kilometers across that broke up near the Sun.' },
    ],
    notes: [
      'Estimates put the nucleus at only about 1 to 2 km across, too small to survive the heat, and it was probably already breaking up when it reached perihelion.',
      'The orbit here is the one the comet was on before it fell apart. Nothing is left of the nucleus to follow after November 28, 2013, so the path ends in January 2014.',
      'The database has no measured size, so a 2 km placeholder sphere is drawn, which is close to the estimates.',
      'The path is a JPL Horizons orbit from September 2012 to January 2014, sampled every 15 minutes at perihelion.' + tail,
    ],
    sources: [
      { label: 'NASA · Comet ISON', url: 'https://science.nasa.gov/solar-system/comets/c-2012-s1-ison/' },
      { label: 'Wikipedia · Comet ISON', url: wiki('Comet_ISON') },
    ],
  },
  {
    id: 'great-comet-1811', object: true, name: 'The Great Comet of 1811', agency: 'Honoré Flaugergues, 1811', kind: 'comet', years: '1811–1812', status: 'ended', color: '#ffd77a', horizons: null,
    tagline: 'Visible for nine months, before telescopes could photograph it',
    intro: [
      'The Great Comet of 1811, C/1811 F1, was discovered by the French astronomer Honoré Flaugergues on March 25, 1811, when it was far away and still faint. By autumn it had become a brilliant object with a head that, by some accounts, was larger than the Sun and a tail that stretched across much of the sky. It was easy to see with the naked eye for about 260 days, a record until Hale–Bopp in 1997.',
      'It passed the Sun on September 12, 1811, at 1.04 AU, and Earth on October 16, at 1.22 AU. People wrote about it in letters, diaries and in the Russian novel War and Peace, in which it appears in the sky of 1812. The wine of that year, a very good vintage, was called "comet wine" for generations.',
      'Its orbit takes about 3,100 years, so no one alive will see it again, and nobody has photographed it. It was measured by hand, with drawings and sketches, and drawings by observers such as William Herschel are the source of what we know.',
    ],
    targets: [
      { key: 'great-comet-1811', name: 'C/1811 F1 (Great Comet)', kind: 'comet', blurb: 'One of the largest comets ever seen, with a coma wider than the Sun. Its nucleus has never been measured.' },
    ],
    notes: [
      'The position comes from a modern orbit solved from the old observations, so it is much less certain than that of a recent comet, and the 3,100-year period is worked out from the size of that orbit. The nucleus was never measured, so a 2 km placeholder sphere is drawn.',
      'The path is a JPL Horizons orbit from March 1811 to the end of 1812.' + tail,
    ],
    sources: [
      { label: 'Wikipedia · Great Comet of 1811', url: wiki('Great_Comet_of_1811') },
      { label: 'JPL Small-Body Database · C/1811 F1', url: sbdb('C/1811 F1') },
    ],
  },
  {
    id: 'great-comet-1882', object: true, name: 'The Great Comet of 1882', agency: 'Many observers, September 1882', kind: 'comet', years: '1882', status: 'ended', color: '#fff2a6', horizons: null,
    tagline: 'The first great comet to be photographed',
    intro: [
      'The Great September Comet, C/1882 R1, appeared in the southern sky in early September 1882. On September 17 it passed the Sun at a distance of only 0.0077 AU, about 1.2 million km from the center of the Sun, and it was bright enough to be seen in the daytime sky right next to the Sun. Observers who followed it saw its nucleus break into several pieces.',
      'In November, from the Cape of Good Hope, the astronomer David Gill made some of the first good photographs of a comet. They showed the comet’s tail and hundreds of faint stars behind it, which astonished astronomers: it was clear that photography could map the stars. Gill’s success inspired the Carte du Ciel, a project to photograph the whole sky, begun in 1887.',
      'The comet was a Kreutz sungrazer, like Comet Ikeya–Seki. In 1967 Brian Marsden showed that the two have such similar orbits that they are probably both fragments of one comet that broke up. Its orbit takes about 670 years, so it will not be back before about the year 2550.',
    ],
    targets: [
      { key: 'great-comet-1882', name: 'C/1882 R1 (Great September Comet)', kind: 'comet', blurb: 'A fragment of the Kreutz sungrazer family, which broke into pieces after it passed the Sun.' },
    ],
    notes: [
      'The position comes from a modern solution of the old observations. The data shown are for the main piece, the one JPL calls C/1882 R1-A, and the others are not drawn.',
      'The nucleus was never measured, so a 2 km placeholder sphere is drawn.',
      'The path is a JPL Horizons orbit from June 1882 to the end of 1883, sampled every 6 minutes at perihelion.' + tail,
    ],
    sources: [
      { label: 'Wikipedia · Great Comet of 1882', url: wiki('Great_Comet_of_1882') },
      { label: 'Wikipedia · Kreutz sungrazers', url: wiki('Kreutz_Sungrazers') },
    ],
  },
  {
    id: 'eros', object: true, name: '433 Eros', agency: 'Gustav Witt and Auguste Charlois, 1898', kind: 'asteroid', years: 'Close passes in 1931, 1975, 2012 and 2056', status: 'active', color: '#e6b87a', horizons: null,
    tagline: 'The first near-Earth asteroid',
    intro: [
      '433 Eros was discovered on August 13, 1898 by Gustav Witt in Berlin, and, the same night, independently by Auguste Charlois in Nice. It was the first near-Earth asteroid found, and it was a surprise: unlike most asteroids it goes inside the orbit of Mars, to 1.13 AU from the Sun, and it can pass close to Earth.',
      'At 34 km long and about 11 km wide it is one of the largest near-Earth asteroids, a peanut-shaped S-type, with a day of about 5.3 hours. In 1931 it passed Earth at 26 million km, and astronomers around the world measured its position to find the distance to the Sun, the most accurate yet.',
      'NASA’s NEAR Shoemaker went into orbit around it in February 2000 and landed on it on February 12, 2001, the first orbit and landing at an asteroid. The pass of January 23, 1975 was at 0.151 AU, and the next close one, on January 24, 2056, will be at 0.150 AU, about 22 million km, which is still 58 times the distance to the Moon.',
    ],
    targets: [
      { key: 'eros', name: '433 Eros', kind: 'asteroid', blurb: 'A 34 km, peanut-shaped S-type asteroid that crosses the orbit of Mars and passes Earth at 22 million km or more.' },
    ],
    notes: [
      'The shape is NASA’s model from NEAR Shoemaker, at its real size. NEAR’s own trajectory and photos are on the NEAR Shoemaker page.',
      'Eros is not a threat: its closest passes are about 22 million km, and its orbit is known precisely.',
      'The path is a JPL Horizons orbit from 1898 to 2060, sampled every 25 days and every six hours around the close passes of 1931, 1975, 2012 and 2056.',
    ],
    sources: [
      { label: 'Wikipedia · 433 Eros', url: wiki('433_Eros') },
      { label: 'NASA · Eros', url: 'https://science.nasa.gov/solar-system/asteroids/433-eros/' },
      { label: 'JPL Small-Body Database · 433 Eros', url: sbdb('433') },
    ],
  },
  {
    id: 'bennu', object: true, name: '101955 Bennu', agency: 'LINEAR, 1999', kind: 'asteroid', years: 'Close passes in 2060 and 2135', status: 'active', color: '#b9b4ac', horizons: null,
    tagline: 'The asteroid with a sample on Earth',
    intro: [
      '101955 Bennu was discovered on September 11, 1999 by the LINEAR survey in New Mexico. It is a dark, carbon-rich asteroid about 490 m across, shaped like a spinning top and made of loose rubble. It orbits the Sun every 1.2 years and crosses Earth’s orbit.',
      'NASA’s OSIRIS-REx reached it in 2018, collected about 120 g of its surface, and returned it to Earth in September 2023. The sample holds water-bearing clays, carbon compounds, amino acids, and all five of the nucleobases that make DNA and RNA.',
      'Bennu is among the asteroids with the highest known chance of hitting Earth, though that chance is tiny. It passes Earth at 750,000 km on September 23, 2060, and on September 25, 2135 it passes at about 204,000 km, closer than the Moon. That encounter will change its orbit, and NASA’s 2021 analysis gave a chance of about 1 in 1,750 that it hits Earth in one of the years from 2178 to 2290, most likely on September 24, 2182.',
    ],
    targets: [
      { key: 'bennu', name: '101955 Bennu', kind: 'asteroid', blurb: 'A dark rubble pile shaped like a spinning top, a fragment of an older asteroid.' },
    ],
    notes: [
      'The shape is NASA’s model from OSIRIS-REx, at its real size. The spacecraft’s own trajectory and photos are on the OSIRIS-REx page.',
      'The 2135 pass is a prediction, and the orbit here stops a few days after it. JPL gives the closest distance as about 204,000 km; the range readout in this viewer can differ from that by a few thousand km, because Earth’s own position a century ahead is only approximate here. The chance of an impact is very small and will be known better as Bennu is tracked.',
      'The path is a JPL Horizons orbit from 1999 to September 2135, sampled every 20 days and every two hours around the three closest passes.',
    ],
    sources: [
      { label: 'NASA · Bennu', url: 'https://science.nasa.gov/solar-system/asteroids/101955-bennu/' },
      { label: 'Wikipedia · 101955 Bennu', url: wiki('101955_Bennu') },
      { label: 'JPL Small-Body Database · 101955 Bennu', url: sbdb('101955') },
    ],
  },
  {
    id: 'vesta', object: true, name: '4 Vesta', agency: 'Heinrich Olbers, 1807', kind: 'asteroid', years: 'Orbited by Dawn 2011–2012', status: 'ended', color: '#d7c4a3', horizons: null,
    tagline: 'The bright asteroid with a giant southern crater',
    intro: [
      '4 Vesta is the second most massive body in the asteroid belt, after Ceres, and the brightest asteroid as seen from Earth: at its best it can be seen without a telescope. Heinrich Olbers found it on March 29, 1807 from Bremen, and it was named for the Roman goddess of the hearth. It is about 525 km across on average, a rocky world that melted early in its history and separated into a metal core, a rocky mantle and a crust, more like a small planet than a rubble pile.',
      'NASA’s Dawn spacecraft went into orbit around it on July 16, 2011 and stayed until September 5, 2012. It found a battered surface, huge troughs around the equator, and two overlapping impact basins at the south pole. The younger one, Rheasilvia, is about 500 km wide and has a central peak more than 20 km high. Pieces blasted off Vesta in those impacts are the HED meteorites, which fall on Earth and are the only meteorites matched to a known large asteroid.',
      'Vesta takes 3.6 years to go around the Sun, between about 2.2 and 2.6 AU, and a day on it is about 5.3 hours long. Dawn’s own path is on the Dawn page.',
    ],
    targets: [
      { key: 'vesta', name: '4 Vesta', kind: 'asteroid', blurb: 'A differentiated, rocky world with a giant crater at its south pole. Many meteorites on Earth come from it.',
        facts: [
          { label: 'Mass', value: 'about 2.6 × 10²⁰ kg, roughly 9% of the asteroid belt' },
          { label: 'Surface', value: 'Basaltic crust, like volcanic rock on Earth; bright and dark patches; equatorial troughs from the giant impacts' },
          { label: 'Moons', value: 'None' },
        ] },
    ],
    notes: [
      'The shape drawn is NASA’s model from Dawn’s measurements, with Dawn’s colors, at its real size. Dawn’s own trajectory is on the Dawn page.',
      'Vesta was long called the smallest terrestrial planet: it has a core, mantle and crust. It is an asteroid, and since 2006 Ceres, not Vesta, is the dwarf planet of the belt.',
      'The path is a JPL Horizons orbit from 1807 to 2100, sampled every 30 days.',
    ],
    sources: [
      { label: 'NASA · Vesta', url: 'https://science.nasa.gov/solar-system/asteroids/4-vesta/' },
      { label: 'NASA · Dawn', url: 'https://science.nasa.gov/mission/dawn/' },
      { label: 'Wikipedia · 4 Vesta', url: wiki('4_Vesta') },
      { label: 'JPL Small-Body Database · 4 Vesta', url: sbdb('4') },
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
    { title: 'Vega 1 flyby', epoch: at('1986-03-06T07:20'), frame: 'target', target: 'halley', summary: 'The Soviet Vega 1 probe passed within 8,889 km of Halley at 07:20 UTC on March 6, 1986, and took more than 500 pictures during a three-hour encounter. Vega 1’s trajectory is not shown.', source: 'https://science.nasa.gov/wp-content/uploads/2023/09/DSC_monograph24.pdf' },
    { title: 'Suisei flyby', epoch: at('1986-03-08T13:06'), frame: 'target', target: 'halley', summary: 'Japan’s Suisei flew within 152,400 km of the nucleus at 13:06 UTC on March 8, 1986, and returned ultraviolet images of the hydrogen coma. Suisei’s trajectory is not shown.', source: 'https://science.nasa.gov/wp-content/uploads/2023/09/DSC_monograph24.pdf' },
    { title: 'Vega 2 flyby', epoch: at('1986-03-09T07:20'), frame: 'target', target: 'halley', summary: 'Vega 2 made its closest approach to Halley at 07:20 UTC on March 9, 1986, at 76.8 km/s, and took 700 images of the comet. Vega 2’s trajectory is not shown.', source: 'https://science.nasa.gov/wp-content/uploads/2023/09/DSC_monograph24.pdf' },
    { title: 'Sakigake flyby', epoch: at('1986-03-11T04:18'), frame: 'target', target: 'halley', summary: 'Japan’s Sakigake made its closest approach to Halley at 04:18 UTC on March 11, 1986, at 6.99 million km, and measured the solar wind and magnetic field near the comet. Sakigake’s trajectory is not shown.', source: 'https://science.nasa.gov/wp-content/uploads/2023/09/DSC_monograph24.pdf' },
    { title: 'Giotto flyby', epoch: at('1986-03-14T00:03'), frame: 'target', target: 'halley', media: ['giotto', 'halley-1991'], summary: 'ESA’s Giotto flew within about 600 km of the nucleus on March 14, 1986 at 68 km/s, and sent back the first close-up pictures of one. It showed dark jets coming from a nucleus about 15 km long. Giotto’s trajectory is not shown.', source: 'https://www.esa.int/Science_Exploration/Space_Science/Giotto_overview' },
    { title: 'ICE Halley pass', epoch: noon('1986-03-28'), dateOnly: true, frame: 'target', target: 'halley', summary: 'On March 28, 1986 NASA’s ICE spacecraft flew to about 40.2 million km on the sunward side of Halley and provided upstream solar wind data for the fleet. ICE’s trajectory is not shown.' + dateNote, source: 'https://science.nasa.gov/mission/isee-3-ice/' },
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
    ...sl9Fragments.map(({ letter, impact }): EventInput => {
      const when = 'July ' + Number(impact.slice(8, 10))
      const summary = letter === 'A'
        ? `Fragment A reached Jupiter at ${impact.slice(11)} UTC on July 16, 1994 (astronomers on Earth recorded it about 41 minutes later, at about 20:13), the first of the impacts.`
        : letter === 'G'
          ? 'Fragment G reached Jupiter at about 06:52 UTC on July 18, 1994 (07:33 on Earth, after the light-travel time), at about 60 km/s. It was the biggest of the impacts: a fireball rose thousands of kilometers, and the scar it left was about as wide as Earth.'
          : `Fragment ${letter} reached Jupiter at about ${impact.slice(11)} UTC on ${when}, 1994, at about 60 km/s. Astronomers on Earth recorded it about 41 minutes later, after the light-travel time.`
      return {
        title: letter === 'A' ? 'First impact' : `Fragment ${letter} hits Jupiter`, epoch: at(impact), frame: 'jupiter', target: 'fragment-' + letter.toLowerCase(), summary,
        ...(letter === 'A' ? { media: ['first-impact'] } : letter === 'G' ? { media: ['g-impact', 'bruised', 'scars'] } : {}),
        source: wiki('Comet_Shoemaker%E2%80%93Levy_9'),
      }
    }),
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
  ...events('swift-tuttle', [
    { title: 'Discovery 1862', epoch: noon('1862-07-16'), dateOnly: true, frame: 'sun', target: 'swift-tuttle', media: ['schmidt-1862'], summary: 'Lewis Swift found the comet from Marathon, New York, on July 16, 1862, and Horace Tuttle found it independently three days later from Cambridge, Massachusetts.' + dateNote, source: wiki('109P/Swift%E2%80%93Tuttle') },
    { title: 'Perihelion 1862', epoch: noon('1862-08-23'), dateOnly: true, frame: 'sun', target: 'swift-tuttle', summary: 'The comet passed the Sun on about August 23, 1862, at 0.96 AU, just inside the orbit of Earth, and was easy to see with the naked eye in the northern sky.' + dateNote, source: wiki('109P/Swift%E2%80%93Tuttle') },
    { title: 'Found again 1992', epoch: noon('1992-09-26'), dateOnly: true, frame: 'sun', target: 'swift-tuttle', media: ['calar-alto-1992'], summary: 'Tsuruhiko Kiuchi, an amateur in Japan, recovered the comet on September 26, 1992, after 130 years, on its way back to the Sun. It was predicted to return that year.' + dateNote, source: wiki('109P/Swift%E2%80%93Tuttle') },
    { title: 'Perihelion 1992', epoch: noon('1992-12-12'), dateOnly: true, frame: 'sun', target: 'swift-tuttle', summary: 'The comet passed the Sun on about December 12, 1992 at 0.96 AU. It was a modest comet, at best barely visible without a telescope.' + dateNote, source: wiki('109P/Swift%E2%80%93Tuttle') },
    { title: 'Perihelion 2126', epoch: at('2126-07-12T12:00'), dateOnly: true, planned: true, frame: 'sun', target: 'swift-tuttle', summary: 'The next perihelion is predicted for about July 12, 2126, at 0.96 AU. The orbit is a prediction and will change a little.' + dateNote, source: wiki('109P/Swift%E2%80%93Tuttle') },
    { title: 'Closest to Earth 2126', epoch: at('2126-08-05T15:50'), planned: true, frame: 'earth', target: 'swift-tuttle', media: ['earth-2126', 'iss-perseid'], summary: 'On August 5, 2126 the comet is predicted to pass Earth at 0.15 AU, about 23 million km.' + where, source: wiki('109P/Swift%E2%80%93Tuttle') },
  ]),
  ...events('encke', [
    { title: 'Perihelion 2007 and the lost tail', epoch: noon('2007-04-20'), dateOnly: true, frame: 'sun', target: 'encke', media: ['tail-rip'], summary: 'On April 20, 2007 a burst of gas from the Sun hit Encke just as it passed perihelion, and NASA’s STEREO spacecraft watched the comet’s tail break away.' + dateNote, source: wiki('Comet_Encke') },
    { title: 'Perihelion 2013', epoch: noon('2013-11-21'), dateOnly: true, frame: 'sun', target: 'encke', media: ['messenger', 'stereo-pair'], summary: 'Encke passed the Sun on about November 21, 2013, at 0.34 AU. On November 17, MESSENGER photographed it from Mercury at 3.7 million km, and STEREO watched it together with Comet ISON.' + dateNote, source: wiki('Comet_Encke') },
    { title: 'Perihelion 2023', epoch: at('2023-10-22T13:38'), frame: 'sun', target: 'encke', summary: 'The most recent perihelion was on October 22, 2023, at 0.34 AU. It will be back in early 2027.' + where, source: sbdb('2P') },
  ]),
  ...events('ikeya-seki', [
    { title: 'Discovery', epoch: noon('1965-09-18'), dateOnly: true, frame: 'sun', target: 'ikeya-seki', summary: 'Kaoru Ikeya and Tsutomu Seki found the comet separately on September 18, 1965, from Japan.' + dateNote, source: wiki('Comet_Ikeya%E2%80%93Seki') },
    { title: 'Perihelion', epoch: at('1965-10-21T04:25'), frame: 'sun', target: 'ikeya-seki', summary: 'The comet passed the Sun at 04:25 UTC on October 21, 1965, at 0.0078 AU, moving at nearly 500 km/s. Observers in Japan saw it in the daytime sky just beside the Sun.' + where, source: wiki('Comet_Ikeya%E2%80%93Seki') },
    { title: 'The tail', epoch: noon('1965-10-30'), dateOnly: true, frame: 'earth', target: 'ikeya-seki', media: ['noirlab', 'tail-1965'], summary: 'In late October the comet was a brilliant object with a long tail, low in the dawn sky. The picture, by Roger Lynds, was taken on October 29, 1965.' + dateNote, source: 'https://noirlab.edu/public/images/noao-01854/' },
    { title: 'A double nucleus', epoch: noon('1965-11-06'), dateOnly: true, frame: 'target', target: 'ikeya-seki', media: ['nucleus-1965'], summary: 'On November 6, 1965 James Young at the Table Mountain Observatory in California photographed two nuclei close together, the pieces into which the comet had broken at perihelion.' + dateNote, source: wiki('Comet_Ikeya%E2%80%93Seki') },
  ]),
  ...events('ison', [
    { title: 'Discovery', epoch: noon('2012-09-21'), dateOnly: true, frame: 'sun', target: 'ison', summary: 'Vitali Nevski and Artyom Novichonok found the comet on September 21, 2012 in images from a telescope near Kislovodsk, Russia, at 6.3 AU from the Sun.' + dateNote, source: wiki('Comet_ISON') },
    { title: 'Hubble photograph', epoch: noon('2013-04-10'), dateOnly: true, frame: 'sun', target: 'ison', media: ['hubble'], summary: 'On April 10, 2013 Hubble photographed the comet at about 4.2 AU from the Sun, and showed that the nucleus was no larger than about 4 km.' + dateNote, source: wiki('Comet_ISON') },
    { title: 'Passes Mars', epoch: noon('2013-10-01'), dateOnly: true, frame: 'mars', target: 'ison', summary: 'On October 1, 2013 the comet passed Mars at about 0.07 AU, about 11 million km. Mars orbiters and rovers photographed it.' + dateNote, source: wiki('Comet_ISON') },
    { title: 'Before perihelion', epoch: noon('2013-11-15'), dateOnly: true, frame: 'sun', target: 'ison', media: ['trappist'], summary: 'In mid-November 2013 the comet was in the morning sky, brightening more slowly than many had hoped. The picture is from ESO’s TRAPPIST telescope in Chile on November 15.' + dateNote, source: 'https://www.eso.org/public/images/potw1346a/' },
    { title: 'Perihelion', epoch: at('2013-11-28T18:21'), frame: 'sun', target: 'ison', media: ['stereo', 'approach'], summary: 'ISON passed the Sun on November 28, 2013, at 0.0125 AU, and the nucleus broke apart in the heat, leaving a cloud of debris.' + where, source: wiki('Comet_ISON') },
  ]),
  ...events('great-comet-1811', [
    { title: 'Discovery', epoch: noon('1811-03-25'), dateOnly: true, frame: 'sun', target: 'great-comet-1811', summary: 'Honoré Flaugergues found the comet on March 25, 1811, from Viviers, in France, when it was still faint.' + dateNote, source: wiki('Great_Comet_of_1811') },
    { title: 'Perihelion', epoch: at('1811-09-12T18:08'), frame: 'sun', target: 'great-comet-1811', media: ['smyth'], summary: 'The comet passed the Sun on September 12, 1811, at 1.04 AU, just outside the orbit of Earth..' + where, source: wiki('Great_Comet_of_1811') },
    { title: 'Closest to Earth', epoch: noon('1811-10-16'), dateOnly: true, frame: 'earth', target: 'great-comet-1811', media: ['illustration', 'animation'], summary: 'On October 16, 1811 the comet was at its closest to Earth, 1.22 AU, about 183 million km. The comet was a spectacular sight in the autumn evening sky.' + dateNote, source: wiki('Great_Comet_of_1811') },
  ]),
  ...events('great-comet-1882', [
    { title: 'Perihelion', epoch: at('1882-09-17T17:22'), frame: 'sun', target: 'great-comet-1882', summary: 'The comet passed the Sun on September 17, 1882, at 0.0077 AU. It was seen in the daytime sky beside the Sun that day, and its nucleus soon broke into several pieces.' + where, source: wiki('Great_Comet_of_1882') },
    { title: 'Gill’s photograph', epoch: noon('1882-11-07'), dateOnly: true, frame: 'earth', target: 'great-comet-1882', media: ['gill'], summary: 'On November 7, 1882 David Gill in South Africa photographed the comet and the thousands of stars behind it. The picture helped to inspire the Carte du Ciel, the first photographic survey of the whole sky.' + dateNote, source: wiki('Great_Comet_of_1882') },
  ]),
  ...events('eros', [
    { title: 'Discovery', epoch: noon('1898-08-13'), dateOnly: true, frame: 'sun', target: 'eros', summary: 'Gustav Witt in Berlin and Auguste Charlois in Nice found Eros on the night of August 13, 1898, the first near-Earth asteroid ever found.' + dateNote, source: wiki('433_Eros') },
    { title: 'Closest to Earth 1931', epoch: at('1931-01-30T04:07'), frame: 'earth', target: 'eros', summary: 'On January 30, 1931 Eros passed Earth at 0.174 AU, 26 million km. Telescopes around the world measured its position, and gave the best value then of the distance from Earth to the Sun.' + where, source: wiki('433_Eros') },
    { title: 'Closest to Earth 1975', epoch: at('1975-01-23T07:39'), frame: 'earth', target: 'eros', summary: 'On January 23, 1975 Eros passed Earth at 0.151 AU, about 22.6 million km, one of its closest passes.' + where, source: wiki('433_Eros') },
    { title: 'NEAR Shoemaker lands', epoch: noon('2001-02-12'), dateOnly: true, frame: 'target', target: 'eros', media: ['mosaic', 'color', 'rotation', 'regolith'], summary: 'NASA’s NEAR Shoemaker spacecraft orbited Eros from February 2000 and, on February 12, 2001, landed on it, the first landing on an asteroid. Its pictures give the shape drawn here.' + dateNote, source: 'https://science.nasa.gov/mission/near-shoemaker/' },
    { title: 'Closest to Earth 2012', epoch: at('2012-01-31T11:01'), frame: 'earth', target: 'eros', summary: 'On January 31, 2012 Eros passed Earth at 0.179 AU, 26.7 million km.' + where, source: wiki('433_Eros') },
    { title: 'Closest to Earth 2056', epoch: at('2056-01-24T11:03'), planned: true, frame: 'earth', target: 'eros', summary: 'On January 24, 2056 Eros will pass Earth at 0.150 AU, about 22.4 million km, a little closer than in 1975. This is a prediction from the best orbit today.' + where, source: wiki('433_Eros') },
  ]),
  ...events('bennu', [
    { title: 'Discovery', epoch: noon('1999-09-11'), dateOnly: true, frame: 'sun', target: 'bennu', summary: 'The LINEAR survey in New Mexico found Bennu on September 11, 1999, and it was named in 2013 after a bird in Egyptian myth, by a student who won a contest.' + dateNote, source: wiki('101955_Bennu') },
    { title: 'Closest to Earth 1999', epoch: at('1999-09-22T18:30'), frame: 'earth', target: 'bennu', summary: 'Eleven days after it was found, Bennu passed Earth at 2.2 million km, about 5.7 times the distance to the Moon.' + where, source: wiki('101955_Bennu') },
    { title: 'OSIRIS-REx arrives', epoch: noon('2018-12-03'), dateOnly: true, frame: 'target', target: 'bennu', media: ['mosaic', 'rotation', 'ejection'], summary: 'NASA’s OSIRIS-REx reached Bennu on December 3, 2018. It found a rubble pile, and a few weeks later saw it throwing small pieces of rock off its surface.' + dateNote, source: 'https://science.nasa.gov/mission/osiris-rex/' },
    { title: 'Sample collected', epoch: noon('2020-10-20'), dateOnly: true, frame: 'target', target: 'bennu', media: ['tag'], summary: 'On October 20, 2020 OSIRIS-REx touched the surface for a few seconds and collected a sample, about 120 g.' + dateNote, source: 'https://science.nasa.gov/mission/osiris-rex/' },
    { title: 'Sample returns to Earth', epoch: noon('2023-09-24'), dateOnly: true, frame: 'sun', target: 'bennu', summary: 'On September 24, 2023 the sample capsule landed in the Utah desert.' + dateNote, source: 'https://science.nasa.gov/mission/osiris-rex/' },
    { title: 'Closest to Earth 2060', epoch: at('2060-09-23T00:36'), planned: true, frame: 'earth', target: 'bennu', summary: 'On September 23, 2060 Bennu will pass Earth at about 750,000 km, twice the distance to the Moon.' + where, source: wiki('101955_Bennu') },
    { title: 'Closest to Earth 2135', epoch: at('2135-09-25T07:49'), planned: true, frame: 'earth', target: 'bennu', media: ['flyby-2135'], summary: 'On September 25, 2135 Bennu is predicted to pass Earth at about 204,000 km, closer than the Moon. Earth’s gravity will change its orbit, which is what makes later years uncertain.' + where, source: wiki('101955_Bennu') },
  ]),
  ...events('vesta', [
    { title: 'Discovery', epoch: noon('1807-03-29'), dateOnly: true, frame: 'sun', target: 'vesta', summary: 'Heinrich Olbers found Vesta on March 29, 1807 from Bremen. It was the fourth asteroid found, after Ceres, Pallas and Juno.' + dateNote, source: wiki('4_Vesta') },
    { title: 'Dawn arrives', epoch: noon('2011-07-16'), dateOnly: true, frame: 'target', target: 'vesta', media: ['vesta', 'vesta-hemispheres'], summary: 'NASA’s Dawn entered orbit around Vesta on July 16, 2011, the first spacecraft to orbit a body in the main asteroid belt. The pictures show Vesta in natural color, and the two hemispheres with the huge Rheasilvia basin in the south.' + dateNote, source: 'https://science.nasa.gov/mission/dawn/' },
    { title: 'Dawn departs', epoch: noon('2012-09-05'), dateOnly: true, frame: 'target', target: 'vesta', summary: 'On September 5, 2012 Dawn left Vesta and set out for Ceres, using its ion engines to spiral away. It reached Ceres in March 2015.' + dateNote, source: 'https://science.nasa.gov/mission/dawn/' },
  ]),
]