/** Atmosphere and weather notes for the giant-planet pages, drawn from NASA facts and Hubble releases. */

export type AtmosphereNote = {
  headline: string
  paragraphs: string[]
  sources: { href: string; label: string }[]
}

export const atmosphereNotes: Partial<Record<'jupiter' | 'saturn' | 'neptune', AtmosphereNote>> = {
  jupiter: {
    headline: 'The Great Red Spot over time',
    paragraphs: [
      'Jupiter’s Great Red Spot is an anticyclonic storm larger than Earth. NASA’s Jupiter facts page notes that it has been observed for more than 300 years, and that winds in the surrounding atmosphere can reach 335 miles per hour.',
      'The storm has been shrinking for more than a century. Historic observations from the late 1800s gauged the long axis at as much as 25,500 miles. Voyager 1 and Voyager 2 measured 14,500 miles in 1979. Hubble measured about 13,020 miles in 1995, 11,130 miles in 2009, and about 10,250 miles across in 2014, the smallest size then recorded. Beginning in 2012, the spot was shrinking by about 580 miles a year, and its shape was changing from an oval toward a circle.',
      'Juno later showed that the storm is deep as well as wide. NASA reports that the Great Red Spot extends more than 200 miles (350 kilometers) below the cloud tops, and gravity measurements constrained its depth to about 300 miles (500 kilometers).',
    ],
    sources: [
      { href: 'https://science.nasa.gov/jupiter/jupiter-facts/', label: 'NASA Jupiter facts' },
      { href: 'https://science.nasa.gov/missions/hubble/nasas-hubble-shows-jupiters-great-red-spot-is-smaller-than-ever-measured/', label: 'Hubble Great Red Spot measurements' },
    ],
  },
  saturn: {
    headline: 'Saturn’s polar hexagon',
    paragraphs: [
      'Saturn’s north pole holds a six-sided jet stream. Voyager first noticed the hexagon in the early 1980s, and Cassini later observed it more closely. NASA’s Saturn facts page describes a wavy jet about 20,000 miles (30,000 kilometers) across, with winds near 200 miles per hour (322 kilometers per hour) and a rotating storm at the center.',
      'For decades the north-pole hexagon had no matching pattern at the south pole. Hubble observations dating from 2023 later revealed a giant, evolving ten-sided wave around Saturn’s south pole, reported in 2026.',
    ],
    sources: [
      { href: 'https://science.nasa.gov/saturn/facts/', label: 'NASA Saturn facts' },
      { href: 'https://science.nasa.gov/photojournal/in-full-view-saturns-streaming-hexagon/', label: 'Cassini hexagon image' },
    ],
  },
  neptune: {
    headline: 'Neptune’s Great Dark Spot',
    paragraphs: [
      'When Voyager 2 flew past Neptune in 1989, it found a large oval storm in the southern hemisphere called the Great Dark Spot. NASA’s Neptune facts page notes that the storm was large enough to contain the entire Earth. Bright companion clouds, including the fast-moving feature nicknamed Scooter, traveled with it.',
      'The Great Dark Spot has since disappeared. Later Hubble observations found new dark storms on other parts of the planet, including a northern dark spot after Voyager’s southern storm was gone. Neptune remains the windiest planet, with methane-ice clouds driven at more than 1,200 miles per hour (2,000 kilometers per hour).',
    ],
    sources: [
      { href: 'https://science.nasa.gov/neptune/facts/', label: 'NASA Neptune facts' },
      { href: 'https://science.nasa.gov/photojournal/hubble-finds-new-dark-spot-on-neptune/', label: 'Hubble’s later dark spot' },
    ],
  },
}
