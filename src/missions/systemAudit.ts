/** Independently checked sample checkpoints used during the shared Solar System audit. */
export const systemAuditCheckpoints = [
  {
    system: 'Earth–Moon',
    moon: 'Moon mean radius 1737.4 km (NASA / SVS globe scale)',
    spacecraft: 'LROC footprint replays use published observation start/end UTC from LROC releases',
  },
  {
    system: 'Mars',
    moon: 'Phobos mean orbit ~9,376 km (JPL sat_elem / scene marsSystem)',
    spacecraft: 'Mars Climate Orbiter / Mars Observer failures retained as Orbit and flyby chronology entries',
  },
  {
    system: 'Jupiter',
    moon: 'Europa mean orbit and period from JPL mean elements used by the Galilean scene paths',
    spacecraft: 'Juno PJ07 Great Red Spot framed replay clock matches the JunoCam scan start in PDS',
  },
  {
    system: 'Saturn',
    moon: 'Mimas mean radius 198.8 km / a ≈ 185,540 km (JPL Horizons 601 physical + mean elements)',
    spacecraft: 'Cassini and Huygens remain the primary Saturn visitor and deployed-probe records',
  },
  {
    system: 'Uranus',
    moon: 'Miranda selectable profile uses JPL mean elements for the Voyager-era south-polar mosaic replay',
    spacecraft: 'Voyager 2 is the sole Uranus flyby spacecraft in the catalog',
  },
  {
    system: 'Neptune',
    moon: 'Hippocamp mean radius ~17.4 km (Showalter et al. / NASA); orbit from JPL sat_elem',
    spacecraft: 'Voyager 2 Triton closest-sample replay uses the archived Triton-centered track epoch',
  },
  {
    system: 'Pluto',
    moon: 'Charon mean radius and Pluto-centered offset use PLU060 / scene plutoSystem values',
    spacecraft: 'New Horizons Pluto and Charon framed replays use the published closest-sample clocks',
  },
] as const
