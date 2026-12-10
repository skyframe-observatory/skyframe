import { Body } from 'astronomy-engine'
import { EARTH_RADIUS_KM } from '../skyGeometry'

// Equatorial gravity: https://ssd.jpl.nasa.gov/planets/phys_par.html
export const planets = {
  mercury: { name: 'Mercury', body: Body.Mercury, gravity: 3.70, km: 2439.7, polarKm: 2439.7, period: 87.97, map: 'mercury', color: '#b8a99d', kind: 'Rocky planet', fact: 'Mercury is the closest planet to the Sun and completes a year in about 88 Earth days.' },
  venus: { name: 'Venus', body: Body.Venus, gravity: 8.87, km: 6051.8, polarKm: 6051.8, period: 224.7, map: 'venus_atmosphere', color: '#efcb87', kind: 'Rocky planet', fact: 'A dense carbon dioxide atmosphere traps heat, making Venus the hottest planet.' },
  mars: { name: 'Mars', body: Body.Mars, gravity: 3.71, km: 3396.19, polarKm: 3376.2, period: 686.98, map: 'mars', color: '#efa18a', kind: 'Rocky planet', fact: 'Iron-rich dust gives much of the Martian surface its reddish color.' },
  jupiter: { name: 'Jupiter', body: Body.Jupiter, gravity: 24.79, km: 71492, polarKm: 66854, period: 4332.59, map: 'jupiter', color: '#efb48f', kind: 'Gas giant', fact: 'Jupiter is the largest planet. Its Great Red Spot is a long-lived storm.' },
  saturn: { name: 'Saturn', body: Body.Saturn, gravity: 10.44, km: 60268, polarKm: 54364, period: 10759.22, map: 'saturn', color: '#e2d096', kind: 'Gas giant', fact: 'Saturn’s bright rings are made mostly of water ice, with some rock and dust.' },
  uranus: { name: 'Uranus', body: Body.Uranus, gravity: 8.87, km: 25559, polarKm: 24973, period: 30688.5, map: 'uranus', color: '#9de3db', kind: 'Ice giant', fact: 'Uranus has an extreme axial tilt, so it rotates nearly on its side.' },
  neptune: { name: 'Neptune', body: Body.Neptune, gravity: 11.15, km: 24764, polarKm: 24341, period: 60182, map: 'neptune', color: '#899fff', kind: 'Ice giant', fact: 'Neptune is the outermost major planet and takes about 165 Earth years to orbit the Sun.' },
  pluto: { name: 'Pluto', body: Body.Pluto, gravity: 0.62, km: 1188.3, polarKm: 1188.3, period: 90560, map: 'pluto', color: '#e2bca8', kind: 'Dwarf planet', fact: 'Pluto’s bright heart includes Sputnik Planitia, a vast basin filled largely with nitrogen ice.' },
} as const

export type PlanetId = keyof typeof planets
export const planetIds = Object.keys(planets) as PlanetId[]
export const planetOrder = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'] as const

export function isPlanetId(id: string): id is PlanetId {
  return Object.hasOwn(planets, id)
}

export function planetRadius(id: PlanetId) {
  return planets[id].km / EARTH_RADIUS_KM
}

export function planetExtent(id: PlanetId) {
  return planetRadius(id) * (id === 'saturn' ? 2.33 : 1)
}

export function planetFactsSource(id: PlanetId) {
  return 'https://science.nasa.gov/' + (id === 'pluto' ? 'dwarf-planets/pluto' : id) + '/facts/'
}
