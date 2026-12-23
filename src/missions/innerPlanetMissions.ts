import type { MercuryFlight, MercuryTrackId } from './mercury/mercuryTracks'
import { mercuryPhotoById } from './mercury/mercuryPhotos'
import type { MercuryPhoto } from './mercury/mercuryPhotos'
import type { VenusFlight, VenusTrackId } from './venus/venusTracks'
import { venusPhotoById } from './venus/venusPhotos'
import type { VenusPhoto } from './venus/venusPhotos'

export const innerPlanetIds = ['mercury', 'venus'] as const
export type InnerPlanetId = typeof innerPlanetIds[number]

const groups = ['Surface and atmosphere', 'Orbit and flyby', 'Mission attempts'] as const
export const innerMissionGroups = groups
type Group = typeof groups[number]

export type InnerPlanetSite = {
  coordinates: readonly [longitude: number, latitude: number]
  label: string
  source: string
}

export type MercuryEncounter = Omit<MercuryFlight, 'name'> & { source?: string }
export type VenusEncounter = Omit<VenusFlight, 'name'> & { source?: string }

export type InnerPlanetMission = {
  id: string
  name: string
  year: number | null
  agency: string
  group: Group
  description: string
  source: string
  photos?: string[]
  site?: InnerPlanetSite
  /** @deprecated Prefer encounters for multi-phase Mercury flights. */
  flight?: MercuryFlight
  encounters?: MercuryEncounter[] | VenusEncounter[]
  model?: { label: string; url: string }
  surfacePhotos?: MercuryPhoto[] | VenusPhoto[]
  milestones?: string[]
}

type Mission = InnerPlanetMission

const venusHistory = 'https://science.nasa.gov/venus/exploration/'
const venusChronology = 'https://nssdc.gsfc.nasa.gov/planetary/chronology_venus.html'
const bepiArrival = 'https://www.esa.int/articles/about-us/directorates/science/bepicolombo/latest-updates-bepicolombo-s-arrival-at-mercury'
const nasa = 'https://science.nasa.gov/mission/'
const bepiFlybys = 'https://www.esa.int/Science_Exploration/Space_Science/BepiColombo/BepiColombo_s_Mercury_flybys'
const pioneerProbes = 'https://nssdc.gsfc.nasa.gov/planetary/pvprobes.html'
const vegaBalloonPds = 'https://pds.nasa.gov/ds-view/pds/viewDataset.jsp?dsid=VEGA1%2FVEGA2-V-2%2F3-VENUS-V1.0'

const flyby = (id: MercuryTrackId, label: string, source?: string): MercuryEncounter =>
  ({ id, label, kind: 'flyby', source })
const orbit = (id: MercuryTrackId, label: string, source?: string): MercuryEncounter =>
  ({ id, label, kind: 'orbit', source })
const venusOrbit = (id: VenusTrackId, label: string, source?: string): VenusEncounter =>
  ({ id, label, kind: 'orbit', source })
const venusCruise = (id: VenusTrackId, label: string, source?: string): VenusEncounter =>
  ({ id, label, kind: 'cruise', source })
const venusDescent = (id: VenusTrackId, label: string, source?: string): VenusEncounter =>
  ({ id, label, kind: 'descent', source })

function venusMission(
  id: string, name: string, year: number, group: Group, agency: string, description: string,
  source = venusHistory, photos?: string[], site?: InnerPlanetSite,
  extra: Partial<Mission> = {},
): Mission {
  return { id, name, year, group, agency, description, source, photos, site, ...extra }
}

