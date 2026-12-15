export type MissionGroupTone = 'surface' | 'flown' | 'upcoming' | 'spacex' | 'attempt' | 'artemis' | 'observation'

// The same kind of list uses the same color on every planet, moon, and the Sun.
const toneByGroup: Record<string, MissionGroupTone> = {
  Surface: 'surface',
  'Surface and atmosphere': 'surface',
  'Atmospheric entry': 'surface',
  Apollo: 'surface',
  'Orbit and flyby': 'flown',
  'En route': 'upcoming',
  Planned: 'upcoming',
  Observatories: 'observation',
  Concepts: 'attempt',
  'Robotic missions': 'flown',
  history: 'flown',
  upcoming: 'upcoming',
  Artemis: 'artemis',
  spacex: 'spacex',
  'Fun facts': 'spacex',
  'Mission attempts': 'attempt',
  'Earth observation': 'observation',
  Weather: 'observation',
  Historic: 'flown',
  'Gravity assists': 'flown',
}

export function missionGroupTone(group: string): MissionGroupTone {
  return toneByGroup[group] ?? 'flown'
}
