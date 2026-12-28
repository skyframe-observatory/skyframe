/**
 * Build the sky-event catalog in src/scene/sky-events.json.
 *
 * Eclipse, transit, conjunction, opposition, elongation, season, Moon, and
 * Saturn ring times come from astronomy-engine, the same model the scene uses.
 * Meteor shower peaks use the J2000 solar longitudes of the IMO working list
 * (2026 Meteor Shower Calendar, Table 5). Asteroid close approaches come from
 * the JPL Close Approach Data API, with sky positions from JPL Horizons.
 *
 * Times are stored as whole minutes after 1970-01-01 UTC.
 */
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const A = require('astronomy-engine')

const DAY = 86400000
const START = Date.parse('2001-01-01T00:00:00Z')
const END = Date.parse('2100-01-01T00:00:00Z')
const TRANSIT_END = Date.parse('2126-01-01T00:00:00Z')
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const planets = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']

// code, name, activity, J2000 solar longitude, RA, Dec, speed km/s, ZHR, parent
const showers = [
  ['QUA', 'Quadrantids', 'Dec 28 – Jan 12', 283.15, 230, 49, 41, 80],
  ['GUM', 'Gamma Ursae Minorids', 'Jan 10 – Jan 22', 298, 228, 67, 31, 3],
  ['ACE', 'Alpha Centaurids', 'Jan 31 – Feb 20', 319.4, 211, -58, 58, 6],
  ['LYR', 'April Lyrids', 'Apr 14 – Apr 30', 32.32, 271, 34, 49, 18, 'C/1861 G1 (Thatcher)'],
  ['PPU', 'Pi Puppids', 'Apr 15 – Apr 28', 33.5, 110, -45, 18, null],
  ['ETA', 'Eta Aquariids', 'Apr 19 – May 28', 45.5, 338, -1, 66, 50, '1P/Halley'],
  ['ELY', 'Eta Lyrids', 'May 3 – May 14', 50, 291, 43, 43, 3, 'C/1983 H1 (IRAS–Araki–Alcock)'],
  ['ARI', 'Daytime Arietids', 'May 14 – Jun 24', 76.7, 43, 24, 38, 30],
  ['JBO', 'June Bootids', 'Jun 22 – Jul 2', 90.3, 221, 48, 18, null, '7P/Pons–Winnecke'],
  ['JPE', 'July Pegasids', 'Jul 1 – Jul 20', 108, 347, 11, 63, 3],
  ['GDR', 'July Gamma Draconids', 'Jul 25 – Jul 31', 125.13, 280, 51, 27, 5],
  ['SDA', 'Southern Delta Aquariids', 'Jul 12 – Aug 23', 128, 340, -16, 41, 25],
  ['CAP', 'Alpha Capricornids', 'Jul 3 – Aug 15', 128, 307, -10, 23, 5],
  ['ERI', 'Eta Eridanids', 'Jul 31 – Aug 19', 135, 41, -11, 64, 3],
  ['PER', 'Perseids', 'Jul 17 – Aug 24', 140, 48, 58, 59, 100, '109P/Swift–Tuttle'],
  ['KCG', 'Kappa Cygnids', 'Aug 3 – Aug 28', 144, 286, 59, 23, 3],
  ['AUR', 'Aurigids', 'Aug 28 – Sep 5', 158.6, 91, 39, 66, 6],
  ['SPE', 'September Epsilon Perseids', 'Sep 5 – Sep 21', 166.7, 48, 40, 64, 8],
  ['SLY', 'September Lyncids', 'Sep 10 – Oct 8', 170, 113, 56, 60, 3],
  ['DSX', 'Daytime Sextantids', 'Sep 20 – Oct 6', 188, 156, -2, 32, 5],
  ['OCT', 'October Camelopardalids', 'Oct 5 – Oct 6', 192.58, 164, 79, 47, 5],
  ['DRA', 'Draconids', 'Oct 6 – Oct 10', 195.4, 262, 54, 20, 5, '21P/Giacobini–Zinner'],
  ['EGE', 'Epsilon Geminids', 'Oct 14 – Oct 27', 205, 102, 27, 70, 3],
  ['ORI', 'Orionids', 'Oct 2 – Nov 7', 208, 95, 16, 66, 20, '1P/Halley'],
  ['LMI', 'Leonis Minorids', 'Oct 19 – Oct 27', 211, 162, 37, 62, 2],
  ['STA', 'Southern Taurids', 'Sep 20 – Nov 20', 223, 52, 15, 27, 7, '2P/Encke'],
  ['NTA', 'Northern Taurids', 'Oct 20 – Dec 10', 230, 58, 22, 29, 5, '2P/Encke'],
  ['LEO', 'Leonids', 'Nov 6 – Nov 30', 235.27, 152, 22, 71, 15, '55P/Tempel–Tuttle'],
  ['AMO', 'Alpha Monocerotids', 'Nov 15 – Nov 25', 239.32, 117, 1, 65, null],
  ['NOO', 'November Orionids', 'Nov 13 – Dec 6', 246, 91, 16, 44, 3],
  ['PHO', 'Phoenicids', 'Dec 1 – Dec 5', 249.5, 8, -27, 15, null],
  ['PUP', 'Puppid–Velids', 'Dec 1 – Dec 15', 255, 123, -45, 44, 10],
  ['MON', 'Monocerotids', 'Dec 1 – Dec 19', 257, 100, 8, 41, 3],
  ['HYD', 'Sigma Hydrids', 'Dec 3 – Dec 20', 257, 125, 2, 58, 7],
  ['GEM', 'Geminids', 'Dec 4 – Dec 20', 262.2, 112, 33, 35, 150, '3200 Phaethon'],
  ['URS', 'Ursids', 'Dec 17 – Dec 26', 270.7, 217, 76, 33, 10],
  ['COM', 'Comae Berenicids', 'Dec 4 – Jan 30', 271, 164, 29, 65, 3],
]