const mercury: Mission[] = [
  {
    id: 'bepicolombo', name: 'BepiColombo', year: 2026, group: 'Orbit and flyby', agency: 'ESA / JAXA',
    description: 'Made six Mercury flybys before the combined spacecraft entered Mercury orbit on November 21, 2026. Its two science orbiters separated in December.',
    source: bepiArrival, photos: ['mercury-bepi-fifth', 'mercury-mpo-first', 'mercury-bepi-north'],
    model: { label: 'ESA Scifleet BepiColombo models', url: 'https://scifleet.esa.int/' },
    encounters: [
      flyby('bepi-flyby-1', 'Mercury flyby 1 · 1 Oct 2021', bepiFlybys),
      flyby('bepi-flyby-2', 'Mercury flyby 2 · 23 Jun 2022', bepiFlybys),
      flyby('bepi-flyby-3', 'Mercury flyby 3 · 19 Jun 2023', bepiFlybys),
      flyby('bepi-flyby-4', 'Mercury flyby 4 · 4 Sep 2024', bepiFlybys),
      flyby('bepi-flyby-5', 'Mercury flyby 5 · 1 Dec 2024', bepiFlybys),
      flyby('bepi-flyby-6', 'Mercury flyby 6 · 8 Jan 2025', bepiFlybys),
      orbit('bepi-orbit-insertion', 'Orbit insertion · 21 Nov 2026', bepiArrival),
    ],
  },
  { id: 'mpo', name: 'Mercury Planetary Orbiter (MPO)', year: 2026, group: 'Orbit and flyby', agency: 'ESA', description: 'BepiColombo’s ESA orbiter will study Mercury’s surface, composition, and interior from polar orbit.', source: bepiArrival, photos: ['mercury-mpo-first'] },
  { id: 'mio', name: 'Mio (Mercury Magnetospheric Orbiter)', year: 2026, group: 'Orbit and flyby', agency: 'JAXA', description: 'BepiColombo’s Japanese orbiter will study Mercury’s magnetic environment and its interaction with the solar wind.', source: bepiArrival },
  {
    id: 'messenger', name: 'MESSENGER', year: 2011, group: 'Orbit and flyby', agency: 'NASA',
    description: 'Flew past Mercury three times before becoming its first orbiter. It hit Mercury on April 30, 2015, after running out of propellant. Its final image was taken from orbit.',
    source: nasa + 'messenger/', photos: ['mercury-messenger-encounter', 'mercury-messenger-final', 'mercury-messenger-impact', 'mercury-caloris', 'mercury-spider'],
    site: {
      coordinates: [210.1205, 54.4398], label: 'Estimated impact site',
      source: 'https://science.nasa.gov/photojournal/best-determination-of-messengers-impact-location/',
    },
    model: { label: 'NASA MESSENGER 3D model', url: 'https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/MErcury%20Surface%2C%20Space%20ENvironment%2C%20GEochemistry%2C%20and%20Ranging%20(MESSENGER)' },
    surfacePhotos: [mercuryPhotoById['mercury-messenger-final']],
    encounters: [
      flyby('messenger-flyby-1', 'Mercury flyby 1 · 14 Jan 2008', nasa + 'messenger/'),
      flyby('messenger-flyby-2', 'Mercury flyby 2 · 6 Oct 2008', nasa + 'messenger/'),
      flyby('messenger-flyby-3', 'Mercury flyby 3 · 29 Sep 2009', nasa + 'messenger/'),
      orbit('messenger-orbit', 'Orbit insertion day · 18 Mar 2011', nasa + 'messenger/'),
      orbit('messenger-final-orbit', 'Final Jokai overflight · 30 Apr 2015', 'https://science.nasa.gov/photojournal/messengers-final-image/'),
    ],
  },
  {
    id: 'mariner-10', name: 'Mariner 10', year: 1974, group: 'Orbit and flyby', agency: 'NASA',
    description: 'The first spacecraft to visit Mercury. It used a Venus gravity assist and photographed Mercury during three flybys in 1974 and 1975.',
    source: nasa + 'mariner-10/', photos: ['mercury-mariner-first', 'mercury-mariner-10'],
    encounters: [
      flyby('mariner-10-flyby-1', 'First Mercury flyby · 29 Mar 1974', nasa + 'mariner-10/'),
    ],
  },
]

