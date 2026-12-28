import { Fragment } from 'react'
import { useDataset } from '../lazyDataset'
import BodyConditions from './BodyConditions'
import { isPlutoMoonId, plutoMoonRecord } from "../scene/bodies/plutoSystem"
import type { PlutoMoonId } from "../scene/bodies/plutoSystem"
import { isNeptuneMoonId, neptuneMoonRecord } from "../scene/bodies/neptuneSystem"
import type { NeptuneMoonId } from "../scene/bodies/neptuneSystem"
import { isUranusMoonId, uranusMoonRadiusKm, uranusMoonRecord } from "../scene/bodies/uranusSystem"
import type { UranusMoonId } from "../scene/bodies/uranusSystem"
import { isSaturnMoonId, saturnMoonRecord } from '../scene/bodies/saturnSystem'
import type { SaturnMoonId } from '../scene/bodies/saturnSystem'
import { encounterPlanet, encounterCenterName, encounterPosition, encounterTrackPosition } from '../missions/giantPlanetTracks'
import type { GiantPlanetReplay } from '../missions/giantPlanetTracks'
import { marsTrackArchive, marsTrackPosition } from '../missions/mars/marsTracks'
import type { MarsReplay } from '../missions/mars/marsTracks'
import { mercuryTrackArchive, mercuryTrackPosition } from '../missions/mercury/mercuryTracks'
import type { MercuryReplay } from '../missions/mercury/mercuryTracks'
import { venusTrackPosition } from '../missions/venus/venusTracks'
import type { VenusReplay } from '../missions/venus/venusTracks'
import type { VenusPhoto } from '../missions/venus/venusPhotos'
import type { MarsPhoto } from '../missions/mars/marsPhotos'
import type { JupiterPhoto } from '../missions/jupiter/jupiterPhotos'
import type { SaturnPhoto } from '../missions/saturn/saturnPhotos'
import type { UranusPhoto } from '../missions/uranus/uranusPhotos'
import type { NeptunePhoto } from '../missions/neptune/neptunePhotos'
import type { PlutoPhoto } from '../missions/pluto/plutoPhotos'
import type { MercuryPhoto } from '../missions/mercury/mercuryPhotos'
import type { EarthObservationPhoto } from '../missions/earth/earthPhotos'
import { earthLaunchPhase, earthLaunchPosition } from '../scene/bodies/earthLaunchPath'
import useBooleanPreference from '../hooks/useBooleanPreference'
import type { Vector3 } from 'three'
import type { EarthPhoto, MoonPhoto } from '../missions/BodyMission'
import { telescopes } from '../telescopes/observation'
import type { TelescopeId } from '../telescopes/observation'
import { KM_PER_AU } from 'astronomy-engine'
import { isJupiterMoonId, jupiterMoonGravity, jupiterMoonRecord } from '../scene/bodies/jupiterSystem'
import type { JupiterMoonId } from '../scene/bodies/jupiterSystem'
import { isMarsMoonId, marsMoonGravity, marsMoons } from '../scene/bodies/marsSystem'
import type { MarsMoonId } from '../scene/bodies/marsSystem'
import { isPlanetId, planets } from '../scene/bodies/planets'
import type { PlanetId } from '../scene/bodies/planets'
import { EARTH_RADIUS_KM, geocentricScenePosition, skyCoordinates } from '../scene/skyGeometry'
import { moonRadius, sunRadius } from '../scene/bodies/solarSystem'
import type { SolarSystemState } from '../scene/bodies/solarSystem'

import { departurePoint, historyViewLabel, isPlayable, spacecraftPosition } from '../missions/lunar/LunarHistory'
import type { LunarHistory } from '../missions/lunar/LunarHistory'

import { constellationCoordinates } from '../scene/constellations'
import type { Constellation } from '../scene/constellations'
import { exoplanetCoordinates, exoplanetName, formatExoplanetDistance, planetCount } from '../scene/exoplanets'
import type { ExoplanetSystem } from '../scene/exoplanets'
import { formatSkyEventTime } from '../scene/skyEvents'
import type { SkyEvent } from '../scene/skyEvents'
import type { SmallBodyMission } from '../scene/bodies/smallBodyMissions'