const events = []
const ms = time => time.date.getTime()
const minutes = time => Math.round(time / 60000)
const round = (value, digits) => Math.round(value * 10 ** digits) / 10 ** digits
const at = time => new Date(time)
const wrap = angle => ((angle + 540) % 360) - 180

function add(kind, time, fields = {}, until = END) {
  if (time < START || time >= until) return
  events.push({ k: kind, t: minutes(time), ...fields })
}

function bisect(low, high, sign) {
  const first = sign(low)
  for (let pass = 0; pass < 30; pass += 1) {
    const middle = (low + high) / 2
    if (sign(middle) * first > 0) low = middle
    else high = middle
  }
  return (low + high) / 2
}

function minimum(low, high, value) {
  for (let pass = 0; pass < 40; pass += 1) {
    const left = low + (high - low) / 3
    const right = high - (high - low) / 3
    if (value(left) < value(right)) high = right
    else low = left
  }
  return (low + high) / 2
}

for (let eclipse = A.SearchGlobalSolarEclipse(at(START)); ms(eclipse.peak) < END; eclipse = A.NextGlobalSolarEclipse(eclipse.peak)) {
  const fields = { s: eclipse.kind }
  if (eclipse.obscuration !== undefined) fields.o = round(eclipse.obscuration, 3)
  if (eclipse.latitude !== undefined) {
    fields.lat = round(eclipse.latitude, 1)
    fields.lon = round(eclipse.longitude, 1)
    const observer = new A.Observer(eclipse.latitude, eclipse.longitude, 0)
    const local = A.SearchLocalSolarEclipse(at(ms(eclipse.peak) - 2 * DAY), observer)
    if (local.total_begin && local.total_end && Math.abs(ms(local.peak.time) - ms(eclipse.peak)) < DAY) {
      fields.d = round((ms(local.total_end.time) - ms(local.total_begin.time)) / 60000, 2)
    }
  }
  add('solar', ms(eclipse.peak), fields)
}

for (let eclipse = A.SearchLunarEclipse(at(START)); ms(eclipse.peak) < END; eclipse = A.NextLunarEclipse(eclipse.peak)) {
  const fields = { s: eclipse.kind, o: round(eclipse.obscuration, 3), p: Math.round(eclipse.sd_penum * 2) }
  if (eclipse.sd_partial > 0) fields.d = Math.round(eclipse.sd_partial * 2)
  if (eclipse.sd_total > 0) fields.dt = Math.round(eclipse.sd_total * 2)
  add('lunar', ms(eclipse.peak), fields)
}

for (const body of ['Mercury', 'Venus']) {
  for (let transit = A.SearchTransit(A.Body[body], at(START)); ms(transit.peak) < TRANSIT_END; transit = A.NextTransit(A.Body[body], transit.finish)) {
    add('transit', ms(transit.peak), {
      b: body.toLowerCase(),
      d: Math.round((ms(transit.finish) - ms(transit.start)) / 60000),
      v: round(transit.separation, 1),
    }, TRANSIT_END)
  }
}

const toEcliptic = A.Rotation_EQJ_ECL()
function solarLongitude2000(time) {
  const sun = A.RotateVector(toEcliptic, A.GeoVector(A.Body.Sun, at(time), false))
  return Math.atan2(sun.y, sun.x) * 180 / Math.PI
}

showers.forEach((shower, index) => {
  const longitude = shower[3]
  for (let year = 2001; year < 2100; year += 1) {
    const guess = ms(A.SearchSunLongitude(longitude, at(Date.UTC(year, 0, 1) - 2 * DAY), 370))
    const peak = bisect(guess - 4 * DAY, guess + 4 * DAY, time => wrap(solarLongitude2000(time) - longitude))
    const moon = A.Illumination(A.Body.Moon, at(peak)).phase_fraction
    add('meteor', peak, { i: index, m: Math.round(moon * 100) })
  }
})

