import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import photos from "./solar-photos.json";
import moonGallery from "./moon-selected-photos.json";

import MarsMissionCatalog from "./mars/MarsMissionCatalog";
import InnerPlanetMissionCatalog from "./InnerPlanetMissionCatalog";
import MissionMilestoneCatalog from "./MissionMilestoneCatalog";
import type { InnerPlanetId, InnerPlanetSite } from "./innerPlanetMissions";
import { marsPhoto } from "./mars/marsMissions";
import SaturnMissionCatalog, { SaturnImage } from "./saturn/SaturnMissionCatalog";
import SaturnMoonCatalog, { SaturnAllMoons } from "./saturn/SaturnMoonCatalog";
import { saturnElementsSource, saturnPhysicalSource } from "./saturn/saturnMissions";
import { isSaturnMoonId, saturnMoonModelSource, saturnMoonOffset, saturnMoonProfiles, saturnMoonRecord, saturnMoonSource } from "../scene/bodies/saturnSystem";
import type { SaturnMoonId } from "../scene/bodies/saturnSystem";
import JupiterMissionCatalog from "./jupiter/JupiterMissionCatalog";
import JupiterMoonCatalog, { AllMoonsToggle } from "./jupiter/JupiterMoonCatalog";
import { galileanMoonImages, jupiterElementsSource, jupiterPhysicalSource } from "./jupiter/jupiterMissions";
import { galileanMoons, isJupiterMoonId, jupiterMoonEscape, jupiterMoonGravity, jupiterMoonOffset, jupiterMoonOrbitSpeed, jupiterMoonRange, jupiterMoonRecord } from "../scene/bodies/jupiterSystem";
import { EARTH_RADIUS_KM } from "../scene/skyGeometry";
import type { JupiterMoonId } from "../scene/bodies/jupiterSystem";
import { isMarsMoonId, marsMoonEscape, marsMoonGravity, marsMoonIds, marsMoonOffset, marsMoonOrbitSpeed, marsMoonRange, marsMoons } from "../scene/bodies/marsSystem";
import type { MarsMoonId } from "../scene/bodies/marsSystem";
import type { GiantPlanetFlight } from "./giantPlanetTracks";
import type { MarsFlight } from "./mars/marsTracks";
import type { MarsOverlay } from "../scene/bodies/MarsObjects";
import { isPlanetId, planetFactsSource, planets } from "../scene/bodies/planets";
import type { PlanetId } from "../scene/bodies/planets";
import PlanetCloseups, { CloseupViewer, closeupDirectory } from "./PlanetCloseups";
import MissionImage from "./MissionImage";
import LunarMissionCatalog from "./lunar/LunarMissionCatalog";
import type { LunarMission } from "./lunar/lunarMissions";
import type { LunarHistory } from "./lunar/LunarHistory";
import { sceneColors } from "../scene/sceneColors";

export type BodyId = "earth" | "moon" | "sun" | PlanetId | MarsMoonId | JupiterMoonId | SaturnMoonId;
type EpicArchivePhoto = (typeof photos.earth)[number];
export type EarthPhoto = Omit<EpicArchivePhoto, "epic"> & {
  epic?: EpicArchivePhoto["epic"];
  iss?: import("../telescopes/issPhotos").IssCapture;
};
export type MoonPhoto = (typeof photos.moon)[number];
type Photo = EarthPhoto | (typeof photos.sun)[number] | MoonPhoto;