type Equatorial = { ra: number; dec: number }
export type CurrentView =
  | { kind: 'body'; id: PlanetId | MarsMoonId | JupiterMoonId | SaturnMoonId | UranusMoonId | NeptuneMoonId | PlutoMoonId | 'earth' | 'sun' | 'moon'; label?: string }
  | { kind: 'telescope'; position: number[] | null; label: string; telescope: TelescopeId }
  | { kind: 'sky'; label: string; pointing: Equatorial; visit: boolean; position: number[] | null; telescope: TelescopeId; source: string; skyOnly: boolean }
  | { kind: 'earth-photo'; photo: EarthPhoto }
  | { kind: 'earth-observation-photo'; photo: EarthObservationPhoto }
  | { kind: 'moon-photo'; photo: MoonPhoto }
  | { kind: 'mercury-photo'; photo: MercuryPhoto }
  | { kind: 'venus-photo'; photo: VenusPhoto }
  | { kind: 'mars-photo'; photo: MarsPhoto }
  | { kind: 'jupiter-photo'; photo: JupiterPhoto }
  | { kind: 'saturn-photo'; photo: SaturnPhoto }
  | { kind: 'uranus-photo'; photo: UranusPhoto }
  | { kind: 'neptune-photo'; photo: NeptunePhoto }
  | { kind: 'pluto-photo'; photo: PlutoPhoto }
  | { kind: 'system' }
  | { kind: 'galaxy' }
  | { kind: 'constellation'; constellation: Constellation }
  | { kind: 'exoplanet'; system: ExoplanetSystem }
  | { kind: 'sky-event'; event: SkyEvent }
  | { kind: 'size-compare' }
  | { kind: 'roadster'; position: Vector3 | null; distance: number | null; label: string }
  | { kind: 'voyager'; id: 'voyager-1' | 'voyager-2'; position: Vector3 | null; speed: number | null; label: string }
  | { kind: 'solar-probe'; id: 'parker' | 'solar-orbiter'; position: Vector3 | null; speed: number | null; label: string }
  | { kind: 'jupiter-cruise'; id: 'europa-clipper' | 'juice'; position: Vector3 | null; speed: number | null; label: string }
  | { kind: 'small-body'; mission: SmallBodyMission; position: Vector3 | null; speed: number | null; label: string }
  | { kind: 'roadster-launch'; progress: number }
  | { kind: 'mars-flight'; replay: MarsReplay }
  | { kind: 'mercury-flight'; replay: MercuryReplay }
  | { kind: 'venus-flight'; replay: VenusReplay }
  | { kind: 'giant-planet-flight'; replay: GiantPlanetReplay }
  | { kind: 'lunar-history'; history: LunarHistory }

type Metric = { label: string; value: string; detail?: string; switchable?: boolean }
type Readout = { title: string; metrics: Metric[] }

function degrees(value: number) {
  return value.toFixed(2) + '\u00b0'
}

function cardinalDegrees(value: number, positive: string, negative: string) {
  return degrees(Math.abs(value)) + ' ' + (value < 0 ? negative : positive)
}

function geographic(lat: number, lon: number) {
  const east = ((lon + 180) % 360 + 360) % 360 - 180
  return cardinalDegrees(lat, 'N', 'S') + ' / ' + cardinalDegrees(east, 'E', 'W')
}

function equatorial(point: Equatorial) {
  return 'RA ' + degrees(point.ra) + ' / Dec ' + (point.dec >= 0 ? '+' : '') + degrees(point.dec)
}

const kilometersPerMile = 1.609344
const lightSpeedKmPerSecond = 299_792.458
const wholeNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const decimalNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const astronomicalUnits = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 4 })

function distanceUnits(km: number, precise = false) {
  const formatter = precise ? decimalNumber : wholeNumber
  return formatter.format(km) + ' km / ' + formatter.format(km / kilometersPerMile) + ' mi'
}

function lightTravelTime(km: number) {
  const seconds = km / lightSpeedKmPerSecond
  if (seconds < 60) return decimalNumber.format(seconds) + ' s'
  const rounded = Math.round(seconds)
  if (rounded < 3600) return Math.floor(rounded / 60) + ' min ' + (rounded % 60) + ' s'
  return Math.floor(rounded / 3600) + ' h ' + Math.floor(rounded % 3600 / 60) + ' min'
}