// Sample every body's ecliptic longitude once, then look for crossings per pair.
const step = 3 * 3600000
const samples = Math.ceil((END - START) / step) + 1
const longitudes = {}
for (const body of ['Moon', ...planets]) {
  const series = new Float64Array(samples)
  for (let index = 0; index < samples; index += 1) {
    series[index] = A.Ecliptic(A.GeoVector(A.Body[body], at(START + index * step), false)).elon
  }
  longitudes[body] = series
}

function gap(first, second, time) {
  return wrap(A.PairLongitude(A.Body[first], A.Body[second], at(time)))
}

function separation(first, second, time) {
  const date = at(time)
  return A.AngleBetween(A.GeoVector(A.Body[first], date, true), A.GeoVector(A.Body[second], date, true))
}

function conjunctions(first, second) {
  const left = longitudes[first]
  const right = longitudes[second]
  const moon = first === 'Moon'
  const limit = moon ? 2 : 3
  for (let index = 1; index < samples; index += 1) {
    const before = wrap(left[index - 1] - right[index - 1])
    const after = wrap(left[index] - right[index])
    if (before * after > 0 || Math.abs(before) > 90 || Math.abs(after) > 90) continue
    const crossing = bisect(START + (index - 1) * step, START + index * step, time => gap(first, second, time))
    const reach = moon ? 0.5 * DAY : 3 * DAY
    const closest = minimum(crossing - reach, crossing + reach, time => separation(first, second, time))
    const distance = separation(first, second, closest)
    if (distance > limit) continue
    const date = at(closest)
    const elongation = Math.min(A.AngleFromSun(A.Body[first], date), A.AngleFromSun(A.Body[second], date))
    if (elongation < 12) continue
    const fields = { b: first.toLowerCase(), c: second.toLowerCase(), v: round(distance, 2) }
    if (moon) {
      const light = A.Illumination(A.Body.Moon, date)
      fields.m = Math.round(light.phase_fraction * 100)
      // The Moon's parallax lets it cover a planet somewhere on Earth within about 1.2°.
      const radius = Math.asin(1737.4 / (light.geo_dist * A.KM_PER_AU)) * 180 / Math.PI
      const parallax = Math.asin(6378.137 / (light.geo_dist * A.KM_PER_AU)) * 180 / Math.PI
      if (distance < radius + parallax) fields.x = 1
    }
    const last = events.at(-1)
    if (last?.k === 'conjunction' && last.b === fields.b && last.c === fields.c && Math.abs(last.t - minutes(closest)) < 60) continue
    add('conjunction', closest, fields)
  }
}

planets.forEach((body, index) => {
  conjunctions('Moon', body)
  for (const other of planets.slice(index + 1)) conjunctions(body, other)
})

for (const body of planets.slice(2)) {
  for (let time = ms(A.SearchRelativeLongitude(A.Body[body], 0, at(START))); time < END;
    time = ms(A.SearchRelativeLongitude(A.Body[body], 0, at(time + 30 * DAY)))) {
    const light = A.Illumination(A.Body[body], at(time))
    add('opposition', time, { b: body.toLowerCase(), v: round(light.mag, 1), au: round(light.geo_dist, 3) })
  }
}

for (const body of ['Mercury', 'Venus']) {
  for (let event = A.SearchMaxElongation(A.Body[body], at(START)); ms(event.time) < END;
    event = A.SearchMaxElongation(A.Body[body], at(ms(event.time) + 20 * DAY))) {
    add('elongation', ms(event.time), { b: body.toLowerCase(), s: event.visibility, v: round(event.elongation, 1) })
  }
}

for (let light = A.SearchPeakMagnitude(A.Body.Venus, at(START)); ms(light.time) < END;
  light = A.SearchPeakMagnitude(A.Body.Venus, at(ms(light.time) + 20 * DAY))) {
  const view = A.Elongation(A.Body.Venus, light.time)
  add('brightness', ms(light.time), { b: 'venus', s: view.visibility, v: round(light.mag, 1) })
}

for (let year = 2001; year < 2100; year += 1) {
  const seasons = A.Seasons(year)
  add('season', ms(seasons.mar_equinox), { s: 'march' })
  add('season', ms(seasons.jun_solstice), { s: 'june' })
  add('season', ms(seasons.sep_equinox), { s: 'september' })
  add('season', ms(seasons.dec_solstice), { s: 'december' })
}

