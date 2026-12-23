export type MagneticFieldKind = 'global' | 'induced' | 'none'

export type MagneticField = {
  kind: MagneticFieldKind
  /** Dipole tilt from the spin axis, in degrees. */
  tiltDeg: number
  /** Dipole offset along the spin axis, in body radii. */
  offset: number
  parent?: 'jupiter' | 'saturn'
  note: string
}

const none = (note: string): MagneticField => ({ kind: 'none', tiltDeg: 0, offset: 0, note })

const fields: Record<string, MagneticField> = {
  mercury: {
    kind: 'global', tiltDeg: 0, offset: 0.2,
    note: 'Mercury has a weak global field. The dipole sits north of the planet’s center.',
  },
  venus: none('Venus has no known global magnetic field. The pale line marks the spin poles.'),
  earth: {
    kind: 'global', tiltDeg: 11, offset: 0,
    note: 'Earth’s magnetic poles sit about 11° from the spin poles.',
  },
  moon: none('The Moon has no global magnetic field today. The pale line marks the spin poles.'),
  mars: none('Mars has leftover crustal magnetism and no global dipole. The pale line marks the spin poles.'),
  jupiter: {
    kind: 'global', tiltDeg: 9.6, offset: 0,
    note: 'Jupiter’s magnetic axis is tilted about 10° from its spin axis.',
  },
  saturn: {
    kind: 'global', tiltDeg: 0, offset: 0,
    note: 'Saturn’s magnetic axis is nearly aligned with its spin axis.',
  },
  uranus: {
    kind: 'global', tiltDeg: 59, offset: 0.3,
    note: 'Uranus has a strongly tilted and offset magnetic field.',
  },
  neptune: {
    kind: 'global', tiltDeg: 47, offset: 0.55,
    note: 'Neptune has a strongly tilted and offset magnetic field.',
  },
  pluto: none('No global magnetic field is known for Pluto. The pale line marks the spin poles.'),
  ganymede: {
    kind: 'global', tiltDeg: 176, offset: 0,
    note: 'Ganymede is the only moon known to have its own magnetic field.',
  },
  io: {
    kind: 'induced', tiltDeg: 9.6, offset: 0, parent: 'jupiter',
    note: 'Io has an induced magnetic signature from Jupiter’s field.',
  },
  europa: {
    kind: 'induced', tiltDeg: 9.6, offset: 0, parent: 'jupiter',
    note: 'Europa has an induced magnetic signature from Jupiter’s field and its salty ocean.',
  },
  callisto: {
    kind: 'induced', tiltDeg: 9.6, offset: 0, parent: 'jupiter',
    note: 'Callisto has an induced magnetic signature from Jupiter’s field.',
  },
  titan: {
    kind: 'induced', tiltDeg: 0, offset: 0, parent: 'saturn',
    note: 'Titan has an induced magnetic signature from Saturn’s field.',
  },
}

export function magneticField(id: string): MagneticField {
  return fields[id] ?? none('No global magnetic field is known for this moon. The pale line marks the spin poles.')
}

export function poleFieldNote(id: string) {
  const field = magneticField(id)
  if (field.kind === 'none') return field.note + ' The arrow around the north pole shows the spin direction.'
  return field.note + ' The blue loops are a simplified dipole sketch. The arrow around the north pole shows the spin direction.'
}
