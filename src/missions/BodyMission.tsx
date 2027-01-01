import { useState } from "react";
import type { ReactNode, RefObject } from "react";
import DrawerBack from "../ui/DrawerBack";
import GalleryMore, { galleryInitial } from "../ui/GalleryMore";
import photos from "./solar-photos.json";
import moonGallery from "./moon-selected-photos.json";

import MarsMissionCatalog from "./mars/MarsMissionCatalog";
import InnerPlanetMissionCatalog from "./InnerPlanetMissionCatalog";
import MissionMilestoneCatalog from "./MissionMilestoneCatalog";
import type { InnerPlanetId, InnerPlanetSite } from "./innerPlanetMissions";
import { marsMissions, marsPhoto } from "./mars/marsMissions";
import type { MarsTrackId } from "./mars/marsTracks";
import { isRingPlanet, neptuneArcSource, ringSources, saturnRingSource, uranusMoonFactSource } from "../scene/bodies/planetRings";
import type { RingPlanet } from "../scene/bodies/planetRings";
import PlutoMissionCatalog from "./pluto/PlutoMissionCatalog";
import PlutoMoonCatalog from "./pluto/PlutoMoonCatalog";
import { plutoMoonPhotos } from "./pluto/plutoMissions";
import { isPlutoMoonId, plutoMoonOffset, plutoMoonOrbitSpeed, plutoMoonProfiles, plutoMoonRecord, plutoSmallMoonDimensions } from "../scene/bodies/plutoSystem";
import type { PlutoMoonId } from "../scene/bodies/plutoSystem";
import NeptuneMissionCatalog from "./neptune/NeptuneMissionCatalog";
import NeptuneMoonCatalog, { NeptuneAllMoons } from "./neptune/NeptuneMoonCatalog";
import { neptuneMoonPhotos } from "./neptune/neptuneMissions";
import { EncounterImage } from "./OuterSystemMissionCatalog";
import { isNeptuneMoonId, neptuneMoonOffset, neptuneMoonProfiles, neptuneMoonRecord } from "../scene/bodies/neptuneSystem";
import type { NeptuneMoonId } from "../scene/bodies/neptuneSystem";
import UranusMissionCatalog, { UranusImage } from "./uranus/UranusMissionCatalog";
import UranusMoonCatalog, { UranusAllMoons } from "./uranus/UranusMoonCatalog";
import { uranusMoonPhotos } from "./uranus/uranusMissions";
import { isUranusMoonId, uranusMoonOffset, uranusMoonProfiles, uranusMoonRadiusKm, uranusMoonRecord } from "../scene/bodies/uranusSystem";
import type { UranusMoonId } from "../scene/bodies/uranusSystem";
import SaturnMissionCatalog, { SaturnImage } from "./saturn/SaturnMissionCatalog";
import SaturnMoonCatalog, { SaturnAllMoons } from "./saturn/SaturnMoonCatalog";
import { saturnElementsSource, saturnPhysicalSource } from "./saturn/saturnMissions";
import { isSaturnMoonId, saturnMoonModelSource, saturnMoonOffset, saturnMoonProfiles, saturnMoonRecord, saturnMoonSource } from "../scene/bodies/saturnSystem";
import type { SaturnMoonId } from "../scene/bodies/saturnSystem";
import JupiterMissionCatalog from "./jupiter/JupiterMissionCatalog";
import JupiterMoonCatalog, { AllMoonsToggle, MoonOrbitControls } from "./jupiter/JupiterMoonCatalog";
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
import AtmosphereNotes from "./AtmosphereNotes";
import MissionMedia from "./MissionMedia";
import { bodyClips } from "./missionAudioCatalog";
import MissionImage from "./MissionImage";
import { oceanWorldNotes } from "./oceanWorlds";
import LunarMissionCatalog from "./lunar/LunarMissionCatalog";
import type { CraftId } from "./craftModels";
import type { LunarMission } from "./lunar/lunarMissions";
import type { LunarHistory } from "./lunar/LunarHistory";
import EarthMissionCatalog from "./earth/EarthMissionCatalog";
import type { EarthObservationPhoto } from "./earth/earthPhotos";
import { sceneColors } from "../scene/sceneColors";
import { poleFieldNote } from "../scene/bodies/magneticFields";

export type BodyId = "earth" | "moon" | "sun" | PlanetId | MarsMoonId | JupiterMoonId | SaturnMoonId | UranusMoonId | NeptuneMoonId | PlutoMoonId;
type EpicArchivePhoto = (typeof photos.earth)[number];
export type EarthPhoto = Omit<EpicArchivePhoto, "epic"> & {
  epic?: EpicArchivePhoto["epic"];
  iss?: import("../telescopes/issPhotos").IssCapture;
};
export type MoonPhoto = (typeof photos.moon)[number];
type SunPhoto = (typeof photos.sun)[number];
type Photo = EarthPhoto | SunPhoto | MoonPhoto;

