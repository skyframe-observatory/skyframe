import { useId, useRef } from 'react'
import type { CurrentView } from './ViewReadout'

type Conditions = {
  value: string
  context: string
  detail: string
  source: string
  sourceLabel: string
}

const temperatureSource = 'https://science.nasa.gov/resource/solar-system-temperatures/'
const giantWeatherSource = 'https://science.nasa.gov/solar-system/temperatures-across-our-solar-system/'
const marsObservation = {
  site: 'Gale Crater',
  date: '2026-08-25',
  sol: 4995,
  minC: -71,
  maxC: -5,
  pressurePa: 777,
}

function temperature(celsius: number) {
  return celsius.toString().replace('-', '−') + ' °C'
}

function meanTemperature(celsius: number, detail: string): Conditions {
  return { value: temperature(celsius), context: 'Mean temperature', detail,
    source: temperatureSource, sourceLabel: 'NASA solar system temperatures' }
}

const conditions: Partial<Record<Extract<CurrentView, { kind: 'body' }>['id'], Conditions>> = {
  earth: meanTemperature(15, 'NASA’s planetary reference mean for Earth. Local weather depends on where and when you measure it.'),
  mercury: meanTemperature(167, 'NASA’s mean surface temperature for Mercury. Its slow rotation and thin exosphere produce a wide difference between the sunlit and nighttime sides.'),
  venus: meanTemperature(464, 'NASA’s mean surface temperature for Venus. Its dense atmosphere traps enough heat to make Venus the hottest planet.'),
  mars: {
    value: temperature(marsObservation.minC).replace(' °C', '') + ' to ' + temperature(marsObservation.maxC),
    context: marsObservation.site + ' · ' + marsObservation.date,
    detail: `Curiosity’s Rover Environmental Monitoring Station recorded this air temperature range and a pressure of ${marsObservation.pressurePa} Pa on Sol ${marsObservation.sol} (${marsObservation.date} on Earth). This archived observation describes conditions near the rover at ${marsObservation.site}.`,
    source: 'https://mars.nasa.gov/rss/api/?feed=weather&category=msl&feedtype=json',
    sourceLabel: 'Curiosity REMS archive · NASA/JPL and Centro de Astrobiología',
  },
  jupiter: {
    value: 'Up to 539 km/h',
    context: 'Equatorial winds',
    detail: 'NASA reports that some of Jupiter’s prevailing equatorial winds reach 539 km/h (335 mph).',
    source: 'https://science.nasa.gov/jupiter/jupiter-facts/', sourceLabel: 'NASA Jupiter facts',
  },
  saturn: {
    value: 'About 1,800 km/h',
    context: 'Upper-atmosphere winds',
    detail: 'Winds in Saturn’s upper atmosphere can reach about 500 m/s (1,800 km/h) near the equator.',
    source: giantWeatherSource, sourceLabel: 'NASA planetary temperatures and winds',
  },
  uranus: {
    value: 'Up to 900 km/h',
    context: 'Atmospheric winds',
    detail: 'NASA reports winds up to 900 km/h (560 mph). At the equator, winds blow against the direction of the planet’s rotation.',
    source: 'https://science.nasa.gov/uranus/facts/', sourceLabel: 'NASA Uranus facts',
  },
  neptune: {
    value: 'Up to 2,000 km/h',
    context: 'Voyager 2 · 1989',
    detail: 'Voyager 2 found winds up to about 2,000 km/h near Neptune’s Great Dark Spot during its 1989 encounter.',
    source: 'https://science.nasa.gov/mission/voyager/fact-sheet/', sourceLabel: 'NASA Voyager fact sheet',
  },
  pluto: meanTemperature(-225, 'NASA’s mean temperature for Pluto. This reference describes the dwarf planet’s extreme cold.'),
  moon: {
    value: '−173 to 127 °C',
    context: 'Darkness to full Sun',
    detail: 'NASA gives surface temperatures of about −173 °C in darkness and 127 °C in full sunlight. Temperatures vary by terrain and illumination. The Moon has a very thin exosphere.',
    source: 'https://science.nasa.gov/moon/facts/', sourceLabel: 'NASA Moon facts',
  },
  io: {
    value: 'Sulfur dioxide',
    context: 'Main atmospheric gas',
    detail: 'Sulfur dioxide is the main constituent of Io’s thin atmosphere. Volcanoes and sulfur dioxide frost that vaporizes in sunlight help supply the gas.',
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/io/facts/', sourceLabel: 'NASA Io facts',
  },
  europa: {
    value: 'About 130 K',
    context: 'Galileo · Equatorial midday',
    detail: 'Galileo’s infrared mapping found midday surface temperatures near 130 K (−143 °C) at Europa’s equator.',
    source: 'https://science.nasa.gov/missions/europa-clipper/europa-clipper-resources/daytime-temperatures-on-europa/',
    sourceLabel: 'NASA Galileo temperature map',
  },
  ganymede: {
    value: '90 to 160 K',
    context: 'Daytime surface range',
    detail: 'NASA gives a daytime surface temperature range of 90 to 160 K (about −183 to −113 °C).',
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/facts/', sourceLabel: 'NASA Ganymede facts',
  },
  titan: {
    value: '93.7 K at touchdown',
    context: 'Huygens · Jan 14, 2005',
    detail: 'Huygens measured 93.7 K (−179.5 °C) and 1.467 bar of surface pressure at its landing site on January 14, 2005.',
    source: 'https://ntrs.nasa.gov/api/citations/20240013879/downloads/NixonChapter6STI.pdf#page=3',
    sourceLabel: 'Titan’s Atmospheric Structure · NASA technical archive',
  },
  enceladus: {
    value: 'About −201 °C',
    context: 'Icy surface',
    detail: 'Enceladus reflects much of the sunlight it receives. NASA gives a typical surface temperature of about −201 °C, while Cassini found warmer areas along active south polar fractures.',
    source: 'https://science.nasa.gov/saturn/moons/enceladus/', sourceLabel: 'NASA Enceladus overview',
  },
  triton: {
    value: 'About −235 °C',
    context: 'Voyager 2 · 1989',
    detail: 'Voyager 2 found surface temperatures near −235 °C. At these temperatures, much of Triton’s nitrogen is frozen on the surface.',
    source: 'https://science.nasa.gov/neptune/moons/triton/', sourceLabel: 'NASA Triton overview',
  },
}

export default function BodyConditions({ body, name }: {
  body: Extract<CurrentView, { kind: 'body' }>['id']
  name: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const reading = conditions[body]
  if (!reading) return null

  return <div className="body-conditions">
    <dt>Conditions</dt>
    <dd>
      <button type="button" className="range-origin body-conditions-trigger" aria-haspopup="dialog"
        aria-label={`Conditions for ${name}. ${reading.value}. ${reading.context}.`}
        onClick={() => dialog.current?.showModal()}>{reading.value}</button>
      <small>{reading.context}</small>
      <dialog ref={dialog} className="roadster-launch-dialog body-conditions-dialog" aria-labelledby={title}
        onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
        <header>
          <h2 id={title}>{name} · Conditions</h2>
          <button type="button" className="quiet" autoFocus onClick={() => dialog.current?.close()}>Close</button>
        </header>
        <p><strong>{reading.value}</strong> · {reading.context}</p>
        <p>{reading.detail}</p>
        <p className="sources"><a href={reading.source}>{reading.sourceLabel}</a></p>
      </dialog>
    </dd>
  </div>
}