function range(label: string, km: number): Metric {
  return {
    label,
    value: distanceUnits(km),
    detail: astronomicalUnits.format(km / KM_PER_AU) + ' AU \u00b7 ' + lightTravelTime(km) + ' one-way light time',
  }
}

function diameter(radiusKm: number) {
  return { label: 'Equatorial diameter', value: distanceUnits(2 * radiusKm) }
}

const earthGravity = 9.80 // NASA/JPL planetary physical parameters, m/s\u00b2
const moonGravity = 1.62 // https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html
const sunGravity = 274.0 // https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html

function gravity(acceleration: number, label = 'Surface gravity', fractionDigits = 2, detailDigits = fractionDigits): Metric {
  const format = (digits: number) => new Intl.NumberFormat('en-US', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits >= 5 ? digits : 0,
  })
  return {
    label,
    value: format(fractionDigits).format(acceleration) + ' m/s²',
    detail: format(detailDigits).format(acceleration / earthGravity) + '× Earth gravity',
  }
}

function makeReadout(view: CurrentView, system: SolarSystemState, fromSun: boolean, missionFromEarth: boolean): Readout {
  const origin = fromSun ? 'Sun' : 'Earth'
  const rangeFrom = (position: Vector3, prefix = 'Range', suffix = ''): Metric => {
    const distance = fromSun ? position.distanceTo(system.sun) : position.length()
    return { ...range(prefix + ' from ' + origin + suffix, distance * EARTH_RADIUS_KM), switchable: true }
  }

  switch (view.kind) {
    case 'constellation': {
      const { ra, dec } = constellationCoordinates(view.constellation)
      return { title: view.constellation.name, metrics: [
        { label: 'Right ascension', value: ra },
        { label: 'Declination', value: dec, detail: 'J2000' },
      ] }
    }
    case 'exoplanet': {
      const { ra, dec } = exoplanetCoordinates(view.system)
      return { title: exoplanetName(view.system), metrics: [
        { label: 'Sky position', value: 'RA ' + ra + ' / Dec ' + dec },
        view.system.ly !== undefined
          ? { label: 'Distance from Earth', value: formatExoplanetDistance(view.system.ly), detail: planetCount(view.system) }
          : { label: 'System', value: planetCount(view.system) },
      ] }
    }
    case 'sky-event':
      return { title: view.event.name, metrics: [
        { label: 'Date', value: formatSkyEventTime(view.event.time), detail: view.event.summary },
        ...view.event.facts.slice(0, 2).map(fact => ({ label: fact.label, value: fact.value })),
      ] }
    case 'giant-planet-flight': {
      const { flight, elapsed } = view.replay
      const offset = encounterTrackPosition(flight.id, elapsed)
      const center = missionFromEarth ? 'Earth' : encounterCenterName(flight.id)
      const distance = missionFromEarth ? offset.clone().add(encounterPosition(flight.id, system)).length() : offset.length()
      return { title: flight.name, metrics: [
        { label: 'View', value: view.replay.follow ? 'Follow probe' : 'Path' },
        { ...range('Range from ' + center + (missionFromEarth ? '' : ' center'), distance * EARTH_RADIUS_KM), switchable: true },
      ] }
    }
    case 'mars-flight': {
      const { flight, elapsed } = view.replay
      const offset = marsTrackPosition(flight.id, elapsed)
      const center = missionFromEarth ? 'Earth' : 'Mars'
      const distance = missionFromEarth ? offset.add(system.planets.mars.position).length() : offset.length()
      return { title: flight.name, metrics: [
        { label: 'View', value: view.replay.follow ? 'Follow probe' : 'Path' },
        { ...range('Range from ' + center + (missionFromEarth ? '' : ' center'), distance * EARTH_RADIUS_KM), switchable: true },
      ] }
    }
    case 'mercury-flight': {
      const { flight, elapsed } = view.replay
      const offset = mercuryTrackPosition(flight.id, elapsed)
      const center = missionFromEarth ? 'Earth' : 'Mercury'
      const distance = missionFromEarth ? offset.add(system.planets.mercury.position).length() : offset.length()
      return { title: flight.name, metrics: [
        { label: 'View', value: view.replay.follow ? 'Follow probe' : 'Path' },
        { ...range('Range from ' + center + (missionFromEarth ? '' : ' center'), distance * EARTH_RADIUS_KM), switchable: true },
      ] }
    }
    case 'venus-flight': {
      const { flight, elapsed } = view.replay
      const offset = venusTrackPosition(flight.id, elapsed)
      const center = missionFromEarth ? 'Earth' : 'Venus'
      const distance = missionFromEarth ? offset.add(system.planets.venus.position).length() : offset.length()
      return { title: flight.name, metrics: [
        { label: 'View', value: view.replay.follow ? 'Follow probe' : 'Path' },
        { ...range('Range from ' + center + (missionFromEarth ? '' : ' center'), distance * EARTH_RADIUS_KM), switchable: true },
      ] }
    }
    case 'lunar-history': {
      const { history } = view
      const phase = { label: 'View', value: historyViewLabel(history) }
      const position = isPlayable(history) ? spacecraftPosition(history, system)
        : history.kind === 'departure' ? departurePoint(history.departure, system) : null
      if (!position) return { title: history.mission.name, metrics: [phase] }

      const craft = history.mission.id.startsWith('artemis') ? 'Orion'
        : history.mission.id.startsWith('apollo') ? 'Lunar module'
        : 'Spacecraft'
      const origin = missionFromEarth ? 'Earth' : 'Moon'
      const distance = missionFromEarth ? position.length() : position.distanceTo(system.moon)
      return { title: history.mission.name, metrics: [
        phase,
        { ...range(craft + ' range from ' + origin, distance * EARTH_RADIUS_KM), switchable: true },
      ] }
    }
    case 'roadster-launch':
      return { title: 'Falcon Heavy', metrics: [
        { label: 'Flight phase', value: earthLaunchPhase(view.progress) },
        { label: 'Illustrated altitude', value: distanceUnits(Math.max(0, earthLaunchPosition(view.progress).length() - 1) * EARTH_RADIUS_KM) },
      ] }
    case 'solar-probe':
    case 'jupiter-cruise':
    case 'small-body':
    case 'voyager': {
      const kilometersPerHour = (view.speed ?? 0) * 3600
      return { title: view.label, metrics: [
        { label: 'Trajectory', value: view.position ? 'JPL Horizons sample' : 'Outside sample coverage' },
        ...(view.position ? [rangeFrom(view.position)] : []),
        ...(view.speed !== null ? [{
          label: 'Speed from the Sun',
          value: decimalNumber.format(view.speed) + ' km/s',
          detail: wholeNumber.format(kilometersPerHour) + ' km/h · ' + wholeNumber.format(kilometersPerHour / kilometersPerMile) + ' mph',
        }] : []),
      ] }
    }
    case 'roadster':
      return { title: view.label, metrics: [
        { label: 'Trajectory', value: view.position ? 'JPL Horizons prediction' : 'Outside sample coverage' },
        ...(view.position ? [rangeFrom(view.position)] : []),
        ...(view.distance !== null ? [{ label: 'Distance traveled', value: distanceUnits(view.distance) }] : []),
      ] }
    case 'system':
      return { title: 'Solar system', metrics: [{ label: 'Planets', value: '8' }] }
    case 'galaxy':
      return { title: 'Galaxy View', metrics: [{ label: 'Scale', value: 'Solar System to the Milky Way' }] }
    case 'size-compare':
      return {
        title: 'Planet sizes',
        metrics: [
          { label: 'Scale', value: 'True diameters' },
          { label: 'Bodies', value: 'Sun, planets, and main moons' },
          { label: 'Controls', value: 'Pan freely · scroll to zoom in' },
        ],
      }
    case 'sky':
      return { title: view.label, metrics: [
        { label: view.visit ? 'Visit pointing (J2000)' : 'Image center (J2000)', value: equatorial(view.pointing) },
        view.skyOnly || !view.position
          ? { label: 'Replay', value: 'Sky-only · spacecraft position unavailable' }
          : rangeFrom(geocentricScenePosition(view.position), telescopes[view.telescope].name + ' range'),
      ] }
    case 'moon-photo':
      return { title: 'Moon from LRO', metrics: [
        { label: 'Photo center', value: geographic(view.photo.target[0], view.photo.target[1]) },
        { label: 'Orbiter altitude', value: distanceUnits(view.photo.altitude, true) },
        { label: 'Display mode', value: 'Surface footprint' },
      ] }
    case 'earth-observation-photo':
      return { title: view.photo.mission + ' at Earth', metrics: [
        { label: 'Photo center', value: geographic(view.photo.target[0], view.photo.target[1]) },
        { label: 'Orbital altitude', value: distanceUnits(view.photo.altitude, true) },
        { label: 'Display mode', value: 'Image frame' },
      ] }
    case 'mercury-photo':
      return { title: 'Mercury from MESSENGER', metrics: [
        { label: 'Photo center', value: geographic(view.photo.target[0], view.photo.target[1]) },
        { label: 'Orbiter altitude', value: distanceUnits(view.photo.altitude, true) },
        { label: 'Display mode', value: 'Image frame' },
      ] }
    case 'venus-photo':
      return { title: view.photo.mission + ' at Venus', metrics: [
        { label: 'Photo center', value: geographic(view.photo.target[0], view.photo.target[1]) },
        { label: 'Altitude', value: distanceUnits(view.photo.altitude, true) },
      ] }
    case 'mars-photo':
      return { title: view.photo.mission + ' at Mars', metrics: [
        { label: 'Photo center', value: geographic(view.photo.target[0], view.photo.target[1]) },
        { label: 'Altitude', value: distanceUnits(view.photo.altitude, true) },
      ] }
    case 'jupiter-photo':
    case 'saturn-photo':
    case 'uranus-photo':
    case 'neptune-photo':
    case 'pluto-photo':
      return { title: view.photo.mission + ' viewpoint', metrics: [
        { label: 'Approximate frame center', value: geographic(view.photo.target[0], view.photo.target[1]) },
        range('Observer range from center', view.photo.observer[2]),
      ] }
    case 'earth-photo': {
      const position = geocentricScenePosition(view.photo.position)
      const point = skyCoordinates(position.clone().applyQuaternion(system.earthRotation.clone().invert()))
      if (view.photo.iss) {
        const { altitude, center, nadir } = view.photo.iss
        return { title: view.photo.title, metrics: [
          { label: 'Point below ISS', value: geographic(nadir[0], nadir[1]) },
          { label: 'ISS altitude', value: distanceUnits(altitude, true) },
          ...(center ? [{ label: 'Approximate photo center', value: geographic(center[0], center[1]) }] : []),
        ] }
      }
      return { title: 'Earth from DSCOVR', metrics: [
        { label: 'Point below spacecraft', value: geographic(point.dec, point.ra) },
        rangeFrom(position, 'DSCOVR range'),
      ] }
    }
    case 'telescope':
      return { title: view.label, metrics: view.position ? [
        rangeFrom(geocentricScenePosition(view.position), 'Range', ' (predicted)'),
        { label: 'From Earth (J2000)', value: equatorial(skyCoordinates(geocentricScenePosition(view.position))) },
      ] : [{ label: 'Position', value: 'Outside trajectory coverage' }] }
    case 'body': {
      const { id, label } = view
      if (id === 'earth') {
        const point = skyCoordinates(system.sun.clone().applyQuaternion(system.earthRotation.clone().invert()))
        return { title: 'Earth (Terra)', metrics: [
          { label: 'Sun directly overhead', value: geographic(point.dec, point.ra) },
          diameter(EARTH_RADIUS_KM),
          gravity(earthGravity),
          range('Range to Sun', system.sun.length() * EARTH_RADIUS_KM),
        ] }
      }
      if (isMarsMoonId(id)) {
        const moon = marsMoons[id]
        const position = system.marsMoons[id]
        return { title: moon.name, metrics: [
          rangeFrom(position, 'Estimated range'),
          { label: 'Estimated direction from Earth (J2000)', value: equatorial(skyCoordinates(position)) },
          { label: 'Mean diameter', value: distanceUnits(2 * moon.radiusKm, true) },
          gravity(marsMoonGravity(moon), 'Surface gravity', 5, 6),
        ] }
      }
      if (isNeptuneMoonId(id)) {
        const moon = neptuneMoonRecord(id)
        const position = system.neptuneMoons[id]
        const surfaceGravity = jupiterMoonGravity(moon)
        return { title: moon.name, metrics: [
          rangeFrom(position),
          { label: 'From Earth (J2000)', value: equatorial(skyCoordinates(position)) },
          diameter(moon.radiusKm!),
          ...(surfaceGravity === null ? [] : [gravity(surfaceGravity, 'Surface gravity', 3)]),
        ] }
      }
      if (isPlutoMoonId(id)) {
        const moon = plutoMoonRecord(id)
        const position = system.plutoMoons[id]
        const surfaceGravity = jupiterMoonGravity(moon)
        return { title: moon.name, metrics: [
          rangeFrom(position),
          { label: 'From Earth (J2000)', value: equatorial(skyCoordinates(position)) },
          diameter(moon.radiusKm!),
          ...(surfaceGravity === null ? [] : [gravity(surfaceGravity, 'Surface gravity', 3)]),
        ] }
      }
      if (isUranusMoonId(id)) {
        const moon = uranusMoonRecord(id)
        const position = system.uranusMoons[id]
        const surfaceGravity = jupiterMoonGravity(moon)
        return { title: moon.name, metrics: [
          rangeFrom(position),
          { label: 'From Earth (J2000)', value: equatorial(skyCoordinates(position)) },
          diameter(uranusMoonRadiusKm(id)),
          ...(surfaceGravity === null ? [] : [gravity(surfaceGravity, 'Surface gravity', 3)]),
        ] }
      }
      if (isSaturnMoonId(id)) {
        const moon = saturnMoonRecord(id)
        const position = system.saturnMoons[id]
        return { title: moon.name, metrics: [
          rangeFrom(position),
          { label: 'From Earth (J2000)', value: equatorial(skyCoordinates(position)) },
          diameter(moon.radiusKm!),
          gravity(jupiterMoonGravity(moon)!, 'Surface gravity', 3),
        ] }
      }
      if (isJupiterMoonId(id)) {
        const moon = jupiterMoonRecord(id)
        const position = system.jupiterMoons[id]
        return { title: moon.name, metrics: [
          rangeFrom(position),
          { label: 'From Earth (J2000)', value: equatorial(skyCoordinates(position)) },
          diameter(moon.radiusKm!),
          gravity(jupiterMoonGravity(moon)!, 'Surface gravity', 3),
        ] }
      }
      const planet = isPlanetId(id) ? planets[id] : null
      const position = id === 'moon' || id === 'sun' ? system[id] : system.planets[id].position
      const name = planet?.name ?? (id === 'moon' ? 'Moon (Luna)' : 'Sun (Sol)')
      const size = id === 'moon'
        ? { label: 'Mean diameter', value: distanceUnits(moonRadius * EARTH_RADIUS_KM * 2) }
        : diameter(planet?.km ?? sunRadius * EARTH_RADIUS_KM)
      const giant = planet?.kind === 'Gas giant' || planet?.kind === 'Ice giant'
      const gravityMetric = gravity(planet?.gravity ?? (id === 'moon' ? moonGravity : sunGravity),
        giant ? 'Gravity at 1 bar' : 'Surface gravity')
      return { title: label ?? name, metrics: [
        id === 'sun' ? range('Range from Earth', position.length() * EARTH_RADIUS_KM) : rangeFrom(position),
        { label: 'From Earth (J2000)', value: equatorial(skyCoordinates(position)) },
        size,
        gravityMetric,
      ] }
    }
  }
}