for (let apsis = A.SearchPlanetApsis(A.Body.Earth, at(START)); ms(apsis.time) < END; apsis = A.NextPlanetApsis(A.Body.Earth, apsis)) {
  add('apsis', ms(apsis.time), { s: apsis.kind === A.ApsisKind.Pericenter ? 'perihelion' : 'aphelion', au: round(apsis.dist_au, 4) })
}

for (let quarter = A.SearchMoonQuarter(at(START)); ms(quarter.time) < END; quarter = A.NextMoonQuarter(quarter)) {
  if (quarter.quarter !== 2) continue
  const time = ms(quarter.time)
  const km = A.GeoMoon(quarter.time).Length() * A.KM_PER_AU
  let apsis = A.SearchLunarApsis(at(time - 15 * DAY))
  let near = false
  for (let count = 0; count < 3; count += 1) {
    if (apsis.kind === A.ApsisKind.Pericenter && Math.abs(ms(apsis.time) - time) <= DAY) near = true
    apsis = A.NextLunarApsis(apsis)
  }
  add('moon', time, near ? { km: Math.round(km), s: 'perigee' } : { km: Math.round(km) })
}

const tilt = time => A.Illumination(A.Body.Saturn, at(time)).ring_tilt
let previousTilt = tilt(START)
for (let time = START + 5 * DAY; time < END; time += 5 * DAY) {
  const next = tilt(time)
  if (previousTilt * next < 0) add('rings', bisect(time - 5 * DAY, time, tilt))
  previousTilt = next
}

async function json(url) {
  for (let attempt = 0; ; attempt += 1) {
    const response = await fetch(url, { headers: { 'User-Agent': 'SkyFrameObservatory/catalog-refresh' } })
    if (response.ok) return response.json()
    if (attempt === 3) throw new Error(url + ' returned ' + response.status)
    await new Promise(resolve => setTimeout(resolve, 2000 * (attempt + 1)))
  }
}

const approaches = new Map()
for (const filter of ['dist-max=0.05&h-max=18', 'dist-max=0.01&h-max=21']) {
  const data = await json('https://ssd-api.jpl.nasa.gov/cad.api?date-min=2001-01-01&date-max=2100-01-01&fullname=true&' + filter)
  for (const row of data.data ?? []) {
    const entry = Object.fromEntries(data.fields.map((field, index) => [field, row[index]]))
    approaches.set(entry.des + entry.jd, entry)
  }
}

const asteroids = []
const queue = [...approaches.values()]
async function worker() {
  while (queue.length) {
    const entry = queue.shift()
    const command = /^\d+$/.test(entry.des) ? entry.des + ';' : 'DES=' + entry.des + ';'
    const query = new URLSearchParams({
      format: 'json', COMMAND: "'" + command + "'", EPHEM_TYPE: 'OBSERVER', CENTER: "'500@399'",
      TLIST: "'" + entry.jd + "'", TLIST_TYPE: 'JD', TIME_TYPE: 'TT', QUANTITIES: "'1,9'",
      ANG_FORMAT: 'DEG', CSV_FORMAT: 'YES', OBJ_DATA: 'NO',
    })
    const { result } = await json('https://ssd.jpl.nasa.gov/api/horizons.api?' + query)
    const line = result.split('$$SOE')[1]?.split('$$EOE')[0]?.trim()
    if (!line) {
      console.warn('No Horizons position for', entry.des)
      continue
    }
    const cells = line.split(',').map(cell => cell.trim())
    const time = A.AstroTime.FromTerrestrialTime(Number(entry.jd) - 2451545).date.getTime()
    const fields = { i: asteroids.length, ra: round(Number(cells[3]), 2), dec: round(Number(cells[4]), 2) }
    if (Number.isFinite(Number(cells[5])) && cells[5] !== '') fields.v = round(Number(cells[5]), 1)
    asteroids.push({
      des: entry.des,
      name: entry.fullname.trim().replace(/^\((.*)\)$/, '$1'),
      au: round(Number(entry.dist), 7),
      speed: round(Number(entry.v_rel), 1),
      h: round(Number(entry.h), 1),
      sigma: entry.t_sigma_f,
    })
    add('asteroid', time, fields)
  }
}
await Promise.all([worker(), worker(), worker()])

events.sort((left, right) => left.t - right.t)
const catalog = {
  built: new Date().toISOString().slice(0, 10),
  showers: showers.map(([code, name, active, longitude, ra, dec, speed, zhr, parent]) => ({
    code, name, active, longitude, ra, dec, speed,
    ...(zhr ? { zhr } : {}),
    ...(parent ? { parent } : {}),
  })),
  asteroids,
  events,
}
writeFileSync(join(ROOT, 'src/scene/sky-events.json'), JSON.stringify(catalog) + '\n')
const counts = {}
for (const event of events) counts[event.k] = (counts[event.k] ?? 0) + 1
console.log(events.length, 'events', counts)
