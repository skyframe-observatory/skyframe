/** NASA / agency craft models available for dedicated Inspect Craft views. */

export type CraftModel = {
  id: string
  name: string
  file: string
  /** Longest real-world dimension used for inspect framing, in metres. */
  meters: number
  color: string
  source: string
}

export const craftModels = {
  orion: {
    // NASA only ships printable STL for Orion — painted during fetch-orion-model.py.
    id: 'orion', name: 'Orion', file: 'lunar/probes/orion.glb', meters: 5,
    color: '#7ec8ff', source: 'https://science.nasa.gov/3d-resources/orion-capsule/',
  },
  'apollo-lm': {
    id: 'apollo-lm', name: 'Apollo lunar module', file: 'lunar/probes/apollo-lm.glb', meters: 7,
    color: '#ffb86b', source: 'https://science.nasa.gov/3d-resources/apollo-lunar-module/',
  },
  galileo: {
    id: 'galileo', name: 'Galileo', file: 'jupiter/probes/galileo.glb', meters: 10,
    color: '#9ad7ff', source: 'https://science.nasa.gov/3d-resources/galileo/',
  },
  ulysses: {
    id: 'ulysses', name: 'Ulysses', file: 'jupiter/probes/ulysses.glb', meters: 5,
    color: '#c4a5ff', source: 'https://science.nasa.gov/3d-resources/ulysses/',
  },
  juno: {
    id: 'juno', name: 'Juno', file: 'jupiter/probes/juno.glb', meters: 20,
    color: '#ff9f7a', source: 'https://science.nasa.gov/resource/juno-3d-model/',
  },
  voyager: {
    id: 'voyager', name: 'Voyager', file: 'jupiter/probes/voyager.glb', meters: 17,
    color: '#8ef3d9', source: 'https://science.nasa.gov/resource/voyager-3d-model/',
  },
  cassini: {
    id: 'cassini', name: 'Cassini', file: 'jupiter/probes/cassini.glb', meters: 18,
    color: '#f0c674', source: 'https://science.nasa.gov/resource/cassini-3d-model/',
  },
  'new-horizons': {
    id: 'new-horizons', name: 'New Horizons', file: 'jupiter/probes/new-horizons.glb', meters: 3.5,
    color: '#7ad7ff', source: 'https://science.nasa.gov/resource/new-horizons-3d-model/',
  },
  pioneer: {
    id: 'pioneer', name: 'Pioneer', file: 'saturn/probes/pioneer.glb', meters: 6,
    color: '#e8c48a', source: 'https://science.nasa.gov/3d-resources/pioneer/',
  },
  huygens: {
    id: 'huygens', name: 'Huygens', file: 'saturn/probes/huygens.glb', meters: 2.7,
    color: '#ffd27a', source: 'https://science.nasa.gov/resource/cassini-3d-model/',
  },
  perseverance: {
    id: 'perseverance', name: 'Perseverance', file: 'mars/probes/perseverance.glb', meters: 3,
    color: '#ff8f6b', source: 'https://science.nasa.gov/3d-resources/mars-2020-perseverance-rover/',
  },
  curiosity: {
    id: 'curiosity', name: 'Curiosity', file: 'mars/probes/curiosity.glb', meters: 3,
    color: '#e8a87c', source: 'https://science.nasa.gov/resource/curiosity-rover-3d-model/',
  },
  maven: {
    id: 'maven', name: 'MAVEN', file: 'mars/probes/maven.glb', meters: 11.4,
    color: '#9bb8ff', source: 'https://science.nasa.gov/3d-resources/mars-atmosphere-and-volatile-evolution-maven-b/',
  },
  mro: {
    id: 'mro', name: 'Mars Reconnaissance Orbiter', file: 'mars/probes/mro.glb', meters: 15,
    color: '#7fd0ff', source: 'https://science.nasa.gov/3d-resources/',
  },
  odyssey: {
    id: 'odyssey', name: 'Mars Odyssey', file: 'mars/probes/odyssey.glb', meters: 6.5,
    color: '#b8e0a8', source: 'https://science.nasa.gov/3d-resources/',
  },
  dawn: {
    id: 'dawn', name: 'Dawn', file: 'mars/probes/dawn.glb', meters: 20,
    color: '#d4b5ff', source: 'https://science.nasa.gov/3d-resources/dawn/',
  },
  rosetta: {
    id: 'rosetta', name: 'Rosetta', file: 'mars/probes/rosetta.glb', meters: 32,
    color: '#ffb3c7', source: 'https://science.nasa.gov/3d-resources/rosetta/',
  },
  ingenuity: {
    id: 'ingenuity', name: 'Ingenuity', file: 'mars/probes/ingenuity.glb', meters: 1.2,
    color: '#6ec6ff', source: 'https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/',
  },
  insight: {
    id: 'insight', name: 'InSight', file: 'mars/probes/insight.glb', meters: 6,
    color: '#c9a27a', source: 'https://science.nasa.gov/3d-resources/',
  },
  messenger: {
    id: 'messenger', name: 'MESSENGER', file: 'mercury/probes/messenger.glb', meters: 6,
    color: '#c4b4a0', source: 'https://science.nasa.gov/3d-resources/',
  },
  magellan: {
    id: 'magellan', name: 'Magellan', file: 'venus/probes/magellan.glb', meters: 6.4,
    color: '#efcb87', source: 'https://science.nasa.gov/3d-resources/magellan/',
  },
  'parker-solar-probe': {
    id: 'parker-solar-probe', name: 'Parker Solar Probe', file: 'sun/probes/parker-solar-probe.glb', meters: 6.6,
    color: '#ff9f5a', source: 'https://science.nasa.gov/resource/parker-solar-probe-3d-model/',
  },
  'europa-clipper': {
    id: 'europa-clipper', name: 'Europa Clipper', file: 'jupiter/probes/europa-clipper.glb', meters: 30.5,
    color: '#f0b36a', source: 'https://science.nasa.gov/resource/europa-clipper-3d-model/',
  },
  juice: {
    id: 'juice', name: 'JUICE', file: 'jupiter/probes/juice.glb', meters: 27,
    color: '#8fd4a8', source: 'https://juicesoc.esac.esa.int/help/82_spacecraft_model.html',
  },
} as const satisfies Record<string, CraftModel>