const bodyNames = { earth: "Earth (Terra)", moon: "Moon (Luna)", sun: "Sun (Sol)" } as const;
const marsOrbitDistance = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const marsSurfaceGravity = new Intl.NumberFormat("en-US", { minimumFractionDigits: 5, maximumFractionDigits: 5 });
export function bodyName(id: BodyId) {
  return isPlanetId(id) ? planets[id].name : isMarsMoonId(id) ? marsMoons[id].name : isJupiterMoonId(id) ? jupiterMoonRecord(id).name : isSaturnMoonId(id) ? saturnMoonRecord(id).name : bodyNames[id];
}
function FactValue({ label, value, alternate }: {
  label: string;
  value: string;
  alternate: string;
}) {
  const [converted, setConverted] = useState(false);
  const current = converted ? alternate : value;
  const next = converted ? value : alternate;

  return (
    <button
      type="button"
      className="fact-conversion"
      aria-label={`${label}: ${current}. Switch to ${next}`}
      title={`Switch to ${next}`}
      onClick={() => setConverted(!converted)}
    >
      {current}
    </button>
  );
}

function DistanceFact({ label, kilometers, fractionDigits }: { label: string; kilometers: number; fractionDigits?: number }) {
  const format = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: fractionDigits ?? (Number.isInteger(kilometers) ? 0 : 1),
  });
  return (
    <FactValue
      label={label}
      value={`${format.format(kilometers)} km`}
      alternate={`${format.format(kilometers / 1.609344)} mi`}
    />
  );
}

