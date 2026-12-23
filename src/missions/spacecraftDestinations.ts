import { craftForMission, craftModel } from './craftModels'
import { historicalMissionGroups } from './historicalMissionGroups'
import { innerMissionKey, innerPlanetMissions } from './innerPlanetMissions'
import type { InnerPlanetId } from './innerPlanetMissions'
import { jupiterMissions } from './jupiter/jupiterMissions'
import { apolloMissions, artemisMissions } from './lunar/lunarMissions'
import type { LunarMission } from './lunar/lunarMissions'
import { roboticLunarMissions } from './lunar/roboticLunarMissions'
import { marsMissions } from './mars/marsMissions'
import { saturnMissions } from './saturn/saturnMissions'
import { solarProbeCraft } from '../scene/bodies/solarProbeTrajectory'
import type { SolarProbeId } from '../scene/bodies/solarProbeTrajectory'
import { jupiterCruiseCraft } from '../scene/bodies/jupiterCruiseTrajectory'
import type { JupiterCruiseId } from '../scene/bodies/jupiterCruiseTrajectory'
import { voyagerCraft } from '../scene/bodies/voyagerTrajectory'
import type { VoyagerId } from '../scene/bodies/voyagerTrajectory'
import type { SmallBodyMissionId } from '../scene/bodies/smallBodyMissions'
import type { BodyId } from './BodyMission'

export const destinationGroups = [
  { id: 'moon', title: 'Moon' },
  { id: 'mars', title: 'Mars' },
  { id: 'venus-mercury', title: 'Venus and Mercury' },
  { id: 'jupiter-saturn', title: 'Jupiter and Saturn' },
  { id: 'uranus-neptune', title: 'Uranus and Neptune' },
  { id: 'pluto', title: 'Pluto' },
  { id: 'sun', title: 'The Sun' },
  { id: 'interstellar', title: 'Interstellar' },
] as const

export type DestinationGroupId = typeof destinationGroups[number]['id']

export type DestinationTarget =
  | { type: 'page'; key: string }
  | { type: 'voyager'; id: VoyagerId }
  | { type: 'solar-probe'; id: SolarProbeId }
  | { type: 'jupiter-cruise'; id: JupiterCruiseId }
  | { type: 'small-body'; id: SmallBodyMissionId }

export type DestinationEntry = {
  key: string
  name: string
  group: DestinationGroupId
  subtitle: string
  color: string
  target: DestinationTarget
}

export type SpacecraftSection =
  | { kind: 'lunar'; id: string }
  | { kind: 'mars'; name: string }
  | { kind: 'jupiter'; id: string }
  | { kind: 'saturn'; id: string }
  | { kind: 'inner'; body: InnerPlanetId; id: string }
  | { kind: 'pluto'; id: string }
  | { kind: 'sun'; id: string }

export type SpacecraftPageModel = {
  key: string
  name: string
  eyebrow: string
  body: BodyId
  sections: SpacecraftSection[]
  planetLinks: { body: BodyId; selection: string; label: string }[]
  smallBody?: SmallBodyMissionId
}

const marsAssistPages: Record<string, SmallBodyMissionId> = {
  Dawn: 'dawn',
  Rosetta: 'rosetta',
  Psyche: 'psyche',
  Hera: 'hera',
}

const lunarIds = new Set(['apollo-8', 'apollo-10', 'apollo-11', 'apollo-12', 'apollo-13', 'apollo-14', 'apollo-15', 'apollo-16', 'apollo-17'])

function craftColor(missionId: string | undefined, missionName: string) {
  const craft = craftForMission({ missionId, missionName })
  return craft ? craftModel(craft).color : '#c6d6ea'
}

function pageEntry(key: string, name: string, group: DestinationGroupId, subtitle: string, missionId?: string): DestinationEntry {
  return { key, name, group, subtitle, color: craftColor(missionId ?? key, name), target: { type: 'page', key } }
}

export function lunarMissionById(id: string): LunarMission | null {
  return [...apolloMissions, ...artemisMissions, ...roboticLunarMissions].find(mission => mission.id === id) ?? null
}

