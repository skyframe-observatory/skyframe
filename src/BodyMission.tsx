import { useState } from "react";
import type { RefObject } from "react";
import photos from "./solar-photos.json";
import { formatDistance } from "./observation";

import { isPlanetId, planetFactsSource, planets } from "./planets";
import type { PlanetId } from "./planets";
import PlanetCloseups from "./PlanetCloseups";
import LunarMissionCatalog from "./LunarMissionCatalog";
import type { LunarHistory } from "./LunarHistory";
import { sceneColors } from "./sceneColors";

export type BodyId = "earth" | "moon" | "sun" | PlanetId;
export type EarthPhoto = (typeof photos.earth)[number];
export type MoonPhoto = (typeof photos.moon)[number];
type Photo = EarthPhoto | (typeof photos.sun)[number] | MoonPhoto;

const bodyNames = { earth: "Earth", moon: "Moon", sun: "Sun" } as const;
export function bodyName(id: BodyId) {
  return isPlanetId(id) ? planets[id].name : bodyNames[id];
}
const missions = {
  earth: {
    kind: "Planet",
    description:
      "Earth is the largest of the four rocky planets in our solar system.",
    facts: [
      ["Equatorial diameter", "12,756 km"],
      ["Day", "About 24 hours"],
      ["Year", "About 365.25 days"],
    ],
    factsSource: "https://science.nasa.gov/earth/facts/",
    archive: "https://epic.gsfc.nasa.gov/",
    credit: "NASA EPIC / NOAA DSCOVR",
  },
  moon: {
    kind: "Natural satellite",
    description:
      "The Moon spins at nearly the same rate it orbits Earth, so the same side generally faces us.",
    facts: [
      ["Mean radius", "1,737.4 km"],
      ["Orbit around Earth", "About 27.3 days"],
      ["Surface", "Rocky, with impact craters"],
    ],
    factsSource: "https://science.nasa.gov/moon/facts/",
    archive: "https://www.lroc.im-ldi.com/images/",
    credit: "Lunar Reconnaissance Orbiter Camera",
  },
  sun: {
    kind: "Our Star",
    description:
      "The Sun is a rotating star. Its equator spins faster than its poles.",
    facts: [
      ["Mean radius", "695,700 km"],
      ["Rotation at equator", "About 25 Earth days"],
      ["Light travel time to Earth", "About 8 minutes"],
    ],
    factsSource: "https://science.nasa.gov/sun/facts/",
    archive: "https://umbra.gsfc.nasa.gov/images/",
    credit: "NASA / SDO / AIA",
  },
} as const;

function asset(file: string) {
  return import.meta.env.BASE_URL + file;
}

export function photoTime(date: string) {
  return date.slice(0, 19).replace("T", " ") + " UTC";
}

export function EpicPhoto({ photo }: { photo: EarthPhoto }) {
  return (
    <>
      <figure>
        <img src={asset(photo.file)} alt={photo.alt} />
        <figcaption>NASA EPIC / NOAA DSCOVR</figcaption>
      </figure>
      <p>
        The camera is at DSCOVR’s published location for this image, looking
        toward Earth.
      </p>
      <details>
        <summary>Capture details</summary>
        <dl>
          <div>
            <dt>Captured</dt>
            <dd>{photoTime(photo.date)}</dd>
          </div>
          <div>
            <dt>Range from Earth</dt>
            <dd>{formatDistance(photo.position)}</dd>
          </div>
          <div>
            <dt>Position frame</dt>
            <dd>Earth-centered J2000</dd>
          </div>
        </dl>
      </details>
      <div className="sources">
        <a href={photo.source}>Official image</a>
        <a href="https://epic.gsfc.nasa.gov/about/api">EPIC metadata</a>
      </div>
    </>
  );
}

export function LunarPhoto({ photo }: { photo: MoonPhoto }) {
  return (
    <>
      <figure>
        <img src={asset(photo.file)} alt={photo.alt} />
        <figcaption>{photo.credit}</figcaption>
      </figure>
      <p>
        The white outline shows the original LROC observation footprint. The
        published photo is a crop within that area.
      </p>
      <details>
        <summary>Capture details</summary>
        <dl>
          <div>
            <dt>Start</dt>
            <dd>{photoTime(photo.start)}</dd>
          </div>
          <div>
            <dt>End</dt>
            <dd>{photoTime(photo.end)}</dd>
          </div>
          <div>
            <dt>Orbiter altitude</dt>
            <dd>{photo.altitude} km</dd>
          </div>
        </dl>
      </details>
      <div className="sources">
        <a href={photo.source}>Published image</a>
        {photo.observationLinks.map((link) => (
          <a key={link.id} href={link.url}>
            {link.id}
          </a>
        ))}
      </div>
    </>
  );
}

