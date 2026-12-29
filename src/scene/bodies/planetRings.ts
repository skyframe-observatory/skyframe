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
    // Faint dusty rings from the PDS table, including the zeta extensions and the outer nu and mu rings.
    [26838, 34888, '#6d7c84', 0.035],
    [35159, 38119, '#73848c', 0.05],
    [37850, 41350, '#72909b', 0.13],
    [26840, 50040, '#6a7a82', 0.03],
    [41351, 44704, '#7d9098', 0.04],
    [41763, 41913, '#9ba9b2', 0.36], [42159, 42309, '#9ba9b2', 0.44],
    [42496, 42646, '#9ba9b2', 0.36],
    [44628, 44808, '#b4bfc5', 0.53],
    [44723, 45035, '#8a9aa2', 0.05],
    [45571, 45751, '#a5b2b8', 0.49],
    [47101, 47251, '#9aaeb6', 0.40],
    [47126, 47276, '#84969e', 0.12],
    [47552, 47702, '#a8b6bd', 0.42],
    [48210, 48390, '#aabbbf', 0.52],
    [48214, 48364, '#8b9ca4', 0.14],
    [49949, 50099, '#758c95', 0.30],
    [49861, 50011, '#7e9098', 0.16],
    [50969, 51329, '#c7d6db', 0.67],
    [65400, 69200, '#a18a85', 0.12],
    [89200, 106200, '#7099bc', 0.09],
  ],
  neptune: [
    [41000, 43000, '#8fa6c4', 0.19],
    [53020, 53380, '#b9cce7', 0.53],
    [53380, 57000, '#8f9fbe', 0.14],
    [57000, 57400, '#b3b5cb', 0.34],
    [61773, 62133, '#9aaac9', 0.16],
    [62713, 63153, '#d1d8ec', 0.22],
  ],
}

export function ringOuterRadiusKm(planet: RingPlanet) {
  return Math.max(...ringBands[planet].map(band => band[1]))
}

export const ringSources: Record<RingPlanet, string> = {
  jupiter: 'https://pds-rings.seti.org/jupiter/jupiter_rings_table.html',
  uranus: 'https://pds-rings.seti.org/uranus/uranus_rings_table.html',
  neptune: 'https://pds-rings.seti.org/neptune/neptune_rings_table.html',
}

export const saturnRingSource = 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html'
export const neptuneArcSource = 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/nepringfact.html'
export const uranusMoonFactSource = 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uraniansatfact.html'

/** Adams-ring arcs. Centers keep the NASA PDS longitude spacing. Lengths follow Voyager’s 6° to 8° main features. */
export const neptuneArcs = [
  { name: 'Fraternité', center: 0, span: 8, opacity: 0.95 },
  { name: 'Égalité 1', center: 7.7, span: 3, opacity: 0.8 },
  { name: 'Égalité 2', center: 10.7, span: 1.2, opacity: 0.72 },
  { name: 'Liberté', center: 19.7, span: 4, opacity: 0.38 },
  { name: 'Courage', center: 27, span: 1.2, opacity: 0.28 },
] as const

export const neptuneArcRadiusKm = 62933
export const neptuneArcInnerKm = 62713
export const neptuneArcOuterKm = 63153
/** Neptune GM from the JPL satellite physical-parameter table, km³/s². */
export const neptuneGmKm3s2 = 6835099.97
export const neptuneArcPeriodDays = 2 * Math.PI * Math.sqrt(neptuneArcRadiusKm ** 3 / neptuneGmKm3s2) / 86_400
export const neptuneArcEpochMs = Date.UTC(2000, 0, 1, 12)

export function neptuneArcLongitude(date: Date) {
  const days = (date.getTime() - neptuneArcEpochMs) / 86_400_000
  return ((days / neptuneArcPeriodDays) * 360 % 360 + 360) % 360
}