const moonMissions = [
  ...apolloMissions.filter(mission => lunarIds.has(mission.id)),
  ...artemisMissions,
  ...roboticLunarMissions,
]

const moonEntries = moonMissions.map(mission =>
  pageEntry('moon:' + mission.id, mission.name, 'moon', mission.period + ' · ' + mission.status, mission.id))

const marsEntries: DestinationEntry[] = marsMissions.map(mission => {
  const assist = marsAssistPages[mission.name]
  if (assist) {
    return {
      key: 'mars:' + mission.name,
      name: mission.name,
      group: 'mars',
      subtitle: mission.agency + ' · ' + mission.year + ' · Mars gravity assist',
      color: craftColor(mission.name, mission.name),
      target: { type: 'small-body', id: assist },
    }
  }
  if (mission.name === 'Europa Clipper') {
    return {
      key: 'mars:Europa Clipper',
      name: mission.name,
      group: 'mars',
      subtitle: 'Mars gravity assist · ' + mission.year,
      color: jupiterCruiseCraft['europa-clipper'].color,
      target: { type: 'jupiter-cruise', id: 'europa-clipper' },
    }
  }
  return pageEntry('mars:' + mission.name, mission.name, 'mars', mission.agency + ' · ' + mission.year, mission.name)
})

function innerCanonical(body: InnerPlanetId, id: string) {
  if (id === 'cassini') return 'saturn:cassini'
  if (id === 'galileo') return 'jupiter:galileo'
  if (id === 'juice') return 'jupiter:juice'
  if (id === 'messenger' || id === 'mariner-10') return 'mercury:' + id
  return body + ':' + id
}

const innerEntries: DestinationEntry[] = (['venus', 'mercury'] as const).flatMap(body =>
  innerPlanetMissions[body].map(mission => {
    const place = body === 'venus' ? 'Venus' : 'Mercury'
    const when = mission.year ? ' · ' + mission.year : ''
    if (mission.id === 'parker' || mission.id === 'solar-orbiter') {
      const id = mission.id
      return {
        key: body + ':' + id,
        name: mission.name,
        group: 'venus-mercury' as const,
        subtitle: place + ' flyby · ' + mission.agency + when,
        color: solarProbeCraft[id].color,
        target: { type: 'solar-probe' as const, id },
      }
    }
    if (mission.id === 'juice') {
      return {
        key: body + ':juice',
        name: jupiterCruiseCraft.juice.name,
        group: 'venus-mercury' as const,
        subtitle: place + ' flyby · ' + mission.agency + when,
        color: jupiterCruiseCraft.juice.color,
        target: { type: 'jupiter-cruise' as const, id: 'juice' },
      }
    }
    return pageEntry(innerCanonical(body, mission.id), mission.name, 'venus-mercury', place + ' · ' + mission.agency + when, mission.id)
  }))

function giantCanonical(id: string) {
  if (id === 'cassini' || id === 'pioneer-11') return 'saturn:' + id
  if (id === 'new-horizons') return 'pluto:new-horizons'
  if (id === 'ulysses') return 'sun:ulysses'
  if (id === 'huygens' || id === 'dragonfly') return 'saturn:' + id
  return 'jupiter:' + id
}

const jupiterEntries: DestinationEntry[] = jupiterMissions.flatMap(mission => {
  if (mission.id === 'voyager-1' || mission.id === 'voyager-2') {
    const id = mission.id
    return [{
      key: 'jupiter:' + id,
      name: mission.name,
      group: 'jupiter-saturn' as const,
      subtitle: 'Jupiter and Saturn flybys',
      color: voyagerCraft[id].color,
      target: { type: 'voyager' as const, id },
    }]
  }
  if (mission.id === 'europa-clipper' || mission.id === 'juice') {
    const id = mission.id
    return [{
      key: 'jupiter:' + id,
      name: jupiterCruiseCraft[id].name,
      group: 'jupiter-saturn' as const,
      subtitle: 'Jupiter · ' + mission.agency + ' · ' + mission.year,
      color: jupiterCruiseCraft[id].color,
      target: { type: 'jupiter-cruise' as const, id },
    }]
  }
  return [pageEntry(giantCanonical(mission.id), mission.name, 'jupiter-saturn', 'Jupiter · ' + mission.agency + ' · ' + mission.year, mission.id)]
})

