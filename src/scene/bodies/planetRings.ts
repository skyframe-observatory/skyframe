export type RingPlanet = 'jupiter' | 'uranus' | 'neptune'

export function isRingPlanet(id: string): id is RingPlanet {
  return id === 'jupiter' || id === 'uranus' || id === 'neptune'
}

type RingBand = readonly [innerKm: number, outerKm: number, color: string, opacity: number]

// NASA PDS ring radii. Narrow bands are widened and brightness is exaggerated at scene scale.
export const ringBands: Record<RingPlanet, readonly RingBand[]> = {
  jupiter: [
    [100000, 122400, '#c7987d', 0.10],
    [122400, 129100, '#dfbd9b', 0.70],
    [129100, 181350, '#b98a75', 0.19],
    [181350, 221900, '#b08676', 0.10],
    [221900, 270000, '#98766c', 0.045],
  ],
  uranus: [
    [37850, 41350, '#72909b', 0.13],
    [41763, 41913, '#9ba9b2', 0.36], [42159, 42309, '#9ba9b2', 0.44],
    [42496, 42646, '#9ba9b2', 0.36], [44628, 44808, '#b4bfc5', 0.53],
    [45571, 45751, '#a5b2b8', 0.49], [47101, 47251, '#9aaeb6', 0.40],
    [47552, 47702, '#a8b6bd', 0.42], [48210, 48390, '#aabbbf', 0.52],
    [49949, 50099, '#758c95', 0.30], [50969, 51329, '#c7d6db', 0.67],
    [65400, 69200, '#a18a85', 0.12], [89200, 106200, '#7099bc', 0.09],
  ],
  neptune: [
    [41000, 43000, '#8fa6c4', 0.19],
    [53020, 53380, '#b9cce7', 0.53],
    [53380, 57000, '#8f9fbe', 0.14],
    [57000, 57400, '#b3b5cb', 0.34],
    [61773, 62133, '#9aaac9', 0.16],
    [62713, 63153, '#d1d8ec', 0.63],
  ],
}

export function ringOuterRadiusKm(planet: RingPlanet) {
  return Math.max(...ringBands[planet].map(band => band[1]))
}

export const ringSources: Record<RingPlanet, string> = {
  jupiter: 'https://pds-rings.seti.org/jupiter/jupiter_rings_table.html',
  uranus: 'https://pds-rings.seti.org/uranus/uranus_rings_table.html',
  neptune: 'https://pds-rings.seti.org/neptune/neptune_tables.html',
}