const venus: Mission[] = [
  venusMission('juice', 'JUICE', 2025, 'Orbit and flyby', 'ESA', 'Flew past Venus on August 31, 2025, for a gravity assist on its way to Jupiter.', 'https://www.esa.int/Enabling_Support/Operations/Juice_team_resolves_anomaly_on_approach_to_Venus'),
  venusMission('solar-orbiter', 'Solar Orbiter', 2020, 'Orbit and flyby', 'ESA / NASA', 'First flew past Venus in December 2020. Repeated encounters change the inclination of its orbit around the Sun.', 'https://www.esa.int/Science_Exploration/Space_Science/Solar_Orbiter', ['venus-solar-orbiter']),
  venusMission('bepicolombo', 'BepiColombo', 2020, 'Orbit and flyby', 'ESA / JAXA', 'Used two Venus gravity assists in 2020 and 2021 on the way to Mercury.', nasa + 'bepicolombo/', ['venus-bepicolombo-2020']),
  venusMission('parker', 'Parker Solar Probe', 2018, 'Orbit and flyby', 'NASA', 'Used seven Venus gravity assists from 2018 through 2024 to lower its closest approach to the Sun.', nasa + 'parker-solar-probe/', ['venus-parker-wispr']),
  venusMission('akatsuki', 'Akatsuki', 2015, 'Orbit and flyby', 'JAXA', 'Recovered from a missed 2010 insertion and entered orbit in 2015 to study Venusian weather. JAXA ended operations in September 2025.', 'https://cosmos.isas.jaxa.jp/our-last-presence-at-venus-has-gone-silent/', ['venus-akatsuki-thermal']),
  venusMission('ikaros', 'IKAROS', 2010, 'Orbit and flyby', 'JAXA', 'The experimental solar sail launched with Akatsuki and demonstrated sail propulsion during its journey past Venus.'),
  venusMission('messenger', 'MESSENGER', 2006, 'Orbit and flyby', 'NASA', 'Flew past Venus in October 2006 and June 2007 en route to Mercury.', nasa + 'messenger/', ['venus-messenger-departure']),
  venusMission('venus-express', 'Venus Express', 2006, 'Orbit and flyby', 'ESA',
    'Observed the atmosphere, clouds, and interaction with the solar wind from Venus orbit.',
    'https://www.esa.int/Science_Exploration/Space_Science/Venus_Express', ['venus-express-ultraviolet'], undefined, {
      encounters: [venusOrbit('venus-express-orbit', 'Mapping orbit · 23 Jul 2007', 'https://www.esa.int/ESA_Multimedia/Images/2007/11/Venus_southern_hemisphere_in_the_ultraviolet')],
    }),
  venusMission('cassini', 'Cassini', 1998, 'Orbit and flyby', 'NASA / ESA / ASI', 'Used Venus gravity assists in 1998 and 1999 as part of its route to Saturn.'),
  venusMission('magellan', 'Magellan', 1990, 'Orbit and flyby', 'NASA',
    'Mapped the surface through the clouds using radar. Framed Magellan radar perspectives of Maat Mons and Sapas Mons use the published viewpoint geometry.',
    nasa + 'magellan/', ['venus-venera-radar', 'venus-pioneer-devana', 'venus-maat', 'venus-domes', 'pia00107'], undefined, {
      surfacePhotos: [venusPhotoById['venus-maat'], venusPhotoById['pia00107']],
      milestones: ['Magellan is not available as a Horizons spacecraft ephemeris; radar viewpoints use Photojournal geometry instead of an orbital track.'],
    }),
  venusMission('galileo', 'Galileo', 1990, 'Orbit and flyby', 'NASA', 'Flew past Venus in February 1990, observing its clouds while using the planet’s gravity to reach Jupiter.', venusHistory, ['venus-galileo-clouds']),
  venusMission('vega-2', 'Vega 2', 1985, 'Surface and atmosphere', 'USSR',
    'Released a lander and a cloud-level balloon at Venus on June 15, 1985. The flyby bus continued to Halley’s Comet. The balloon drifted westward for about two days while returning meteorology and VLBI tracking.',
    'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1984-128A', undefined, {
      coordinates: [177.67, -7.14], label: 'Estimated lander site',
      source: 'https://www.lpi.usra.edu/meetings/lpsc2001/pdf/1599.pdf',
    }, {
      encounters: [venusCruise('vega-2-balloon', 'Balloon drift · 15–16 Jun 1985', vegaBalloonPds)],
      milestones: [
        'Lander touchdown ~03:00 UT 15 Jun 1985 at Magellan-frame ~7.14°S, 177.67°E (Abdrakhimov; ~150 km probable error).',
        'Balloon VLBI Level-3 track from PDS VEGA1/VEGA2-V-2/3-VENUS-V1.0 (Lorenz/Crisp/Huber).',
        'Flyby bus continued to Halley; no Venus-centered Horizons bus track is archived here.',
      ],
    }),
  venusMission('vega-1', 'Vega 1', 1985, 'Surface and atmosphere', 'USSR',
    'Released a lander and a cloud-level balloon at Venus on June 11, 1985. The flyby bus continued to Halley’s Comet. The balloon’s VLBI track is archived in the NASA PDS Vega restoration.',
    'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1984-125A', undefined, {
      coordinates: [175.85, 8.10], label: 'Estimated lander site',
      source: 'https://www.lpi.usra.edu/meetings/lpsc2001/pdf/1599.pdf',
    }, {
      encounters: [venusCruise('vega-1-balloon', 'Balloon drift · 11–12 Jun 1985', vegaBalloonPds)],
      milestones: [
        'Lander site Magellan-frame ~8.10°N, 175.85°E (Abdrakhimov; ~150 km probable error).',
        'Balloon VLBI Level-3 track from PDS VEGA1/VEGA2-V-2/3-VENUS-V1.0.',
        'Flyby bus continued to Halley; no Venus-centered Horizons bus track is archived here.',
      ],
    }),
  venusMission('venera-16', 'Venera 16', 1983, 'Orbit and flyby', 'USSR', 'Paired with Venera 15 to produce radar maps of the northern hemisphere.', venusHistory, ['venus-venera-radar']),
  venusMission('venera-15', 'Venera 15', 1983, 'Orbit and flyby', 'USSR', 'Used synthetic-aperture radar to map northern Venus through its clouds.', venusHistory, ['venus-venera-radar']),
  venusMission('venera-14', 'Venera 14', 1982, 'Surface and atmosphere', 'USSR', 'Returned surface panoramas and analyzed Venusian soil after landing in March 1982.', 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v14_yg06848.html', ['venus-venera-14'], {
    coordinates: [310.19, -13.05], label: 'Estimated landing site',
    source: 'https://www.lpi.usra.edu/meetings/lpsc2001/pdf/1601.pdf',
  }, { surfacePhotos: [venusPhotoById['venus-venera-14']] }),
  venusMission('venera-13', 'Venera 13', 1982, 'Surface and atmosphere', 'USSR', 'Returned color panoramas from the surface and sampled the local soil.', 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v13_vg261_262.html', ['venus-venera-13'], {
    coordinates: [303.69, -7.55], label: 'Estimated landing site',
    source: 'https://www.lpi.usra.edu/meetings/lpsc2001/pdf/1601.pdf',
  }, { surfacePhotos: [venusPhotoById['venus-venera-13']] }),
  venusMission('venera-12', 'Venera 12', 1978, 'Surface and atmosphere', 'USSR', 'Collected atmospheric measurements during descent and returned data after landing.'),
  venusMission('venera-11', 'Venera 11', 1978, 'Surface and atmosphere', 'USSR', 'Carried a descent module that measured Venus’s atmosphere and transmitted after landing.'),
  venusMission('pioneer-multiprobe', 'Pioneer Venus Multiprobe', 1978, 'Surface and atmosphere', 'NASA',
    'Released a Large Probe and three Small Probes (North, Day, Night) plus the bus into Venus’s atmosphere on December 9, 1978. Descent paths use NSSDC entry/impact times and impact coordinates with a vertical descent model; Horizons has no probe ephemerides.',
    nasa + 'pioneer-venus-2/', undefined, undefined, {
      encounters: [
        venusDescent('pioneer-large-probe', 'Large Probe descent · 9 Dec 1978', pioneerProbes),
        venusDescent('pioneer-north-probe', 'North Probe descent · 9 Dec 1978', pioneerProbes),
        venusDescent('pioneer-day-probe', 'Day Probe descent · 9 Dec 1978', pioneerProbes),
        venusDescent('pioneer-night-probe', 'Night Probe descent · 9 Dec 1978', pioneerProbes),
      ],
      milestones: [
        'Large Probe impact 4.4°N, 304.0°E at 19:39:53 UT (entry 18:45:32).',
        'North Probe impact 59.3°N, 4.8°E at 19:42:40 UT.',
        'Day Probe impact 31.3°S, 317.0°E at 19:47:59 UT; transmitted ~67 min from the surface.',
        'Night Probe impact 28.7°S, 56.7°E at 19:52:05 UT.',
        'Bus entered ~20:21:52 UT; signal lost near 110 km over ~37.9°S, 290.9°E (no surviving track).',
      ],
    }),
  venusMission('pioneer-large-probe', 'Pioneer Venus Large Probe', 1978, 'Surface and atmosphere', 'NASA',
    'The 1.5 m Large Probe entered first on December 9, 1978, used a parachute, and impacted near 4.4°N, 304.0°E.',
    pioneerProbes, undefined, {
      coordinates: [304.0, 4.4], label: 'Impact site', source: pioneerProbes,
    }, { encounters: [venusDescent('pioneer-large-probe', 'Descent · 9 Dec 1978', pioneerProbes)] }),
  venusMission('pioneer-north-probe', 'Pioneer Venus North Probe', 1978, 'Surface and atmosphere', 'NASA',
    'Small Probe that entered near 60°N on the day side and impacted at 59.3°N, 4.8°E.',
    pioneerProbes, undefined, {
      coordinates: [4.8, 59.3], label: 'Impact site', source: pioneerProbes,
    }, { encounters: [venusDescent('pioneer-north-probe', 'Descent · 9 Dec 1978', pioneerProbes)] }),
  venusMission('pioneer-day-probe', 'Pioneer Venus Day Probe', 1978, 'Surface and atmosphere', 'NASA',
    'Small Probe that impacted at 31.3°S, 317.0°E and uniquely returned data from the surface for about 67 minutes.',
    pioneerProbes, undefined, {
      coordinates: [317.0, -31.3], label: 'Impact site', source: pioneerProbes,
    }, { encounters: [venusDescent('pioneer-day-probe', 'Descent · 9 Dec 1978', pioneerProbes)] }),
  venusMission('pioneer-night-probe', 'Pioneer Venus Night Probe', 1978, 'Surface and atmosphere', 'NASA',
    'Small Probe that entered on the night side and impacted at 28.7°S, 56.7°E.',
    pioneerProbes, undefined, {
      coordinates: [56.7, -28.7], label: 'Impact site', source: pioneerProbes,
    }, { encounters: [venusDescent('pioneer-night-probe', 'Descent · 9 Dec 1978', pioneerProbes)] }),
  venusMission('pioneer-orbiter', 'Pioneer Venus Orbiter', 1978, 'Orbit and flyby', 'NASA', 'The first U.S. Venus orbiter studied the atmosphere and measured surface topography with radar.', venusHistory, ['venus-pioneer-devana'], undefined, {
    milestones: ['Pioneer Venus Orbiter is not currently available as a Venus-centered Horizons spacecraft track in this archive.'],
  }),
  venusMission('venera-10', 'Venera 10', 1975, 'Surface and atmosphere', 'USSR', 'Its orbiter relayed data and a panorama from a lander on the Venusian surface.', 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v10_lander_raw.html', ['venus-venera-10'], {
    coordinates: [291.51, 15.42], label: 'Estimated landing site',
    source: 'https://www.lpi.usra.edu/meetings/lpsc2001/pdf/1601.pdf',
  }, { surfacePhotos: [venusPhotoById['venus-venera-10']] }),
  venusMission('venera-9', 'Venera 9', 1975, 'Surface and atmosphere', 'USSR', 'Its orbiter relayed the first photograph returned from the surface of another planet.', 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v09_lander.html', ['venus-venera-9'], {
    coordinates: [291.64, 31.01], label: 'Estimated landing site',
    source: 'https://www.lpi.usra.edu/meetings/lpsc2001/pdf/1601.pdf',
  }, { surfacePhotos: [venusPhotoById['venus-venera-9']] }),
  venusMission('mariner-10', 'Mariner 10', 1974, 'Orbit and flyby', 'NASA', 'Photographed Venus’s clouds and used the planet’s gravity to reach Mercury.', nasa + 'mariner-10/', ['venus-mariner-10']),
  venusMission('venera-8', 'Venera 8', 1972, 'Surface and atmosphere', 'USSR', 'Returned data from the surface, including measurements of light reaching the landing site.', venusHistory, undefined, {
    coordinates: [335.25, -10.70], label: 'Estimated landing site',
    source: 'https://www.lpi.usra.edu/meetings/lpsc2001/pdf/1601.pdf',
  }),
  venusMission('venera-7', 'Venera 7', 1970, 'Surface and atmosphere', 'USSR', 'Made the first successful soft landing on another planet and transmitted from the surface.'),
  venusMission('venera-6', 'Venera 6', 1969, 'Surface and atmosphere', 'USSR', 'Measured Venus’s atmosphere under parachute before contact ended during descent.'),
  venusMission('venera-5', 'Venera 5', 1969, 'Surface and atmosphere', 'USSR', 'Used a descent capsule to measure the composition and conditions of the atmosphere.'),
  venusMission('mariner-5', 'Mariner 5', 1967, 'Orbit and flyby', 'NASA', 'Used radio measurements during its flyby to study the dense Venusian atmosphere.'),
  venusMission('venera-4', 'Venera 4', 1967, 'Surface and atmosphere', 'USSR', 'Returned the first direct measurements from inside the Venusian atmosphere.'),
  venusMission('venera-3', 'Venera 3', 1966, 'Surface and atmosphere', 'USSR', 'Reached Venus and impacted the planet after contact was lost. It returned no data from Venus.'),
  venusMission('mariner-2', 'Mariner 2', 1962, 'Orbit and flyby', 'NASA', 'Completed the first successful planetary flyby and measured Venus’s high temperatures.'),
  ...([
    ['unitec-1', 'UNITEC-1', 2010, 'A small experimental spacecraft launched with Akatsuki. Contact was lost during its cruise.'],
    ['cosmos-482', 'Cosmos 482', 1972, 'A Venus lander mission stranded in Earth orbit.'],
    ['cosmos-359', 'Cosmos 359', 1970, 'A Venus probe that failed to depart Earth orbit.'],
    ['cosmos-167', 'Cosmos 167', 1967, 'A Venus probe that failed to depart Earth orbit.'],
    ['venera-2', 'Venera 2', 1965, 'Passed Venus after contact was lost and returned no encounter data.'],
    ['cosmos-96', 'Cosmos 96', 1965, 'An attempted Venus lander that remained in Earth orbit.'],
    ['venera-1965a', 'Venera 1965A', 1965, 'An attempted Venus flyby lost in a launch failure.'],
    ['zond-1', 'Zond 1', 1964, 'An attempted Venus lander that lost contact before arrival.'],
    ['cosmos-27', 'Cosmos 27', 1964, 'An attempted Venus mission that remained in Earth orbit.'],
    ['venera-1964b', 'Venera 1964B', 1964, 'An attempted Venus flyby lost in a launch failure.'],
    ['venera-1964a', 'Venera 1964A', 1964, 'An attempted Venus flyby lost in a launch failure.'],
    ['cosmos-21', 'Cosmos 21', 1963, 'A spacecraft sometimes identified as a Venera test flight. Its exact objective is uncertain.'],
    ['sputnik-21', 'Sputnik 21', 1962, 'An attempted Venus flyby that did not depart Earth orbit.'],
    ['sputnik-20', 'Sputnik 20', 1962, 'An attempted Venus lander that did not depart Earth orbit.'],
    ['sputnik-19', 'Sputnik 19', 1962, 'An attempted Venus flyby that did not depart Earth orbit.'],
    ['mariner-1', 'Mariner 1', 1962, 'The launch was terminated before this Venus flyby spacecraft could reach orbit.'],
    ['venera-1', 'Venera 1', 1961, 'Lost contact on the way to Venus and returned no encounter data.'],
    ['sputnik-7', 'Sputnik 7', 1961, 'An attempted Venus impact mission that did not leave Earth orbit.'],
  ] as const).map(([id, name, year, description]) =>
    venusMission(id, name, year, 'Mission attempts', id === 'mariner-1' ? 'NASA' : id === 'unitec-1' ? 'Japan' : 'USSR', description, venusChronology)),
]

export const innerPlanetMissions: Record<InnerPlanetId, Mission[]> = { mercury, venus }

export function innerMissionKey(body: InnerPlanetId, id: string) {
  return body + '-mission-' + id
}