export type CraftId = keyof typeof craftModels
export const isCraftId = (id: string): id is CraftId => Object.hasOwn(craftModels, id)
export const craftModel = (id: CraftId) => craftModels[id]

/** Map mission / flight identifiers to an inspectable craft when one exists. */
export function craftForMission(input: {
  missionId?: string
  missionName?: string
  flightId?: string
}): CraftId | null {
  const id = (input.missionId ?? '').toLowerCase()
  const name = (input.missionName ?? '').toLowerCase()
  const flight = (input.flightId ?? '').toLowerCase()
  const key = id || name || flight

  if (key.startsWith('artemis') || key.includes('orion')) return 'orion'
  if (key.startsWith('apollo')) return 'apollo-lm'
  if (key.includes('galileo') && !key.includes('probe')) return 'galileo'
  if (key.includes('ulysses')) return 'ulysses'
  if (key === 'juno' || key.startsWith('juno')) return 'juno'
  if (key.includes('voyager')) return 'voyager'
  if (key.includes('cassini')) return 'cassini'
  if (key.includes('new-horizons') || key.includes('new horizons')) return 'new-horizons'
  if (key.includes('pioneer')) return 'pioneer'
  if (key.includes('huygens')) return 'huygens'
  if (key.includes('perseverance') || flight.includes('perseverance')) return 'perseverance'
  if (key.includes('curiosity') || flight.includes('curiosity')) return 'curiosity'
  if (key.includes('maven') || flight === 'maven') return 'maven'
  if (key.includes('reconnaissance') || flight === 'mro' || key === 'mro') return 'mro'
  if (key.includes('odyssey') || flight === 'odyssey') return 'odyssey'
  if (key.includes('dawn') || flight === 'dawn') return 'dawn'
  if (key.includes('rosetta') || flight === 'rosetta') return 'rosetta'
  if (key.includes('ingenuity')) return 'ingenuity'
  if (key.includes('insight')) return 'insight'
  if (key.includes('messenger')) return 'messenger'
  if (key.includes('magellan')) return 'magellan'
  if (key.includes('parker')) return 'parker-solar-probe'
  if (key.includes('europa-clipper') || key.includes('europa clipper')) return 'europa-clipper'
  if (key === 'juice' || key.includes('juice')) return 'juice'
  return null
}