const missions = {
  earth: {
    kind: "Planet",
    description:
      "Earth is the largest of the four rocky planets in our solar system.",
    facts: [
      ["Equatorial diameter", 12756],
      ["Day", "About 24 hours"],
      ["Year", "About 365.25 days"],
      ["Ocean coverage", "About 71%"],
      ["Atmosphere", "About 78% nitrogen, 21% oxygen"],
      ["Mean distance from Sun", 149597871],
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
      ["Mean radius", 1737.4],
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
      ["Mean radius", 695700],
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
  const centroid = photo.epic?.centroid;
  const earthCoordinate = (value: number, positive: string, negative: string) =>
    Math.abs(value).toFixed(2) + "° " + (value < 0 ? negative : positive);
  const credit = photo.iss ? "NASA/JSC Crew Earth Observations" : "NASA EPIC / NOAA DSCOVR";
  return (
    <>
      <figure>
        <MissionImage src={asset(photo.file)} alt={photo.alt} title={photo.title} caption={credit} />
        <figcaption>{credit}</figcaption>
      </figure>
      <p>
        {photo.iss
          ? photo.iss.center
            ? "The replay starts at the archived ISS position and aims toward the approximate photo location."
            : "The replay starts at the archived ISS position and points toward the ground directly below it."
          : "The camera is at DSCOVR's published location for this image, looking toward Earth."}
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
            <dd><DistanceFact label="Range from Earth" kilometers={Math.hypot(...photo.position)} /></dd>
          </div>
          {photo.epic && centroid && <>
            <div><dt>Instrument</dt><dd>Earth Polychromatic Imaging Camera (EPIC)</dd></div>
            <div><dt>Image center</dt><dd>{earthCoordinate(centroid[0], "N", "S")} / {earthCoordinate(centroid[1], "E", "W")}</dd></div>
            <div><dt>Product</dt><dd>Natural color</dd></div>
            <div><dt>NASA archive ID</dt><dd>{photo.epic.archiveId}</dd></div>
          </>}
          {photo.iss && <>
            <div><dt>ISS altitude</dt><dd>{photo.iss.altitude} km</dd></div>
            <div><dt>Point below ISS (lat, lon)</dt><dd>{photo.iss.nadir.join(", ")}°</dd></div>
            <div><dt>Photo center (lat, lon)</dt><dd>{photo.iss.center ? photo.iss.center.join(", ") + "° (approximate)" : "Unavailable"}</dd></div>
          </>}
          <div>
            <dt>Position frame</dt>
            <dd>Earth-centered J2000</dd>
          </div>
        </dl>
      </details>
      <div className="sources">
        <a href={photo.source}>Official image</a>
        {!photo.iss && <a href="https://epic.gsfc.nasa.gov/about/api">EPIC metadata</a>}
      </div>
    </>
  );
}

export function LunarPhoto({ photo }: { photo: MoonPhoto }) {
  return (
    <>
      <figure>
        <MissionImage src={asset(photo.file)} alt={photo.alt} title={photo.title} caption={photo.credit} />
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
  onSelectBody,
  onMarsFocus,
  onHuygensSite,
  onInnerPlanetSite,
  onMarsFlight,
  onGiantPlanetFlight,
  showAllSaturnMoons,
  onToggleAllSaturnMoons,
  showAllJupiterMoons,
  onToggleAllJupiterMoons,
  onEarthPhoto,
  onMoonPhoto,
  lunarHistory,
  onLunarHistory,
  lunarPlaying,
  onToggleLunarPlayback,
  selectedLunarMission,
  onSelectLunarMission,
  initialPhotoId,
  date,
}: {
  body: BodyId;
  heading: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onInspect: () => void;
  onSelectBody: (body: BodyId) => void;
  onMarsFocus: (overlay: MarsOverlay) => void;
  onHuygensSite: () => void;
  onInnerPlanetSite: (body: InnerPlanetId, site: InnerPlanetSite) => void;
  onMarsFlight: (flight: MarsFlight) => void;
  onGiantPlanetFlight: (flight: GiantPlanetFlight) => void;
  showAllSaturnMoons: boolean;
  onToggleAllSaturnMoons: () => void;
  showAllJupiterMoons: boolean;
  onToggleAllJupiterMoons: () => void;
  onEarthPhoto: (photo: EarthPhoto) => void;
  onMoonPhoto: (photo: MoonPhoto) => void;
  lunarHistory: LunarHistory | null;
  onLunarHistory: (view: LunarHistory, refit?: boolean, play?: boolean) => void;
  lunarPlaying: boolean;
  onToggleLunarPlayback: () => void;
  selectedLunarMission: LunarMission | null;
  initialPhotoId?: string;
  onSelectLunarMission: (mission: LunarMission | null) => void;
  date: Date;
}) {
  const [selected, setSelected] = useState<Photo | null>(() =>
    body === "sun" ? photos.sun.find(photo => photo.file === initialPhotoId) ?? null : null,
  );
  const [selectedMoonImage, setSelectedMoonImage] = useState(() =>
    body === "moon" ? moonGallery.find(photo => photo.id === initialPhotoId) ?? null : null,
  );
  const [visiblePhotos, setVisiblePhotos] = useState(6);
  const linkedPhoto = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    linkedPhoto.current?.scrollIntoView({ block: "nearest" });
  }, [initialPhotoId]);
  const parent = body === "moon" ? "earth" : isMarsMoonId(body) ? "mars" : isJupiterMoonId(body) ? "jupiter" : isSaturnMoonId(body) ? "saturn" : null;
  const moonNavigation = parent && (
    <nav className="moon-mission-back back" aria-label="Moon mission navigation">
      <button type="button" className="quiet" onClick={() => onSelectBody(parent)}>Back to {bodyName(parent)}</button>
      <button type="button" className="quiet" onClick={onBack}>Back to missions</button>
    </nav>
  );
  if (isSaturnMoonId(body)) {
    const moon = saturnMoonRecord(body);
    const profile = saturnMoonProfiles[body];
    const hours = (moon.periodDays * 24).toLocaleString("en-US", { maximumFractionDigits: 2 });
    const days = moon.periodDays.toLocaleString("en-US", { maximumFractionDigits: 3 });
    const surfaceGravity = jupiterMoonGravity(moon)!;
    const escape = jupiterMoonEscape(moon)!;
    const orbitSpeed = Math.sqrt(37931206.2 / moon.orbitKm);
    const range = jupiterMoonRange(moon);
    const viewedKm = saturnMoonOffset(body, date).length() * EARTH_RADIUS_KM;
    const gravity = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    const speed = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const density = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 4 });
    return (
      <>
        {moonNavigation}
        <p className="eyebrow">Saturn moon</p>
        <h1 ref={heading} tabIndex={-1} style={{ color: profile.color }}>{moon.name}</h1>
        <p>{profile.summary}</p>
        <button type="button" className="quiet" onClick={onInspect}>Inspect {moon.name}</button>
        <SaturnAllMoons pressed={showAllSaturnMoons} onToggle={onToggleAllSaturnMoons} />
        <details open>
          <summary>Facts</summary>
          <dl>
            <div><dt>Mean radius</dt><dd><DistanceFact label="Mean radius" kilometers={moon.radiusKm!} /></dd></div>
            <div><dt>Surface gravity</dt><dd><FactValue label="Surface gravity" value={gravity.format(surfaceGravity) + " m/s²"} alternate={gravity.format(surfaceGravity / 9.8) + "× Earth"} /></dd></div>
            <div><dt>Mean density</dt><dd><FactValue label="Mean density" value={density.format(moon.densityGcm3!) + " g/cm³"} alternate={density.format(moon.densityGcm3!) + "× water"} /></dd></div>
            <div><dt>Escape speed</dt><dd><FactValue label="Escape speed" value={speed.format(escape) + " km/s"} alternate={speed.format(escape * 3600 / 1.609344) + " mph"} /></dd></div>
            <div><dt>Distance in this view</dt><dd><DistanceFact label="Distance in this view" kilometers={viewedKm} /></dd></div>
            <div><dt>Closest to Saturn</dt><dd><DistanceFact label="Closest to Saturn" kilometers={range.closestKm} /></dd></div>
            <div><dt>Mean distance from Saturn</dt><dd><DistanceFact label="Mean distance from Saturn" kilometers={moon.orbitKm} /></dd></div>
            <div><dt>Farthest from Saturn</dt><dd><DistanceFact label="Farthest from Saturn" kilometers={range.farthestKm} /></dd></div>
            <div><dt>Orbital period</dt><dd><FactValue label="Orbital period" value={days + " days"} alternate={hours + " hours"} /></dd></div>
            <div><dt>Mean orbital speed</dt><dd><FactValue label="Mean orbital speed" value={speed.format(orbitSpeed) + " km/s"} alternate={speed.format(orbitSpeed * 3600 / 1.609344) + " mph"} /></dd></div>
            <div><dt>Eccentricity</dt><dd>{moon.eccentricity}</dd></div>
            <div><dt>Inclination</dt><dd>{moon.inclination}°{moon.pole ? " to the local Laplace plane" : " to the ecliptic"}</dd></div>
          </dl>
          <p className="muted">Closest and farthest use the mean orbit and eccentricity. Surface gravity and escape speed use the JPL GM and mean radius. Mean orbital speed treats the path as a circle. Distance in this view follows the clock from approximate JPL mean elements at the published JPL epoch.</p>
          <p className="sources">
            <a href={saturnMoonSource(body)}>NASA moon page</a>
            <a href={saturnMoonModelSource(body)}>NASA 3D model</a>
            <a href={saturnElementsSource}>JPL orbital elements</a>
            <a href={saturnPhysicalSource}>JPL physical parameters</a>
          </p>
        </details>
        <SaturnImage image={body} />
        {body === "enceladus" && <p className="muted">The pale jets in the close-up view illustrate water vapor and ice escaping from the south polar tiger stripes. Cassini flew through the plume and sampled material from the ocean below.</p>}
        <SaturnMissionCatalog moon={body} initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} onHuygensSite={onHuygensSite} />
      </>
    );
  }
  if (isJupiterMoonId(body)) {
    const moon = jupiterMoonRecord(body);
    const profile = galileanMoons[body];
    const hours = (moon.periodDays * 24).toLocaleString("en-US", { maximumFractionDigits: 2 });
    const days = moon.periodDays.toLocaleString("en-US", { maximumFractionDigits: 3 });
    const surfaceGravity = jupiterMoonGravity(moon)!;
    const escape = jupiterMoonEscape(moon)!;
    const orbitSpeed = jupiterMoonOrbitSpeed(moon);
    const range = jupiterMoonRange(moon);
    const viewedKm = jupiterMoonOffset(body, date).length() * EARTH_RADIUS_KM;
    const gravity = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    const speed = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const density = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 4 });
    return (
      <>
        {moonNavigation}
        <p className="eyebrow">Jupiter moon</p>
        <h1 ref={heading} tabIndex={-1} style={{ color: profile.color }}>{moon.name}</h1>
        <p>{profile.summary}</p>
        <p>{profile.visits}</p>
        <button type="button" className="quiet" onClick={onInspect}>Inspect {moon.name}</button>
        <AllMoonsToggle pressed={showAllJupiterMoons} onToggle={onToggleAllJupiterMoons} />
        <details open>
          <summary>Facts</summary>
          <dl>
            <div><dt>Mean radius</dt><dd><DistanceFact label="Mean radius" kilometers={moon.radiusKm!} /></dd></div>
            <div><dt>Surface gravity</dt><dd><FactValue label="Surface gravity" value={gravity.format(surfaceGravity) + " m/s²"} alternate={gravity.format(surfaceGravity / 9.8) + "× Earth"} /></dd></div>
            <div><dt>Mean density</dt><dd><FactValue label="Mean density" value={density.format(moon.densityGcm3!) + " g/cm³"} alternate={density.format(moon.densityGcm3!) + "× water"} /></dd></div>
            <div><dt>Escape speed</dt><dd><FactValue label="Escape speed" value={speed.format(escape) + " km/s"} alternate={speed.format(escape * 3600 / 1.609344) + " mph"} /></dd></div>
            <div><dt>Distance in this view</dt><dd><DistanceFact label="Distance in this view" kilometers={viewedKm} /></dd></div>
            <div><dt>Closest to Jupiter</dt><dd><DistanceFact label="Closest to Jupiter" kilometers={range.closestKm} /></dd></div>
            <div><dt>Mean distance from Jupiter</dt><dd><DistanceFact label="Mean distance from Jupiter" kilometers={moon.orbitKm} /></dd></div>
            <div><dt>Farthest from Jupiter</dt><dd><DistanceFact label="Farthest from Jupiter" kilometers={range.farthestKm} /></dd></div>
            <div><dt>Orbital period</dt><dd><FactValue label="Orbital period" value={days + " days"} alternate={hours + " hours"} /></dd></div>
            <div><dt>Mean orbital speed</dt><dd><FactValue label="Mean orbital speed" value={speed.format(orbitSpeed) + " km/s"} alternate={speed.format(orbitSpeed * 3600 / 1.609344) + " mph"} /></dd></div>
            <div><dt>Eccentricity</dt><dd>{moon.eccentricity}</dd></div>
            <div><dt>Inclination</dt><dd>{moon.inclination}° to the local Laplace plane</dd></div>
          </dl>
          <p className="muted">Closest and farthest use the mean orbit and eccentricity. Surface gravity and escape speed use the JPL GM and mean radius. Mean orbital speed treats the path as a circle. Distance in this view follows the clock from approximate JPL mean elements at the 2000-01-01.5 TDB epoch. It is not a Horizons ephemeris.</p>
          <p className="sources">
            <a href={profile.source}>NASA moon page</a>
            <a href={profile.model}>NASA 3D model</a>
            <a href={jupiterElementsSource}>JPL orbital elements</a>
            <a href={jupiterPhysicalSource}>JPL physical parameters</a>
          </p>
        </details>
        <MissionImage src={import.meta.env.BASE_URL + "jupiter/" + body + ".webp"} title={galileanMoonImages[body].title}
          alt={galileanMoonImages[body].alt} caption={<>
            <p>{galileanMoonImages[body].caption}</p>
            <span>{galileanMoonImages[body].credit} </span>
            <a href={galileanMoonImages[body].source}>Official image source</a>
          </>} />
        <JupiterMissionCatalog moon={body} onFlight={onGiantPlanetFlight} />
      </>
    );
  }
  if (isMarsMoonId(body)) {
    const moon = marsMoons[body];
    const source = "https://science.nasa.gov/photojournal/" + moon.article + "/";
    const hours = (moon.periodDays * 24).toLocaleString("en-US", { maximumFractionDigits: 2 });
    const days = moon.periodDays.toLocaleString("en-US", { maximumFractionDigits: 3 });
    const surfaceGravity = marsMoonGravity(moon);
    const escape = marsMoonEscape(moon);
    const orbitSpeed = marsMoonOrbitSpeed(moon);
    const range = marsMoonRange(moon);
    const viewedKm = marsMoonOffset(body, date).length() * EARTH_RADIUS_KM;
    const gravity = new Intl.NumberFormat("en-US", { minimumFractionDigits: 5, maximumFractionDigits: 5 });
    const compared = new Intl.NumberFormat("en-US", { minimumFractionDigits: 6, maximumFractionDigits: 6 });
    const speed = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const escapeSpeed = new Intl.NumberFormat("en-US", { minimumFractionDigits: 5, maximumFractionDigits: 5 });
    const density = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 4 });
    return (
      <>
        {moonNavigation}
        <p className="eyebrow">Mars moon</p>
        <h1 ref={heading} tabIndex={-1} style={{ color: moon.color }}>{moon.name}</h1>
        <p>{moon.summary}</p>
        <button type="button" className="quiet" onClick={onInspect}>Inspect {moon.name}</button>
        <details open>
          <summary>Facts</summary>
          <dl>
            <div><dt>Mean radius</dt><dd><DistanceFact label="Mean radius" kilometers={moon.radiusKm} fractionDigits={2} /></dd></div>
            <div><dt>Surface gravity</dt><dd><FactValue label="Surface gravity" value={gravity.format(surfaceGravity) + " m/s²"} alternate={compared.format(surfaceGravity / 9.8) + "× Earth"} /></dd></div>
            <div><dt>Mean density</dt><dd><FactValue label="Mean density" value={density.format(moon.densityGcm3) + " g/cm³"} alternate={density.format(moon.densityGcm3) + "× water"} /></dd></div>
            <div><dt>Escape speed</dt><dd><FactValue label="Escape speed" value={escapeSpeed.format(escape) + " km/s"} alternate={speed.format(escape * 3600 / 1.609344) + " mph"} /></dd></div>
            <div><dt>Distance in this view</dt><dd><DistanceFact label="Distance in this view" kilometers={viewedKm} /></dd></div>
            <div><dt>Closest to Mars</dt><dd><DistanceFact label="Closest to Mars" kilometers={range.closestKm} /></dd></div>
            <div><dt>Mean distance from Mars</dt><dd><DistanceFact label="Mean distance from Mars" kilometers={moon.orbitKm} /></dd></div>
            <div><dt>Farthest from Mars</dt><dd><DistanceFact label="Farthest from Mars" kilometers={range.farthestKm} /></dd></div>
            <div><dt>Orbital period</dt><dd><FactValue label="Orbital period" value={days + " days"} alternate={hours + " hours"} /></dd></div>
            <div><dt>Mean orbital speed</dt><dd><FactValue label="Mean orbital speed" value={speed.format(orbitSpeed) + " km/s"} alternate={speed.format(orbitSpeed * 3600 / 1.609344) + " mph"} /></dd></div>
            <div><dt>Eccentricity</dt><dd>{moon.eccentricity}</dd></div>
            <div><dt>Inclination</dt><dd>{moon.inclination}° to the local Laplace plane</dd></div>
          </dl>
          <p className="muted">Closest and farthest use the mean orbit and eccentricity. Surface gravity and escape speed use the JPL GM and mean radius. Mean orbital speed treats the path as a circle. Distance in this view follows the clock from approximate JPL mean elements at the 2000-01-01.5 TDB epoch. It is not a Horizons ephemeris.</p>
          <p className="sources">
            <a href={moon.source}>NASA moon page</a>
            <a href={"https://science.nasa.gov/resource/" + body + "-mars-moon-3d-model/"}>NASA 3D model</a>
            <a href="https://ssd.jpl.nasa.gov/sats/elem/">JPL orbital elements</a>
            <a href="https://ssd.jpl.nasa.gov/sats/phys_par/">JPL physical parameters</a>
          </p>
        </details>
        <MissionMilestoneCatalog body={body} initialSelection={initialPhotoId} />
        <MissionImage src={marsPhoto(body)} title={moon.name + " from Mars orbit"} alt={moon.name}
          caption={<>
            <p>{moon.name} from Mars orbit</p>
            <span>NASA/JPL-Caltech/University of Arizona </span>
            <a href={source}>Official image source</a>
          </>} />
      </>
    );
  }
  if (isPlanetId(body)) {
    const planet = planets[body];
    const days = planet.period.toLocaleString("en-US") + " Earth days";
    const years = (planet.period / 365.25).toLocaleString("en-US", {
      maximumFractionDigits: planet.period < 365.25 ? 2 : 1,
    }) + " Earth years";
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
              <dd><DistanceFact key={body} label="Equatorial radius" kilometers={planet.km} /></dd>
            </div>
            <div>
              <dt>Orbital period</dt>
              <dd>
                <FactValue
                  key={body}
                  label="Orbital period"
                  value={planet.period < 1000 ? days : years}
                  alternate={planet.period < 1000 ? years : days}
                />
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
            {body === "mars" && <a href="https://pds-geosciences.wustl.edu/missions/mgs/megdr.html">Mars surface relief from the MOLA Science Team</a>}
          </p>
        </details>
        {body === "mars" && (
          <>
            <h2 className="mission-subheading">Moons</h2>
            {marsMoonIds.map(id => (
              <button key={id} type="button" className="mission" style={{ color: marsMoons[id].color }} onClick={() => onSelectBody(id)}>
                <span className="mission-dot" aria-hidden="true" />
                <span><strong>{marsMoons[id].name}</strong><small>Mars moon · {marsOrbitDistance.format(marsMoons[id].orbitKm)} km from Mars · {marsSurfaceGravity.format(marsMoonGravity(marsMoons[id]))} m/s²</small></span>
              </button>
            ))}
            <MarsMissionCatalog onFocus={onMarsFocus} onFlight={onMarsFlight} initialSelection={initialPhotoId} />
          </>
        )}
        {(body === "mercury" || body === "venus") && (
          <InnerPlanetMissionCatalog body={body} initialSelection={initialPhotoId} onViewSite={onInnerPlanetSite} />
        )}
        {body === "saturn" && (
          <>
            <SaturnMoonCatalog onSelect={onSelectBody} showAllMoons={showAllSaturnMoons} onToggleAllMoons={onToggleAllSaturnMoons} />
            <SaturnMissionCatalog initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} onHuygensSite={onHuygensSite} />
          </>
        )}
        {body === "jupiter" && (
          <>
            <JupiterMoonCatalog onSelect={onSelectBody} showAllMoons={showAllJupiterMoons} onToggleAllMoons={onToggleAllJupiterMoons} />
            <JupiterMissionCatalog initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} />
          </>
        )}
        <MissionMilestoneCatalog body={body} initialSelection={initialPhotoId} />
        <PlanetCloseups body={body} initialPhotoId={initialPhotoId} />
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
          <span>Textures resized and compressed for SkyFrame Observatory.</span>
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
  const bodyPhotos = photos[body] as Photo[];
  const gallery = body === "moon" ? moonGallery : [];
  return (
    <>
      {moonNavigation ?? (
        <button className="quiet back" onClick={onBack}>
          All missions
        </button>
      )}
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
            <div key={`${body}-${label}`}>
              <dt>{label}</dt>
              <dd>
                {typeof value === "number"
                  ? <DistanceFact label={label} kilometers={value} />
                  : value}
              </dd>
            </div>
          ))}
        </dl>
        <p>
          <a href={mission.factsSource}>NASA facts</a>
        </p>
      </details>
      {body === "earth" && (
        <>
          <h2 className="mission-subheading">Moons</h2>
          <button type="button" className="mission" style={{ color: sceneColors.moon }} onClick={() => onSelectBody("moon")}>
            <span className="mission-dot" aria-hidden="true" />
            <span><strong>{bodyName("moon")}</strong><small>Natural satellite</small></span>
          </button>
        </>
      )}
      {body === "moon" && (
        <LunarMissionCatalog history={lunarHistory} onView={onLunarHistory}
          selected={selectedLunarMission} onSelect={onSelectLunarMission}
          playing={lunarPlaying} onTogglePlayback={onToggleLunarPlayback} />
      )}
      {(body !== "moon" || !selectedLunarMission) && (
        <>
          <MissionMilestoneCatalog body={body} initialSelection={initialPhotoId} />
          <h2 className="mission-subheading">{body === "earth" ? "Full-disc Earth replays" : "Selected photos"}</h2>
          <div className="featured-list">
            {bodyPhotos.slice(0, visiblePhotos).map((photo) => (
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
                <img src={asset("thumb" in photo ? photo.thumb : photo.file)} alt="" loading="lazy" />
                <span>
                  <strong>{photo.title}</strong>
                  <small>{photoTime(photo.date)}</small>
                  {("position" in photo || "footprints" in photo) && (
                    <small>Replay spacecraft viewpoint</small>
                  )}
                </span>
              </button>
            ))}
            {gallery.slice(0, Math.max(0, visiblePhotos - bodyPhotos.length)).map(photo => (
              <button key={photo.id} type="button" className="featured" aria-haspopup="dialog"
                onClick={() => setSelectedMoonImage(photo)}>
                <img src={closeupDirectory + photo.id + "-thumb.webp"} alt="" loading="lazy" />
                <span><strong>{photo.title}</strong><small>{photo.mission} / {photo.date}</small></span>
              </button>
            ))}
          </div>
          {visiblePhotos < bodyPhotos.length + gallery.length && (
            <button type="button" className="quiet gallery-more" aria-label={body === "earth" ? "Load more Earth replays" : undefined} onClick={() => setVisiblePhotos(count => count + 6)}>Load More</button>
          )}
          {selectedMoonImage && <CloseupViewer photo={selectedMoonImage} onClose={() => setSelectedMoonImage(null)} />}
          {selected && (
            <figure ref={initialPhotoId === selected.file ? linkedPhoto : undefined}>
              <MissionImage src={asset(selected.file)} alt={selected.alt} title={selected.title}
                caption={"credit" in selected ? selected.credit : mission.credit} />
              <figcaption>
                {"credit" in selected ? selected.credit : mission.credit}
                {"wavelength" in selected && " · " + selected.wavelength}
                {" · "}
                <a href={selected.source}>Official image</a>
              </figcaption>
            </figure>
          )}
          {body === "earth" && <PlanetCloseups body="earth" initialPhotoId={initialPhotoId} />}
          <p className="sources">
            <a href={mission.archive}>Browse the official image archive</a>
            {body === "sun" && (
              <>
                <a href="https://www.solarsystemscope.com/textures/">
                  Illustrative solar texture by Solar System Scope, compressed for
                  SkyFrame Observatory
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
      )}
    </>
  );
}