const saturnEntries: DestinationEntry[] = saturnMissions
  .filter(mission => mission.group !== 'Observatories' && mission.group !== 'Concepts')
  .filter(mission => mission.id !== 'voyager-1' && mission.id !== 'voyager-2' && mission.id !== 'cassini' && mission.id !== 'pioneer-11')
  .map(mission => pageEntry('saturn:' + mission.id, mission.name, 'jupiter-saturn', 'Saturn · ' + mission.agency + ' · ' + mission.period, mission.id))

const iceGiantEntries: DestinationEntry[] = [{
  key: 'uranus:voyager-2',
  name: 'Voyager 2',
  group: 'uranus-neptune',
  subtitle: 'Uranus and Neptune flybys',
  color: voyagerCraft['voyager-2'].color,
  target: { type: 'voyager', id: 'voyager-2' },
}]

const plutoEntries: DestinationEntry[] = [
  pageEntry('pluto:new-horizons', 'New Horizons', 'pluto', 'Pluto flyby · 2015', 'new-horizons'),
]

const sunSkip = new Set(['parker', 'solar-orbiter', 'skylab-atm', 'codex'])

const sunEntries: DestinationEntry[] = [
  {
    key: 'sun:parker',
    name: solarProbeCraft.parker.name,
    group: 'sun',
    subtitle: 'Solar probe',
    color: solarProbeCraft.parker.color,
    target: { type: 'solar-probe', id: 'parker' },
  },
  {
    key: 'sun:solar-orbiter',
    name: solarProbeCraft['solar-orbiter'].name,
    group: 'sun',
    subtitle: 'Solar observatory',
    color: solarProbeCraft['solar-orbiter'].color,
    target: { type: 'solar-probe', id: 'solar-orbiter' },
  },
  ...(historicalMissionGroups.sun?.entries ?? [])
    .filter(entry => !sunSkip.has(entry.id))
    .map(entry => pageEntry(
      entry.id === 'ulysses' ? 'sun:ulysses' : 'sun:' + entry.id,
      entry.name,
      'sun',
      entry.agency + ' · ' + entry.milestone,
      entry.id,
    )),
]

const interstellarEntries: DestinationEntry[] = [
  {
    key: 'interstellar:voyager-1',
    name: voyagerCraft['voyager-1'].name,
    group: 'interstellar',
    subtitle: 'Interstellar probe',
    color: voyagerCraft['voyager-1'].color,
    target: { type: 'voyager', id: 'voyager-1' },
  },
  {
    key: 'interstellar:voyager-2',
    name: voyagerCraft['voyager-2'].name,
    group: 'interstellar',
    subtitle: 'Interstellar probe',
    color: voyagerCraft['voyager-2'].color,
    target: { type: 'voyager', id: 'voyager-2' },
  },
  pageEntry('jupiter:pioneer-10', 'Pioneer 10', 'interstellar', 'Left the planets after Jupiter', 'pioneer-10'),
]

function uniqueByPage(entries: DestinationEntry[]) {
  const seen = new Set<string>()
  return entries.filter(entry => {
    const id = entry.target.type === 'page' ? entry.target.key
      : entry.target.type === 'voyager' ? 'voyager:' + entry.target.id
      : entry.target.type === 'solar-probe' ? 'probe:' + entry.target.id
      : entry.target.type === 'jupiter-cruise' ? 'cruise:' + entry.target.id
      : 'small:' + entry.target.id
    if (seen.has(entry.group + ':' + id)) return false
    seen.add(entry.group + ':' + id)
    return true
  })
}