export default function BodyMission({
  body,
  heading,
  onBack,
  onInspect,
  onEarthPhoto,
  onMoonPhoto,
  lunarHistory,
  onLunarHistory,
}: {
  body: BodyId;
  heading: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onInspect: () => void;
  onEarthPhoto: (photo: EarthPhoto) => void;
  onMoonPhoto: (photo: MoonPhoto) => void;
  lunarHistory: LunarHistory | null;
  onLunarHistory: (view: LunarHistory, refit?: boolean) => void;
}) {
  const [selected, setSelected] = useState<Photo | null>(null);
  if (isPlanetId(body)) {
    const planet = planets[body];
    return (
      <>
        <button className="quiet back" onClick={onBack}>
          All missions
        </button>
        <p className="eyebrow">{planet.kind}</p>
        <h1 ref={heading} tabIndex={-1} style={{ color: planet.color }}>
          {planet.name}
        </h1>
        <p>{planet.fact}</p>
        <button className="quiet" onClick={onInspect}>
          Inspect {planet.name}
        </button>
        <details open>
          <summary>Facts</summary>
          <dl>
            <div>
              <dt>Equatorial radius</dt>
              <dd>{planet.km.toLocaleString("en-US")} km</dd>
            </div>
            <div>
              <dt>Orbital period</dt>
              <dd>
                {planet.period < 1000
                  ? planet.period.toLocaleString("en-US") + " Earth days"
                  : (planet.period / 365.25).toFixed(1) + " Earth years"}
              </dd>
            </div>
          </dl>
          {body === "pluto" && (
            <p className="muted">
              The map is sharpest on the hemisphere New Horizons photographed at
              closest approach. Areas with limited coverage are filled in.
            </p>
          )}
          <p className="sources">
            <a href={planetFactsSource(body)}>NASA facts and images</a>
          </p>
        </details>
        <PlanetCloseups body={body} />
        <p className="sources">
          {body === "pluto" || body === "uranus" ? (
            <>
              <a href="https://github.com/CelestiaProject/CelestiaContent#readme">
                {body === "pluto"
                  ? "Pluto composite by Askaniy Anpilogov (Celestia)"
                  : "Uranus composite by Askaniy Anpilogov, NASA/JPL-Caltech, Bjorn Jonsson, and Simon et al. (Celestia)"}
              </a>
              <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/">
                CC BY-NC-SA 3.0
              </a>
            </>
          ) : body === "neptune" ? (
            <>
              <a href="https://github.com/CelestiaProject/CelestiaContent/blob/master/textures/medres/neptune.jpg.license">
                Neptune mosaic by ItzImcool and NASA/JPL (Celestia)
              </a>
              <a href="https://creativecommons.org/licenses/by/4.0/">
                CC BY 4.0
              </a>
            </>
          ) : (
            <>
              <a href="https://www.solarsystemscope.com/textures/">
                Planet textures by Solar System Scope
              </a>
              <a href="https://creativecommons.org/licenses/by/4.0/">
                CC BY 4.0
              </a>
            </>
          )}
          <span>Textures resized and compressed for SkyFrame.</span>
        </p>
        {body === "neptune" && (
          <p className="muted">
            The map includes reconstructed detail in the north.
          </p>
        )}
      </>
    );
  }
  const mission = missions[body];
  return (
    <>
      <button className="quiet back" onClick={onBack}>
        All missions
      </button>
      <p className="eyebrow">{mission.kind}</p>
      <h1 ref={heading} tabIndex={-1} style={{ color: sceneColors[body] }}>
        {bodyNames[body]}
      </h1>
      <p>{mission.description}</p>
      <button className="quiet" onClick={onInspect}>
        Inspect {bodyNames[body]}
      </button>
      <details>
        <summary>Facts</summary>
        <dl>
          {mission.facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p>
          <a href={mission.factsSource}>NASA facts</a>
        </p>
      </details>
      {body === "moon" && (
        <LunarMissionCatalog history={lunarHistory} onView={onLunarHistory} />
      )}
      <h2 className="mission-subheading">Selected photos</h2>
      <div className="featured-list">
        {(photos[body] as Photo[]).map((photo) => (
          <button
            key={photo.file}
            className="featured"
            aria-pressed={selected === photo || undefined}
            onClick={() =>
              "position" in photo
                ? onEarthPhoto(photo)
                : "footprints" in photo
                  ? onMoonPhoto(photo)
                  : setSelected(photo)
            }
          >
            <img src={asset(photo.file)} alt="" loading="lazy" />
            <span>
              <strong>{photo.title}</strong>
              <small>{photoTime(photo.date)}</small>
              {("position" in photo || "footprints" in photo) && (
                <small>Replay spacecraft viewpoint</small>
              )}
            </span>
          </button>
        ))}
      </div>
      {selected && (
        <figure>
          <img src={asset(selected.file)} alt={selected.alt} />
          <figcaption>
            {"credit" in selected ? selected.credit : mission.credit}
            {"wavelength" in selected && " · " + selected.wavelength}
            {" · "}
            <a href={selected.source}>Official image</a>
          </figcaption>
        </figure>
      )}
      {body === "earth" && <PlanetCloseups body="earth" />}
      <p className="sources">
        <a href={mission.archive}>Browse the official image archive</a>
        {body === "sun" && (
          <>
            <a href="https://www.solarsystemscope.com/textures/">
              Illustrative solar texture by Solar System Scope, compressed for
              SkyFrame
            </a>
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
          </>
        )}
        {body === "moon" && (
          <a href="https://svs.gsfc.nasa.gov/4720/">
            Moon color and elevation from NASA SVS
          </a>
        )}
        {body === "earth" && (
          <>
            <a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/">
              NASA Earth surface
            </a>
            <a href="https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/">
              NASA cloud composite
            </a>
            <a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/">
              NASA night lights
            </a>
          </>
        )}
      </p>
    </>
  );
}
