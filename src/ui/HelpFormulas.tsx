import { useState } from 'react'
import { EARTH_RADIUS_KM } from '../scene/skyGeometry'

const earthGM = 398600.44
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const launch = 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/flight-to-orbit/'

export default function HelpFormulas() {
  const [altitude, setAltitude] = useState(400)
  const radius = EARTH_RADIUS_KM + altitude
  const speed = Math.sqrt(earthGM / radius)
  const minutes = 2 * Math.PI * radius / speed / 60

  return <>
    <section>
      <h3>What keeps a spacecraft in orbit?</h3>
      <p>Gravity pulls the spacecraft toward Earth while its sideways speed keeps it falling around Earth. In a circular orbit, a higher spacecraft travels more slowly and takes longer to circle the planet.</p>
      <p className="help-equation"><code>v = √(μ / r)</code> <code>T = 2πr / v</code></p>
      <p><var>v</var> is orbital speed, <var>T</var> is the time for one orbit, <var>μ</var> is Earth’s gravitational parameter, and <var>r</var> is distance from Earth’s center. Add Earth’s radius to the altitude to get <var>r</var>.</p>
      <label className="help-altitude">Try a circular orbit at {decimal.format(altitude)} km altitude
        <input type="range" min="200" max="36000" step="100" value={altitude}
          onChange={event => setAltitude(event.currentTarget.valueAsNumber)} />
      </label>
      <p><output>{decimal.format(speed)} km/s · {decimal.format(minutes)} minutes per orbit</output>. At 400 km, roughly the ISS’s altitude, that’s about 7.67 km/s and 92.6 minutes.</p>
      <p><a href={launch}>NASA Glenn · Flight to orbit</a></p>
    </section>
    <section>
      <h3>How a launch reaches orbit</h3>
      <p>A rocket climbs through the atmosphere, pitches toward the horizon to build sideways speed, and burns at the right time to enter its intended orbit. Engineers budget how much the velocity must change, including losses from gravity and air resistance.</p>
      <p className="help-equation"><code>Δv = vₑ ln(m₀ / m₁)</code></p>
      <p><var>Δv</var> is the ideal change in velocity, <var>vₑ</var> is effective exhaust speed, and <var>m₀</var> and <var>m₁</var> are the masses before and after the burn. With an exhaust speed of 3 km/s and a starting mass twice the final mass, the ideal change is about 2.08 km/s.</p>
      <p><a href="https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/ideal-rocket-equation/">NASA Glenn · Ideal rocket equation</a></p>
      <figure className="help-history-photo">
        <img src={import.meta.env.BASE_URL + 'help-apollo-11-launch.webp'} loading="lazy"
          alt="The Saturn V carrying Apollo 11 lifts off above a cloud of exhaust" />
        <figcaption>Apollo 11’s Saturn V lifts off on July 16, 1969. The crew first entered Earth orbit before another burn sent them toward the Moon. <a href="https://www.nasa.gov/image-article/apollo-11-lifts-off/">Launch photo · NASA</a></figcaption>
      </figure>
    </section>
    <section>
      <h3>How spacecraft change orbits</h3>
      <p>A forward burn can raise the far side of an orbit. A second forward burn there can make the new orbit circular. This two-burn example is called a Hohmann transfer.</p>
      <p className="help-equation"><code>v = √[μ(2 / r − 1 / a)]</code></p>
      <p>The vis-viva equation gives speed at distance <var>r</var> on an ideal orbit. For an ellipse, <var>a</var> is half its longest diameter. Engineers can compare speeds before and after a burn to estimate the required change in velocity.</p>
      <p><a href="https://science.nasa.gov/learn/basics-of-space-flight/chapter4-1/">NASA/JPL · Trajectories and transfers</a></p>
    </section>
    <section>
      <h3>How mission teams know where a spacecraft is</h3>
      <p>Navigation teams use measurements such as radio signal travel time and Doppler shifts to estimate position and velocity. They propagate that estimate forward with gravity and planned maneuvers, then refine it with further tracking. Webb’s orbit near Sun–Earth L2 involves gravity from both bodies and periodic stationkeeping burns.</p>
      <p>SkyFrame advances the clock between cached trajectory samples. The circular-orbit calculator above is a teaching example. Mission replays use archived trajectories or the estimates identified in their source notes.</p>
      <p><a href="https://ssd.jpl.nasa.gov/horizons/manual.html">JPL · Horizons ephemeris guide</a></p>
      <figure className="help-history-photo">
        <img src={import.meta.env.BASE_URL + 'help-katherine-johnson.webp'} loading="lazy"
          alt="Katherine Johnson at her NASA Langley desk beside a celestial training globe" />
        <figcaption>Katherine Johnson at NASA Langley in 1962. She checked the calculations for John Glenn’s orbital flight. <a href="https://www.nasa.gov/image-article/katherine-johnson-work-1962/">Photo and history · NASA Langley</a></figcaption>
      </figure>
    </section>
  </>
}