export const destinationEntries: DestinationEntry[] = uniqueByPage([
  ...moonEntries,
  ...marsEntries,
  ...innerEntries,
  ...jupiterEntries,
  ...saturnEntries,
  ...iceGiantEntries,
  ...plutoEntries,
  ...sunEntries,
  ...interstellarEntries,
])

export function destinationEntriesFor(group: DestinationGroupId) {
  return destinationEntries.filter(entry => entry.group === group)
}

export function destinationPageColor(key: string) {
  return destinationEntries.find(entry => entry.target.type === 'page' && entry.target.key === key)?.color
}

function marsLink(name: string) {
  return { body: 'mars' as const, selection: name, label: 'Open the Mars page' }
}

export function spacecraftPage(key: string): SpacecraftPageModel | null {
  if (key.startsWith('moon:')) {
    const mission = lunarMissionById(key.slice(5))
    if (!mission) return null
    return {
      key, name: mission.name, eyebrow: 'Moon', body: 'moon',
      sections: [{ kind: 'lunar', id: mission.id }],
      planetLinks: [{ body: 'moon', selection: mission.id, label: 'Open the Moon page' }],
    }
  }

  if (key.startsWith('mars:')) {
    const name = key.slice(5)
    const mission = marsMissions.find(item => item.name === name)
    if (!mission) return null
    return {
      key, name: mission.name, eyebrow: 'Mars', body: 'mars',
      sections: [{ kind: 'mars', name }],
      planetLinks: [marsLink(name)],
      smallBody: marsAssistPages[name],
    }
  }

  if (key === 'jupiter:europa-clipper') {
    return {
      key, name: 'Europa Clipper', eyebrow: 'Jupiter', body: 'jupiter',
      sections: [{ kind: 'jupiter', id: 'europa-clipper' }, { kind: 'mars', name: 'Europa Clipper' }],
      planetLinks: [
        { body: 'jupiter', selection: 'europa-clipper', label: 'Open the Jupiter page' },
        marsLink('Europa Clipper'),
      ],
    }
  }

  if (key === 'jupiter:galileo') {
    return {
      key, name: 'Galileo', eyebrow: 'Jupiter', body: 'jupiter',
      sections: [{ kind: 'jupiter', id: 'galileo' }, { kind: 'inner', body: 'venus', id: 'galileo' }],
      planetLinks: [
        { body: 'jupiter', selection: 'galileo', label: 'Open the Jupiter page' },
        { body: 'venus', selection: innerMissionKey('venus', 'galileo'), label: 'Open the Venus page' },
      ],
      smallBody: 'galileo',
    }
  }

  if (key === 'jupiter:juice') {
    return {
      key, name: 'JUICE', eyebrow: 'Jupiter', body: 'jupiter',
      sections: [{ kind: 'jupiter', id: 'juice' }, { kind: 'inner', body: 'venus', id: 'juice' }],
      planetLinks: [
        { body: 'jupiter', selection: 'juice', label: 'Open the Jupiter page' },
        { body: 'venus', selection: innerMissionKey('venus', 'juice'), label: 'Open the Venus page' },
      ],
    }
  }

  if (key.startsWith('jupiter:')) {
    const id = key.slice(8)
    const mission = jupiterMissions.find(item => item.id === id)
    if (!mission) return null
    return {
      key, name: mission.name, eyebrow: id === 'pioneer-10' ? 'Jupiter and beyond' : 'Jupiter', body: 'jupiter',
      sections: [{ kind: 'jupiter', id }],
      planetLinks: [{ body: 'jupiter', selection: id, label: 'Open the Jupiter page' }],
    }
  }

  if (key === 'saturn:cassini') {
    return {
      key, name: 'Cassini', eyebrow: 'Saturn', body: 'saturn',
      sections: [
        { kind: 'saturn', id: 'cassini' },
        { kind: 'jupiter', id: 'cassini' },
        { kind: 'inner', body: 'venus', id: 'cassini' },
      ],
      planetLinks: [
        { body: 'saturn', selection: 'cassini', label: 'Open the Saturn page' },
        { body: 'jupiter', selection: 'cassini', label: 'Open the Jupiter page' },
        { body: 'venus', selection: innerMissionKey('venus', 'cassini'), label: 'Open the Venus page' },
      ],
    }
  }

  if (key === 'saturn:pioneer-11') {
    return {
      key, name: 'Pioneer 11', eyebrow: 'Saturn', body: 'saturn',
      sections: [{ kind: 'saturn', id: 'pioneer-11' }, { kind: 'jupiter', id: 'pioneer-11' }],
      planetLinks: [
        { body: 'saturn', selection: 'pioneer-11', label: 'Open the Saturn page' },
        { body: 'jupiter', selection: 'pioneer-11', label: 'Open the Jupiter page' },
      ],
    }
  }

  if (key.startsWith('saturn:')) {
    const id = key.slice(7)
    const mission = saturnMissions.find(item => item.id === id)
    if (!mission) return null
    return {
      key, name: mission.name, eyebrow: 'Saturn', body: 'saturn',
      sections: [{ kind: 'saturn', id }],
      planetLinks: [{ body: 'saturn', selection: id, label: 'Open the Saturn page' }],
    }
  }

  if (key === 'mercury:messenger' || key === 'mercury:mariner-10') {
    const id = key.slice(8)
    const mission = innerPlanetMissions.mercury.find(item => item.id === id)
    if (!mission) return null
    return {
      key, name: mission.name, eyebrow: 'Mercury', body: 'mercury',
      sections: [{ kind: 'inner', body: 'mercury', id }, { kind: 'inner', body: 'venus', id }],
      planetLinks: [
        { body: 'mercury', selection: innerMissionKey('mercury', id), label: 'Open the Mercury page' },
        { body: 'venus', selection: innerMissionKey('venus', id), label: 'Open the Venus page' },
      ],
    }
  }

  if (key.startsWith('mercury:') || key.startsWith('venus:')) {
    const body = key.startsWith('mercury:') ? 'mercury' : 'venus'
    const id = key.slice(body.length + 1)
    const mission = innerPlanetMissions[body].find(item => item.id === id)
    if (!mission) return null
    return {
      key, name: mission.name, eyebrow: body === 'mercury' ? 'Mercury' : 'Venus', body,
      sections: [{ kind: 'inner', body, id }],
      planetLinks: [{ body, selection: innerMissionKey(body, id), label: body === 'mercury' ? 'Open the Mercury page' : 'Open the Venus page' }],
    }
  }

  if (key === 'pluto:new-horizons') {
    return {
      key, name: 'New Horizons', eyebrow: 'Pluto', body: 'pluto',
      sections: [{ kind: 'pluto', id: 'new-horizons' }, { kind: 'pluto', id: 'arrokoth' }, { kind: 'jupiter', id: 'new-horizons' }],
      planetLinks: [
        { body: 'pluto', selection: 'new-horizons', label: 'Open the Pluto page' },
        { body: 'jupiter', selection: 'new-horizons', label: 'Open the Jupiter page' },
      ],
      smallBody: 'new-horizons',
    }
  }

  if (key === 'sun:ulysses') {
    return {
      key, name: 'Ulysses', eyebrow: 'The Sun', body: 'sun',
      sections: [{ kind: 'sun', id: 'ulysses' }, { kind: 'jupiter', id: 'ulysses' }],
      planetLinks: [
        { body: 'sun', selection: 'sun-history-ulysses', label: 'Open the Sun page' },
        { body: 'jupiter', selection: 'ulysses', label: 'Open the Jupiter page' },
      ],
    }
  }

  if (key.startsWith('sun:')) {
    const id = key.slice(4)
    const entry = historicalMissionGroups.sun?.entries.find(item => item.id === id)
    if (!entry) return null
    return {
      key, name: entry.name, eyebrow: 'The Sun', body: 'sun',
      sections: [{ kind: 'sun', id }],
      planetLinks: [{ body: 'sun', selection: 'sun-history-' + id, label: 'Open the Sun page' }],
    }
  }

  return null
}

export function spacecraftPageBody(key: string): BodyId | null {
  return spacecraftPage(key)?.body ?? null
}