export default function ViewReadout({ view, system }: { view: CurrentView; system: SolarSystemState }) {
  const [fromSun, setFromSun] = useBooleanPreference('range-from-sun')
  const [lunarFromEarth, setLunarFromEarth] = useBooleanPreference('lunar-range-from-earth')
  const [marsFromEarth, setMarsFromEarth] = useBooleanPreference('mars-range-from-earth')
  const [mercuryFromEarth, setMercuryFromEarth] = useBooleanPreference('mercury-range-from-earth')
  const [venusFromEarth, setVenusFromEarth] = useBooleanPreference('venus-range-from-earth')
  const [jupiterFromEarth, setJupiterFromEarth] = useBooleanPreference('jupiter-range-from-earth')
  const [saturnFromEarth, setSaturnFromEarth] = useBooleanPreference('saturn-range-from-earth')
  useDataset(marsTrackArchive, view.kind === 'mars-flight')
  useDataset(mercuryTrackArchive, view.kind === 'mercury-flight')
  const lunar = view.kind === 'lunar-history'
  const mars = view.kind === 'mars-flight'
  const mercury = view.kind === 'mercury-flight'
  const venus = view.kind === 'venus-flight'
  const giantPlanet = view.kind === 'giant-planet-flight'
  const [plutoFromEarth, setPlutoFromEarth] = useBooleanPreference('pluto-range-from-earth')
  const [neptuneFromEarth, setNeptuneFromEarth] = useBooleanPreference('neptune-range-from-earth')
  const [uranusFromEarth, setUranusFromEarth] = useBooleanPreference('uranus-range-from-earth')
  const home = giantPlanet ? encounterPlanet(view.replay.flight.id) : null
  const mission = lunar || mars || mercury || venus || giantPlanet
  const surfacePhoto = view.kind === 'earth-photo' || view.kind === 'moon-photo' || view.kind === 'mercury-photo' || view.kind === 'venus-photo' || view.kind === 'mars-photo' || view.kind === 'jupiter-photo' || view.kind === 'saturn-photo' || view.kind === 'uranus-photo' || view.kind === 'neptune-photo' || view.kind === 'pluto-photo'
  const compactReplay = mission || surfacePhoto || view.kind === 'sky' || view.kind === 'roadster-launch'
  const missionFromEarth = venus ? venusFromEarth : mercury ? mercuryFromEarth : mars ? marsFromEarth : home === "pluto" ? plutoFromEarth : home === "neptune" ? neptuneFromEarth : home === "uranus" ? uranusFromEarth : home === "saturn" ? saturnFromEarth : giantPlanet ? jupiterFromEarth : lunarFromEarth
  const { title, metrics } = makeReadout(view, system, fromSun, missionFromEarth)
  const nextOrigin = mission ? (missionFromEarth ? (venus ? 'Venus' : mercury ? 'Mercury' : mars ? 'Mars' : view.kind === 'giant-planet-flight' ? encounterCenterName(view.replay.flight.id) : 'Moon') : 'Earth') : (fromSun ? 'Earth' : 'Sun')
  const switchLabel = 'Switch to range from ' + nextOrigin
  const toggleOrigin = () => {
    if (venus) setVenusFromEarth(value => !value)
    else if (mercury) setMercuryFromEarth(value => !value)
    else if (mars) setMarsFromEarth(value => !value)
    else if (home === "pluto") setPlutoFromEarth(value => !value)
    else if (home === "neptune") setNeptuneFromEarth(value => !value)
    else if (home === "uranus") setUranusFromEarth(value => !value)
    else if (home === "saturn") setSaturnFromEarth(value => !value)
    else if (giantPlanet) setJupiterFromEarth(value => !value)
    else if (lunar) setLunarFromEarth(value => !value)
    else setFromSun(value => !value)
  }
  return (
    <div id="view-readout" className={'view-readout' + (compactReplay ? ' view-readout--replay' : '') + (surfacePhoto ? ' view-readout--surface-photo' : '')} data-tour="readout" role="group" aria-label="Current view information">
      {!compactReplay && <strong>{title}</strong>}
      <dl>{metrics.map(({ label, value, detail, switchable }, index) => (
        <Fragment key={switchable ? 'range' : label}>
          <div className={compactReplay && switchable ? 'replay-range' : undefined}>
            {compactReplay && index === 0 && <strong title={title}>{title}</strong>}
            <dt className={mission && !switchable ? 'replay-phase-label' : undefined}>{switchable ? (
              <button type="button" className="range-origin" title={switchLabel}
                aria-label={label + '. ' + switchLabel} onClick={toggleOrigin}>
                {label}<span aria-hidden="true">{" \u2194"}</span>
              </button>
            ) : label}</dt>
            <dd title={mission && switchable ? [value, detail].filter(Boolean).join(' / ') : undefined}>
              {value}{detail && <small>{detail}</small>}
            </dd>
          </div>
          {view.kind === 'body' && /gravity/i.test(label) && (
            <BodyConditions key={view.id} body={view.id}
              name={view.id === 'mars' ? 'Mars' : view.id === 'moon' ? 'Moon (Luna)' : title} />
          )}
        </Fragment>
      ))}</dl>
    </div>
  )
}