const bodyNames = { earth: "Earth (Terra)", moon: "Moon (Luna)", sun: "Sun (Sol)" } as const;
const marsOrbitDistance = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const marsSurfaceGravity = new Intl.NumberFormat("en-US", { minimumFractionDigits: 5, maximumFractionDigits: 5 });
export function bodyName(id: BodyId) {
  return isPlanetId(id) ? planets[id].name : isMarsMoonId(id) ? marsMoons[id].name : isJupiterMoonId(id) ? jupiterMoonRecord(id).name : isSaturnMoonId(id) ? saturnMoonRecord(id).name : isUranusMoonId(id) ? uranusMoonRecord(id).name : isNeptuneMoonId(id) ? neptuneMoonRecord(id).name : isPlutoMoonId(id) ? plutoMoonRecord(id).name : bodyNames[id];
}

function PoleFieldToggle({ body, pressed, onToggle }: {
  body: BodyId;
  pressed: boolean;
  onToggle: () => void;
}) {
  if (body === "sun") return null;
  return (
    <>
      <button type="button" className="quiet all-moons-toggle" aria-pressed={pressed} onClick={onToggle}>
        {pressed ? "Hide poles and magnetic field" : "Show poles and magnetic field"}
      </button>
      {pressed && <p className="muted">{poleFieldNote(body)}</p>}
    </>
  );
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
      ["Mean density", "About 3.34 g/cm³"],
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
      ["Star type", "G2 V main-sequence star"],
      ["Age", "About 4.6 billion years"],
      ["Visible surface temperature", "About 5,500 °C / 10,000 °F"],
      ["Core temperature", "About 15 million °C / 27 million °F"],
      ["Rotation at equator", "About 25 Earth days"],
      ["Rotation at poles", "About 36 Earth days"],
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
  return date.includes("T") ? date.slice(0, 19).replace("T", " ") + " UTC" : date;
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
            ? "The replay starts at the archived ISS position and aims toward the approximate photo location. Display mode is a framed image along the sightline."
            : "The replay starts at the archived ISS position and points toward the ground directly below it. Display mode is a framed image along the sightline."
          : "The camera is at DSCOVR's published location for this image, looking toward Earth. Full-disk EPIC views use the recorded spacecraft position rather than a surface footprint."}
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
          <div>
            <dt>Display mode</dt>
            <dd>{photo.iss ? "Image frame along the reconstructed sightline" : "Full-disk view from the recorded spacecraft position"}</dd>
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
        Display mode is a surface footprint outline: the white outline shows the
        original LROC observation area on the Moon. The published photo is a crop
        within that footprint. Framed image overlays are used instead when a dated
        spacecraft photo is shown along a reconstructed sightline.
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
          <div>
            <dt>Display mode</dt>
            <dd>Surface footprint outline (LROC-scale area on the globe)</dd>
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
  showPoleField,
  onTogglePoleField,
  surfaceAtlas,
  onSelectBody,
  onMarsFocus,
  onHuygensSite,
  onInnerPlanetSite,
  onMercuryFlight,
  onMercuryPhoto,
  onVenusFlight,
  onVenusPhoto,
  onMarsFlight,
  onMarsPhoto,
  onJupiterPhoto,
  onGalileoProbeEntry,
  onSaturnPhoto,
  onCassiniFinaleEntry,
  onUranusPhoto,
  onNeptunePhoto,
  onPlutoPhoto,
  onGiantPlanetFlight,
  onInspectCraft,
  onSolarProbe,
  ringPlanet,
  onToggleRings,
  showSaturnRings,
  onToggleSaturnRings,
  showSaturnShepherds,
  onToggleSaturnShepherds,
  showUranusRingMoons,
  onToggleUranusRingMoons,
  showNeptuneArcs,
  onToggleNeptuneArcs,
  showAllNeptuneMoons,
  onToggleAllNeptuneMoons,
  showAllUranusMoons,
  onToggleAllUranusMoons,
  showAllSaturnMoons,
  onToggleAllSaturnMoons,
  showAllJupiterMoons,
  onToggleAllJupiterMoons,
  hideMoonOrbits,
  onToggleHideMoonOrbits,
  onEarthPhoto,
  onEarthObservationPhoto,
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
  showPoleField: boolean;
  onTogglePoleField: () => void;
  surfaceAtlas?: ReactNode;
  onSelectBody: (body: BodyId) => void;
  onMarsFocus: (overlay: MarsOverlay) => void;
  onHuygensSite: () => void;
  onInnerPlanetSite: (body: InnerPlanetId, site: InnerPlanetSite) => void;
  onMercuryFlight: (flight: import("./mercury/mercuryTracks").MercuryFlight) => void;
  onMercuryPhoto: (photo: import("./mercury/mercuryPhotos").MercuryPhoto) => void;
  onVenusFlight: (flight: import("./venus/venusTracks").VenusFlight) => void;
  onVenusPhoto: (photo: import("./venus/venusPhotos").VenusPhoto) => void;
  onMarsFlight: (flight: MarsFlight) => void;
  onMarsPhoto: (photo: import("./mars/marsPhotos").MarsPhoto) => void;
  onJupiterPhoto: (photo: import("./jupiter/jupiterPhotos").JupiterPhoto) => void;
  onGalileoProbeEntry: () => void;
  onSaturnPhoto: (photo: import("./saturn/saturnPhotos").SaturnPhoto) => void;
  onCassiniFinaleEntry: () => void;
  onUranusPhoto: (photo: import("./uranus/uranusPhotos").UranusPhoto) => void;
  onNeptunePhoto: (photo: import("./neptune/neptunePhotos").NeptunePhoto) => void;
  onPlutoPhoto: (photo: import("./pluto/plutoPhotos").PlutoPhoto) => void;
  onGiantPlanetFlight: (flight: GiantPlanetFlight) => void;
  onInspectCraft: (id: CraftId) => void;
  onSolarProbe: (id: "parker" | "solar-orbiter") => void;
  ringPlanet: RingPlanet | null;
  onToggleRings: (planet: RingPlanet) => void;
  showSaturnRings: boolean;
  onToggleSaturnRings: () => void;
  showSaturnShepherds: boolean;
  onToggleSaturnShepherds: () => void;
  showUranusRingMoons: boolean;
  onToggleUranusRingMoons: () => void;
  showNeptuneArcs: boolean;
  onToggleNeptuneArcs: () => void;
  showAllNeptuneMoons: boolean;
  onToggleAllNeptuneMoons: () => void;
  showAllUranusMoons: boolean;
  onToggleAllUranusMoons: () => void;
  showAllSaturnMoons: boolean;
  onToggleAllSaturnMoons: () => void;
  showAllJupiterMoons: boolean;
  onToggleAllJupiterMoons: () => void;
  hideMoonOrbits: boolean;
  onToggleHideMoonOrbits: () => void;
  onEarthPhoto: (photo: EarthPhoto) => void;
  onEarthObservationPhoto: (photo: EarthObservationPhoto) => void;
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
  const [selectedSunPhoto, setSelectedSunPhoto] = useState<SunPhoto | null>(() =>
    body === "sun" ? photos.sun.find(photo => photo.file === initialPhotoId) ?? null : null,
  );
  const [selectedMoonImage, setSelectedMoonImage] = useState(() =>
    body === "moon" ? moonGallery.find(photo => photo.id === initialPhotoId) ?? null : null,
  );
  const [visiblePhotos, setVisiblePhotos] = useState(galleryInitial);
  const replayMarsEncounter = (id: MarsTrackId) => {
    const mission = marsMissions.find(item => item.flight?.id === id);
    if (mission?.flight) onMarsFlight({ ...mission.flight, name: mission.name });
  };
  const parent = body === "moon" ? "earth" : isMarsMoonId(body) ? "mars" : isJupiterMoonId(body) ? "jupiter" : isSaturnMoonId(body) ? "saturn" : isUranusMoonId(body) ? "uranus" : isNeptuneMoonId(body) ? "neptune" : isPlutoMoonId(body) ? "pluto" : null;
  const ringSystem = isRingPlanet(body) ? body : parent && isRingPlanet(parent) ? parent : null;
  const saturnSystem = body === "saturn" || parent === "saturn";
  const ringToggle = ringSystem && (
    <>
      <button type="button" className="quiet all-moons-toggle" aria-pressed={ringPlanet === ringSystem}
        onClick={() => onToggleRings(ringSystem)}>Rings</button>
      <p className="muted">Show {bodyName(ringSystem)}’s rings in the scene. They start on while you explore this system. Narrow bands and brightness are exaggerated for visibility.
        {ringSystem === "uranus" ? " The view includes the faint dusty rings, including zeta, nu, and mu." : ""}
        {" "}<a href={ringSources[ringSystem]}>NASA ring data</a></p>
      {ringSystem === "uranus" && <>
        <button type="button" className="quiet all-moons-toggle" aria-pressed={showUranusRingMoons}
          onClick={onToggleUranusRingMoons}>Ring moons</button>
        <p className="muted">Show Cordelia and Ophelia, the moons that shepherd the epsilon ring, and Mab, which orbits in the mu ring. Their paths use JPL mean elements. Radii come from the NASA satellite fact sheet. The moons are small, so zoom in to see their disks. Hover a marker for the name. <a href={uranusMoonFactSource}>NASA moon sizes</a></p>
      </>}
      {ringSystem === "neptune" && <>
        <button type="button" className="quiet all-moons-toggle" aria-pressed={showNeptuneArcs}
          onClick={onToggleNeptuneArcs}>Ring arcs</button>
        <p className="muted">Show the Adams-ring arcs and Galatea, the moon whose gravity holds them in place. Arc radius and spacing come from NASA ring data. The arcs orbit at the Adams-ring rate from Neptune’s JPL mass. Liberté and Courage are drawn fainter because later observations found them faded. Narrow arcs are widened for visibility. <a href={neptuneArcSource}>NASA ring arcs</a></p>
      </>}
    </>
  );
  const saturnRingToggle = saturnSystem && (
    <>
      <button type="button" className="quiet all-moons-toggle" aria-pressed={showSaturnRings}
        onClick={onToggleSaturnRings}>Rings</button>
      <p className="muted">Show Saturn’s rings in the scene. They start on, including the usual planet view. <a href={saturnRingSource}>NASA ring data</a></p>
      <button type="button" className="quiet all-moons-toggle" aria-pressed={showSaturnShepherds}
        onClick={onToggleSaturnShepherds}>Shepherd moons</button>
      <p className="muted">Show Pan, Daphnis, Atlas, Prometheus, and Pandora. Pan keeps the Encke Gap open, Daphnis keeps the Keeler Gap open, Atlas rides the outer edge of the A ring, and Prometheus and Pandora shepherd the F ring. Paths use JPL mean elements. Radii come from JPL, except Daphnis at NASA’s 3.8 km. The moons are small, so zoom in to see their disks. Hover a marker for the name. <a href="https://ssd.jpl.nasa.gov/sats/phys_par/sep.html">JPL physical parameters</a></p>
    </>
  );
  const moonNavigation = parent && (
    <DrawerBack>
      <button type="button" className="quiet" onClick={() => onSelectBody(parent)}>← {bodyName(parent)}</button>
      <button type="button" className="quiet" onClick={onBack}>← Missions</button>
    </DrawerBack>
  );
  if (isPlutoMoonId(body)) {
    const moon = plutoMoonRecord(body);
    const profile = plutoMoonProfiles[body];
    const charon = body === "charon";
    const center = charon ? "Pluto" : "the Pluto–Charon barycenter";
    const range = jupiterMoonRange(moon);
    const surfaceGravity = jupiterMoonGravity(moon);
    const escape = jupiterMoonEscape(moon);
    const speed = plutoMoonOrbitSpeed(body);
    const format = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
    return (
      <>
        {moonNavigation}
        <p className="eyebrow">Pluto moon</p>
        <h1 ref={heading} tabIndex={-1} style={{ color: profile.color }}>{moon.name}</h1>
        <p>{profile.summary}</p>
        <button type="button" className="quiet" onClick={onInspect}>Inspect {moon.name}</button>
        <PoleFieldToggle body={body} pressed={showPoleField} onToggle={onTogglePoleField} />
        {surfaceAtlas}
        <details open>
          <summary>Facts</summary>
          <dl>
            <div><dt>Mean radius</dt><dd><DistanceFact label="Mean radius" kilometers={moon.radiusKm!} /></dd></div>
            {!charon && <div><dt>Approximate dimensions</dt><dd>{[...plutoSmallMoonDimensions[body]].sort((a, b) => b - a).join(" × ")} km</dd></div>}
            {surfaceGravity !== null && <div><dt>Surface gravity</dt><dd><FactValue label="Surface gravity" value={format.format(surfaceGravity) + " m/s²"} alternate={format.format(surfaceGravity / 9.8) + " × Earth"} /></dd></div>}
            {moon.densityGcm3 != null && <div><dt>Mean density</dt><dd>{format.format(moon.densityGcm3)} g/cm³</dd></div>}
            {escape !== null && <div><dt>Escape speed</dt><dd><FactValue label="Escape speed" value={format.format(escape) + " km/s"} alternate={format.format(escape * 3600 / 1.609344) + " mph"} /></dd></div>}
            <div><dt>Distance from Pluto in this view</dt><dd><DistanceFact label="Distance from Pluto in this view" kilometers={plutoMoonOffset(body, date).length() * EARTH_RADIUS_KM} /></dd></div>
            <div><dt>Closest to {center}</dt><dd><DistanceFact label={"Closest to " + center} kilometers={range.closestKm} /></dd></div>
            <div><dt>Mean distance from {center}</dt><dd><DistanceFact label={"Mean distance from " + center} kilometers={moon.orbitKm} /></dd></div>
            <div><dt>Farthest from {center}</dt><dd><DistanceFact label={"Farthest from " + center} kilometers={range.farthestKm} /></dd></div>
            <div><dt>Orbital period</dt><dd><FactValue label="Orbital period" value={format.format(moon.periodDays) + " days"} alternate={format.format(moon.periodDays * 24) + " hours"} /></dd></div>
            <div><dt>Approximate mean orbital speed</dt><dd><FactValue label="Approximate mean orbital speed" value={format.format(speed) + " km/s"} alternate={format.format(speed * 3600 / 1.609344) + " mph"} /></dd></div>
            <div><dt>Eccentricity</dt><dd>{moon.eccentricity}</dd></div>
            <div><dt>Inclination to Pluto’s equator</dt><dd>{moon.inclination}°</dd></div>
          </dl>
          <p className="muted">{charon ? "NASA’s 3D globe uses New Horizons imagery." : "This model approximates the measured shape and size. Its orientation is illustrative. The New Horizons photos show what the camera resolved."}</p>
          <p className="sources">
            <a href={"https://science.nasa.gov/dwarf-planets/pluto/moons/" + body + "/"}>NASA moon page</a>
            {charon ? <a href="https://science.nasa.gov/resource/charon-3d-model/">NASA 3D model</a>
              : <a href="https://iopscience.iop.org/article/10.3847/1538-3881/ab2890">Published moon dimensions</a>}
            <a href="https://ssd.jpl.nasa.gov/sats/elem/sep.html">JPL orbital elements</a>
            <a href="https://ssd.jpl.nasa.gov/sats/phys_par/sep.html">JPL physical parameters</a>
          </p>
        </details>
        <EncounterImage photo={plutoMoonPhotos[body][0]} />
        <PlutoMissionCatalog moon={body} initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} onPhoto={onPlutoPhoto} onInspectCraft={onInspectCraft} />
      </>
    );
  }
  if (isSaturnMoonId(body) || isUranusMoonId(body) || isNeptuneMoonId(body)) {
    const uranus = isUranusMoonId(body);
    const neptune = isNeptuneMoonId(body);
    const host = neptune ? "Neptune" : uranus ? "Uranus" : "Saturn";
    const moon = neptune ? neptuneMoonRecord(body) : uranus ? uranusMoonRecord(body) : saturnMoonRecord(body);
    const profile = neptune ? neptuneMoonProfiles[body] : uranus ? uranusMoonProfiles[body] : saturnMoonProfiles[body];
    const radiusKm = uranus ? uranusMoonRadiusKm(body) : moon.radiusKm!;
    const frame = neptune ? neptuneMoonRecord(body).frame : uranus ? uranusMoonRecord(body).frame : moon.pole ? "laplace" : "ecliptic";
    const hours = (moon.periodDays * 24).toLocaleString("en-US", { maximumFractionDigits: 2 });
    const days = moon.periodDays.toLocaleString("en-US", { maximumFractionDigits: 3 });
    const surfaceGravity = jupiterMoonGravity(moon);
    const escape = jupiterMoonEscape(moon);
    const orbitSpeed = Math.sqrt((neptune ? 6_835_100 : uranus ? 5793951.322 : 37931206.2) / moon.orbitKm);
    const range = jupiterMoonRange(moon);
    const viewedKm = (neptune ? neptuneMoonOffset(body, date) : uranus ? uranusMoonOffset(body, date) : saturnMoonOffset(body, date)).length() * EARTH_RADIUS_KM;
    const gravity = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    const speed = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const density = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 4 });
    return (
      <>
        {moonNavigation}
        <p className="eyebrow">{host} moon</p>
        <h1 ref={heading} tabIndex={-1} style={{ color: profile.color }}>{moon.name}</h1>
        <MissionMedia key={body} clips={bodyClips[body]} label="Moon audio" />
        <p>{profile.summary}</p>
        {"visits" in profile && <p>{profile.visits}</p>}
        <button type="button" className="quiet" onClick={onInspect}>Inspect {moon.name}</button>
        <PoleFieldToggle body={body} pressed={showPoleField} onToggle={onTogglePoleField} />
        {surfaceAtlas}
        {ringToggle}
        {saturnRingToggle}
        {neptune ? <NeptuneAllMoons pressed={showAllNeptuneMoons} onToggle={onToggleAllNeptuneMoons} />
          : uranus ? <UranusAllMoons pressed={showAllUranusMoons} onToggle={onToggleAllUranusMoons} />
          : <SaturnAllMoons pressed={showAllSaturnMoons} onToggle={onToggleAllSaturnMoons} />}
        <details open>
          <summary>Facts</summary>
          <dl>
            <div><dt>Mean radius</dt><dd><DistanceFact label="Mean radius" kilometers={radiusKm} /></dd></div>
            {surfaceGravity !== null && <div><dt>Surface gravity</dt><dd><FactValue label="Surface gravity" value={gravity.format(surfaceGravity) + " m/s²"} alternate={gravity.format(surfaceGravity / 9.8) + "× Earth"} /></dd></div>}
            {moon.densityGcm3 != null && <div><dt>Mean density</dt><dd><FactValue label="Mean density" value={density.format(moon.densityGcm3!) + " g/cm³"} alternate={density.format(moon.densityGcm3!) + "× water"} /></dd></div>}
            {escape !== null && <div><dt>Escape speed</dt><dd><FactValue label="Escape speed" value={speed.format(escape) + " km/s"} alternate={speed.format(escape * 3600 / 1.609344) + " mph"} /></dd></div>}
            <div><dt>Distance in this view</dt><dd><DistanceFact label="Distance in this view" kilometers={viewedKm} /></dd></div>
            <div><dt>Closest to {host}</dt><dd><DistanceFact label={"Closest to " + host} kilometers={range.closestKm} /></dd></div>
            <div><dt>Mean distance from {host}</dt><dd><DistanceFact label={"Mean distance from " + host} kilometers={moon.orbitKm} /></dd></div>
            <div><dt>Farthest from {host}</dt><dd><DistanceFact label={"Farthest from " + host} kilometers={range.farthestKm} /></dd></div>
            <div><dt>Orbital period</dt><dd><FactValue label="Orbital period" value={days + " days"} alternate={hours + " hours"} /></dd></div>
            <div><dt>Mean orbital speed</dt><dd><FactValue label="Mean orbital speed" value={speed.format(orbitSpeed) + " km/s"} alternate={speed.format(orbitSpeed * 3600 / 1.609344) + " mph"} /></dd></div>
            <div><dt>Eccentricity</dt><dd>{moon.eccentricity}</dd></div>
            <div><dt>Inclination</dt><dd>{moon.inclination}°{frame === "laplace" ? " to the local Laplace plane" : frame === "equatorial" ? " to the planet’s equator" : " to the ecliptic"}</dd></div>
          </dl>
          <p className="muted">Closest and farthest use the mean orbit and eccentricity. Surface gravity and escape speed use the JPL GM and mean radius. Mean orbital speed treats the path as a circle. Distance in this view follows the clock from approximate JPL mean elements at the published JPL epoch.</p>
          <p className="sources">
            <a href={neptune ? "https://science.nasa.gov/neptune/moons/" : uranus ? "https://science.nasa.gov/uranus/moons/" + body + "/" : saturnMoonSource(body)}>NASA moon page</a>
            {neptune ? (body === "triton" ? <a href="https://science.nasa.gov/resource/triton-3d-model/">NASA 3D model</a>
              : body !== "nereid" && <a href="https://pubs.usgs.gov/imap/2410/plate-1.pdf">USGS moon shapes</a>)
              : uranus ? body !== "puck" && <a href="https://maps.jpl.nasa.gov/tmaps/uranus.html">NASA/JPL Voyager surface maps</a>
              : <a href={saturnMoonModelSource(body)}>NASA 3D model</a>}
            <a href={saturnElementsSource}>JPL orbital elements</a>
            <a href={saturnPhysicalSource}>JPL physical parameters</a>
          </p>
        </details>
        {neptune ? <p className="muted">{body === "triton" ? "The NASA globe uses Voyager imagery." : "The globe shows the moon’s approximate size and shape. The Voyager photos show the observed surface."}</p>
          : uranus ? <p className="muted">{body === "puck" ? "Puck’s globe shows its approximate size. Voyager’s photo shows the observed surface." : "The globe uses a NASA/JPL Voyager surface map. Smooth blue-gray areas mark gaps in the image coverage."}</p>
          : <SaturnImage image={body} />}
        {body === "enceladus" && <p className="muted">The pale jets in the close-up view illustrate water vapor and ice escaping from the south polar tiger stripes. Cassini flew through the plume and sampled material from the ocean below.</p>}
        <OceanWorldPanel body={body} />
        {neptune ? <>
          <EncounterImage photo={neptuneMoonPhotos[body][0]} />
          <NeptuneMissionCatalog moon={body} initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} onPhoto={onNeptunePhoto} onInspectCraft={onInspectCraft} />
        </> : uranus ? <>
          <UranusImage photo={uranusMoonPhotos[body][0]} />
          <UranusMissionCatalog moon={body} initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} onPhoto={onUranusPhoto} onInspectCraft={onInspectCraft} />
        </> : <SaturnMissionCatalog moon={body} initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight}
          onHuygensSite={onHuygensSite} onPhoto={onSaturnPhoto} onEntry={onCassiniFinaleEntry} onInspectCraft={onInspectCraft} />}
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
        <MissionMedia key={body} clips={bodyClips[body]} label="Moon audio" />
        <p>{profile.summary}</p>
        <p>{profile.visits}</p>
        <button type="button" className="quiet" onClick={onInspect}>Inspect {moon.name}</button>
        <PoleFieldToggle body={body} pressed={showPoleField} onToggle={onTogglePoleField} />
        {surfaceAtlas}
        {ringToggle}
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
        <OceanWorldPanel body={body} />
        {(body === "io" || body === "ganymede" || body === "europa") && (
          <PlanetCloseups body={body} initialPhotoId={initialPhotoId} />
        )}
        <JupiterMissionCatalog moon={body} onFlight={onGiantPlanetFlight} onPhoto={onJupiterPhoto} onEntry={onGalileoProbeEntry} onInspectCraft={onInspectCraft} />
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
        <PoleFieldToggle body={body} pressed={showPoleField} onToggle={onTogglePoleField} />
        {surfaceAtlas}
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
        <MissionMilestoneCatalog body={body} initialSelection={initialPhotoId} onMarsFlight={replayMarsEncounter} />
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
        <DrawerBack>
          <button className="quiet" onClick={onBack}>All missions</button>
        </DrawerBack>
        <p className="eyebrow">{planet.kind}</p>
        <h1 ref={heading} tabIndex={-1} style={{ color: planet.color }}>
          {planet.name}
        </h1>
        <p>{planet.fact}</p>
        <MissionMedia key={body} clips={bodyClips[body]} label={body === "pluto" ? "Pluto audio" : "Planet audio"} />
        {(body === "mercury" || body === "venus") && <p className="muted">{planet.name} has no natural moons.</p>}
        <button className="quiet" onClick={onInspect}>
          Inspect {planet.name}
        </button>
        <PoleFieldToggle body={body} pressed={showPoleField} onToggle={onTogglePoleField} />
        {surfaceAtlas}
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
        {ringToggle}
        {saturnRingToggle}
        {body === "mars" && (
          <>
            <h2 className="mission-subheading">Moons</h2>
            <MoonOrbitControls hideMoonOrbits={hideMoonOrbits} onToggleHideMoonOrbits={onToggleHideMoonOrbits} />
            {marsMoonIds.map(id => (
              <button key={id} type="button" className="mission" style={{ color: marsMoons[id].color }} onClick={() => onSelectBody(id)}>
                <span className="mission-dot" aria-hidden="true" />
                <span><strong>{marsMoons[id].name}</strong><small>Mars moon · {marsOrbitDistance.format(marsMoons[id].orbitKm)} km from Mars · {marsSurfaceGravity.format(marsMoonGravity(marsMoons[id]))} m/s²</small></span>
              </button>
            ))}
            <MarsMissionCatalog onFocus={onMarsFocus} onFlight={onMarsFlight} onMarsPhoto={onMarsPhoto} initialSelection={initialPhotoId} onInspectCraft={onInspectCraft} />
          </>
        )}
        {(body === "mercury" || body === "venus") && (
          <InnerPlanetMissionCatalog body={body} initialSelection={initialPhotoId} onViewSite={onInnerPlanetSite}
            onMercuryFlight={onMercuryFlight} onMercuryPhoto={onMercuryPhoto}
            onVenusFlight={onVenusFlight} onVenusPhoto={onVenusPhoto} onInspectCraft={onInspectCraft} />
        )}
        {body === "pluto" && (
          <>
            <PlutoMoonCatalog onSelect={onSelectBody} hideMoonOrbits={hideMoonOrbits} onToggleHideMoonOrbits={onToggleHideMoonOrbits} />
            <PlutoMissionCatalog initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} onPhoto={onPlutoPhoto} onInspectCraft={onInspectCraft} />
            <p className="muted">Styx, Nix, Kerberos, and Hydra use Pluto–Charon barycenter offsets from JPL PLU060 mean elements. Charon orbits Pluto; the barycenter lies about 2,130 km toward Charon from Pluto’s center.</p>
          </>
        )}
        {body === "neptune" && (
          <>
            <NeptuneMoonCatalog onSelect={onSelectBody} showAllMoons={showAllNeptuneMoons} onToggleAllMoons={onToggleAllNeptuneMoons}
              hideMoonOrbits={hideMoonOrbits} onToggleHideMoonOrbits={onToggleHideMoonOrbits} />
            <NeptuneMissionCatalog initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} onPhoto={onNeptunePhoto} onInspectCraft={onInspectCraft} />
          </>
        )}
        {body === "uranus" && (
          <>
            <UranusMoonCatalog onSelect={onSelectBody} showAllMoons={showAllUranusMoons} onToggleAllMoons={onToggleAllUranusMoons}
              hideMoonOrbits={hideMoonOrbits} onToggleHideMoonOrbits={onToggleHideMoonOrbits} />
            <UranusMissionCatalog initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} onPhoto={onUranusPhoto} onInspectCraft={onInspectCraft} />
          </>
        )}
        {body === "saturn" && (
          <>
            <SaturnMoonCatalog onSelect={onSelectBody} showAllMoons={showAllSaturnMoons} onToggleAllMoons={onToggleAllSaturnMoons}
              hideMoonOrbits={hideMoonOrbits} onToggleHideMoonOrbits={onToggleHideMoonOrbits} />
            <SaturnMissionCatalog initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight}
              onHuygensSite={onHuygensSite} onPhoto={onSaturnPhoto} onEntry={onCassiniFinaleEntry} onInspectCraft={onInspectCraft} />
          </>
        )}
        {body === "jupiter" && (
          <>
            <JupiterMoonCatalog onSelect={onSelectBody} showAllMoons={showAllJupiterMoons} onToggleAllMoons={onToggleAllJupiterMoons}
              hideMoonOrbits={hideMoonOrbits} onToggleHideMoonOrbits={onToggleHideMoonOrbits} />
            <JupiterMissionCatalog initialSelection={initialPhotoId} onFlight={onGiantPlanetFlight} onPhoto={onJupiterPhoto} onEntry={onGalileoProbeEntry} onInspectCraft={onInspectCraft} />
          </>
        )}
        <MissionMilestoneCatalog body={body} initialSelection={initialPhotoId} />
        {(body === "jupiter" || body === "saturn" || body === "neptune") && <AtmosphereNotes body={body} />}
        <PlanetCloseups body={body} initialPhotoId={initialPhotoId} onMarsPhoto={body === 'mars' ? onMarsPhoto : undefined} />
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
        <DrawerBack>
          <button className="quiet" onClick={onBack}>All missions</button>
        </DrawerBack>
      )}
      <p className="eyebrow">{mission.kind}</p>
      <h1 ref={heading} tabIndex={-1} style={{ color: sceneColors[body] }}>
        {bodyNames[body]}
      </h1>
      <p>{mission.description}</p>
      <MissionMedia key={body} clips={bodyClips[body]}
        label={body === "moon" ? "Moon audio" : body === "sun" ? "Solar audio" : "Earth audio"} />
      <button className="quiet" onClick={onInspect}>
        Inspect {bodyNames[body]}
      </button>
      <PoleFieldToggle body={body} pressed={showPoleField} onToggle={onTogglePoleField} />
      {surfaceAtlas}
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
          <MoonOrbitControls hideMoonOrbits={hideMoonOrbits} onToggleHideMoonOrbits={onToggleHideMoonOrbits} />
          <button type="button" className="mission" style={{ color: sceneColors.moon }} onClick={() => onSelectBody("moon")}>
            <span className="mission-dot" aria-hidden="true" />
            <span><strong>{bodyName("moon")}</strong><small>Natural satellite</small></span>
          </button>
        </>
      )}
      {body === "moon" && (
        <LunarMissionCatalog history={lunarHistory} onView={onLunarHistory}
          selected={selectedLunarMission} onSelect={onSelectLunarMission}
          playing={lunarPlaying} onTogglePlayback={onToggleLunarPlayback} onInspectCraft={onInspectCraft} />
      )}
      {(body !== "moon" || !selectedLunarMission) && (
        <>
          {body === "earth" && (
            <EarthMissionCatalog initialSelection={initialPhotoId} onPhoto={onEarthObservationPhoto} />
          )}
          <MissionMilestoneCatalog body={body} initialSelection={initialPhotoId} onSolarProbe={onSolarProbe} />
          <h2 className="mission-subheading">{body === "earth" ? "Full-disc Earth replays" : body === "sun" ? "Solar image gallery" : "Selected photos"}</h2>
          <div className="featured-list">
            {bodyPhotos.slice(0, visiblePhotos).map((photo) => (
              <button
                key={photo.file}
                className="featured"
                type="button"
                aria-haspopup={body === "sun" ? "dialog" : undefined}
                onClick={() =>
                  "position" in photo
                    ? onEarthPhoto(photo)
                    : "footprints" in photo
                      ? onMoonPhoto(photo)
                      : setSelectedSunPhoto(photo)
                }
              >
                <img src={asset("thumb" in photo ? photo.thumb ?? photo.file : photo.file)} alt="" loading="lazy" />
                <span>
                  <strong>{photo.title}</strong>
                  {"mission" in photo && photo.mission && <small>{photo.mission}</small>}
                  {photo.date && <small>{photoTime(photo.date)}</small>}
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
          <GalleryMore remaining={bodyPhotos.length + gallery.length - visiblePhotos}
            moreLabel="Load More"
            moreAria={body === "earth" ? "Load more Earth replays" : undefined}
            allAria={body === "earth" ? "Open all Earth replays" : undefined}
            onMore={count => setVisiblePhotos(visible => visible + count)}
            onAll={() => setVisiblePhotos(bodyPhotos.length + gallery.length)} />
          {selectedMoonImage && <CloseupViewer photo={selectedMoonImage} onClose={() => setSelectedMoonImage(null)} />}
          {body === "sun" && selectedSunPhoto && (
            <MissionImage key={selectedSunPhoto.file} src={asset(selectedSunPhoto.file)} alt={selectedSunPhoto.alt}
              title={selectedSunPhoto.title} onClose={() => setSelectedSunPhoto(null)}
              caption={<>
                <p>{selectedSunPhoto.caption ?? selectedSunPhoto.alt}</p>
                <dl className="closeup-capture-details">
                  {selectedSunPhoto.date && <div><dt>Observed</dt><dd><time dateTime={selectedSunPhoto.date}>{photoTime(selectedSunPhoto.date)}</time></dd></div>}
                  <div><dt>Observatory</dt><dd>{selectedSunPhoto.mission ?? "Solar Dynamics Observatory"}</dd></div>
                  {(selectedSunPhoto.instrument || !selectedSunPhoto.mission) && (
                    <div><dt>Instrument</dt><dd>{selectedSunPhoto.instrument || "Atmospheric Imaging Assembly (AIA)"}</dd></div>
                  )}
                  {selectedSunPhoto.wavelength && <div><dt>Wavelength</dt><dd>{selectedSunPhoto.wavelength}</dd></div>}
                </dl>
                <span>{selectedSunPhoto.credit ?? mission.credit} · </span>
                <a href={selectedSunPhoto.source}>Official image</a>
                {selectedSunPhoto.licence && <p>{selectedSunPhoto.licence} · Resized for this gallery</p>}
              </>} />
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

function OceanWorldPanel({ body }: { body: string }) {
  const note = oceanWorldNotes[body];
  if (!note) return null;
  return (
    <section className="ocean-world-note">
      <h2 className="mission-subheading">{note.headline}</h2>
      {note.paragraphs.map(paragraph => <p key={paragraph.slice(0, 48)}>{paragraph}</p>)}
      {note.images.map(image => (
        <MissionImage key={image.file} src={import.meta.env.BASE_URL + image.file} title={image.title}
          alt={image.alt} caption={<>
            <p>{image.caption}</p>
            <span>{image.credit} </span>
            <a href={image.source}>Official image source</a>
          </>} />
      ))}
      <p className="sources"><a href={note.source}>NASA ocean-world overview</a></p>
    </section>
  );
}
