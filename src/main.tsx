import {
  Component,
  createRef,
  Fragment,
  StrictMode,
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties, KeyboardEvent, ReactNode, RefObject } from "react";
import DrawerBack, { DrawerBackSlot } from "./ui/DrawerBack";
import GalleryMore, { galleryInitial } from "./ui/GalleryMore";
import { createRoot } from "react-dom/client";
import SpaceView from "./scene/SpaceView";
import type { CameraCommand, ViewAction } from "./scene/SpaceView";
import GalaxyScaleWheel from "./scene/GalaxyScaleWheel";
import { constellations, constellationCoordinates, constellationSource } from "./scene/constellations";
import type { Constellation } from "./scene/constellations";
import { exoplanetCatalog, exoplanetGroupIds, exoplanetGroups, exoplanetName, featuredExoplanets } from "./scene/exoplanets";
import type { ExoplanetGroup, ExoplanetSystem } from "./scene/exoplanets";
import { ExoplanetCredit, ExoplanetDetails, KeplerDiscoveries } from "./telescopes/ExoplanetPanel";
import { skyEventCatalog, skyEventGroupIds, skyEventGroups } from "./scene/skyEvents";
import type { SkyEvent, SkyEventGroup } from "./scene/skyEvents";
import SkyEventsPanel from "./ui/SkyEventsPanel";
import { surfaceCatalog } from "./scene/surfaceFeatures";
import type { SurfaceFeature } from "./scene/surfaceFeatures";
import { isSurfaceBody, surfaceInShadow } from "./scene/surfaceGeometry";
import type { SurfaceBody } from "./scene/surfaceGeometry";
import { SurfaceFeatureButtons, useSurfaceLabels } from "./scene/SurfaceFeatureLabels";
import SurfaceAtlasPanel from "./ui/SurfaceAtlasPanel";
import { useDetailsMemory } from "./ui/useDetailsMemory";
import { constellationNamesSource, constellationOrigins, constellationOriginsSource } from "./scene/constellationOrigins";
import {
  archiveSource,
  currentCoverage,
  currentRomanPosition,
  formatCaptureInterval,
  formatDistance,
  formatDuration,
  formatStamp,
  formatTargetDistance,
  formatVisit,
  formatVisitSpan,
  integrationTime,
  isSkyOnlyReplay,
  observations,
  replayTimestamp,
  spacecraftPosition,
  telescopeIds,
  telescopes,
  trajectorySource,
  visitStepDelay,
  visitSummary,
} from "./telescopes/observation";
import { romanComponents } from "./telescopes/romanComponents";
import type { Observation, TelescopeId } from "./telescopes/observation";
import { issPhotos } from "./telescopes/issPhotos";
import { issCrewPhotos } from "./telescopes/issCrewPhotos";
import type { IssCrewPhoto } from "./telescopes/issCrewPhotos";
import { useIssOrbit } from "./telescopes/useIssOrbit";
import { additionalTelescopes, telescopeCoverage, telescopePosition, telescopeTracks } from "./telescopes/TelescopeOrbit";
import { prefetchWhenIdle, useDataset } from "./lazyDataset";
import { sceneColors } from "./scene/sceneColors";
import BodyMission, { bodyName, EpicPhoto, LunarPhoto } from "./missions/BodyMission";
import SpacecraftDestinationPage from "./missions/SpacecraftDestinationPage";
import { destinationEntriesFor, destinationGroups, lunarMissionById, spacecraftPage, spacecraftPageBody } from "./missions/spacecraftDestinations";
import type { DestinationEntry } from "./missions/spacecraftDestinations";
import type { BodyId, EarthPhoto, MoonPhoto } from "./missions/BodyMission";
import type { CraftId } from "./missions/craftModels";
import { isNeptuneMoonId, neptuneMoonIds, neptuneMoonProfiles, neptuneMoonRecord } from "./scene/bodies/neptuneSystem";
import { isPlutoMoonId, plutoMoonIds, plutoMoonProfiles, plutoMoonRecord } from "./scene/bodies/plutoSystem";
import type { NeptuneMoonId } from "./scene/bodies/neptuneSystem";
import type { PlutoMoonId } from "./scene/bodies/plutoSystem";
import { isUranusMoonId, uranusMoonIds, uranusMoonProfiles, uranusMoonRecord } from "./scene/bodies/uranusSystem";
import type { UranusMoonId } from "./scene/bodies/uranusSystem";
import { huygensLanding, isSaturnMoonId, saturnMoonIds, saturnMoonProfiles, saturnMoonRecord } from "./scene/bodies/saturnSystem";
import type { SaturnMoonId } from "./scene/bodies/saturnSystem";
import { galileanMoons, isJupiterMoonId, jupiterMoonIds, jupiterMoonRecord } from "./scene/bodies/jupiterSystem";
import type { JupiterMoonId } from "./scene/bodies/jupiterSystem";
import { isMarsMoonId, marsMoonIds, marsMoons } from "./scene/bodies/marsSystem";
import type { MarsMoonId } from "./scene/bodies/marsSystem";
import type { SceneAsset } from "./scene/SceneAssetPending";
import JupiterPhotoDetails from "./missions/jupiter/JupiterPhotoDetails";
import { galileoProbeEntry } from "./missions/jupiter/jupiterPhotos";
import type { JupiterPhoto } from "./missions/jupiter/jupiterPhotos";
import SaturnPhotoDetails from "./missions/saturn/SaturnPhotoDetails";
import { cassiniFinaleEntry } from "./missions/saturn/saturnPhotos";
import type { SaturnPhoto } from "./missions/saturn/saturnPhotos";
import UranusPhotoDetails from "./missions/uranus/UranusPhotoDetails";
import type { UranusPhoto } from "./missions/uranus/uranusPhotos";
import NeptunePhotoDetails from "./missions/neptune/NeptunePhotoDetails";
import type { NeptunePhoto } from "./missions/neptune/neptunePhotos";
import PlutoPhotoDetails from "./missions/pluto/PlutoPhotoDetails";
import type { PlutoPhoto } from "./missions/pluto/plutoPhotos";
import GiantPlanetFlightControls from "./missions/GiantPlanetFlightControls";
import { encounterCenter, encounterCenterName, encounterPlanet, trackDuration as giantPlanetTrackDuration, trackFor as giantPlanetTrackFor, giantPlanetArchive, uranusEncounterPositions, neptuneEncounterPositions, plutoEncounterPositions } from "./missions/giantPlanetTracks";
import type { GiantPlanetFlight, GiantPlanetReplay, GiantPlanetTrackId } from "./missions/giantPlanetTracks";
import MarsFlightControls from "./missions/mars/MarsFlightControls";
import { marsTrackArchive, trackDuration, trackFor } from "./missions/mars/marsTracks";
import type { MarsFlight, MarsReplay } from "./missions/mars/marsTracks";
import { missionSurvey, roverRoutes } from "./missions/mars/marsMissions";
import MercuryFlightControls from "./missions/mercury/MercuryFlightControls";
import { mercuryTrackArchive, trackDuration as mercuryTrackDuration, trackFor as mercuryTrackFor } from "./missions/mercury/mercuryTracks";
import type { MercuryFlight, MercuryReplay } from "./missions/mercury/mercuryTracks";
import type { MercuryPhoto } from "./missions/mercury/mercuryPhotos";
import type { EarthObservationPhoto } from "./missions/earth/earthPhotos";
import EarthObservationPhotoDetails from "./missions/earth/EarthPhotoDetails";
import VenusFlightControls from "./missions/venus/VenusFlightControls";
import { trackDuration as venusTrackDuration, trackFor as venusTrackFor } from "./missions/venus/venusTracks";
import type { VenusFlight, VenusReplay } from "./missions/venus/venusTracks";
import type { VenusPhoto } from "./missions/venus/venusPhotos";
import { marsPhotoById } from "./missions/mars/marsPhotos";
import type { MarsPhoto } from "./missions/mars/marsPhotos";
import { photoTime } from "./missions/BodyMission";
import type { MarsOverlay } from "./scene/bodies/MarsObjects";
import { isPlanetId, planetIds, planetOrder, planets } from "./scene/bodies/planets";
import type { PlanetId } from "./scene/bodies/planets";
import type { RingPlanet } from "./scene/bodies/planetRings";
import type { PlanetMarkers } from "./scene/bodies/PlanetBodies";
import ObjectPopover from "./ui/ObjectPopover";
import { roadsterColor, roadsterDistanceTraveled, roadsterEphemerides, roadsterName, roadsterOffset } from "./scene/bodies/roadsterTrajectory";
import RoadsterMission from "./scene/bodies/RoadsterMission";
import ShuttleMissions from "./missions/shuttle/ShuttleMissions";
import ModelPartDetails from "./missions/ModelPartDetails";
import MissionMedia from "./missions/MissionMedia";
import { imageClips } from "./missions/missionAudioCatalog";
import { SiteAudioProvider, useSiteAudio } from "./ui/SiteAudio";
import { modelGuides } from "./missions/modelParts";
import type { ModelPartsId } from "./missions/modelParts";
import { shuttleColor } from "./missions/shuttle/shuttleCatalog";
import VoyagerMission from "./scene/bodies/VoyagerMission";
import { voyagerCraft, voyagerEphemerides, voyagerIds, voyagerOffset, voyagerPhotos, voyagerSpeed } from "./scene/bodies/voyagerTrajectory";
import type { VoyagerId } from "./scene/bodies/voyagerTrajectory";
import SolarProbeMission from "./scene/bodies/SolarProbeMission";
import type { SolarProbeLayer } from "./scene/bodies/SolarProbeCraft";
import { solarProbeCraft, solarProbeEphemerides, solarProbeEvent, solarProbeIds, solarProbeOffset, solarProbeSpeed } from "./scene/bodies/solarProbeTrajectory";
import type { SolarProbeId } from "./scene/bodies/solarProbeTrajectory";
import JupiterCruiseMission from "./scene/bodies/JupiterCruiseMission";
import type { JupiterCruiseLayer } from "./scene/bodies/JupiterCruiseCraft";
import { jupiterCruiseCraft, jupiterCruiseEphemerides, jupiterCruiseEvent, jupiterCruiseIds, jupiterCruiseOffset, jupiterCruiseSpeed } from "./scene/bodies/jupiterCruiseTrajectory";
import CruiseStatus from "./ui/CruiseStatus";
import type { JupiterCruiseId } from "./scene/bodies/jupiterCruiseTrajectory";
import SmallBodyMissionPage from "./scene/bodies/SmallBodyMission";
import type { SmallBodyLayerState } from "./scene/bodies/SmallBodyLayer";
import { smallBodyEvent, smallBodyMission, smallBodyMissions } from "./scene/bodies/smallBodyMissions";
import type { SmallBodyMissionId } from "./scene/bodies/smallBodyMissions";
import { craftOffset, craftSpeed, smallBodyDataset, targetOffset, targetPhysical, targetSpeed, targetVelocity } from "./scene/bodies/smallBodyTrajectory";
import { asteroidBelt, beltGroups, elementsEpoch, julianDate } from "./scene/bodies/beltData";
import type { BeltToggle } from "./scene/bodies/beltData";
import { beltColors } from "./scene/bodies/AsteroidBelt";
import { earthLaunchDuration, earthLaunchPhase, earthLaunchTime } from "./scene/bodies/earthLaunchPath";
import type { EarthLaunchReplay } from "./scene/bodies/earthLaunchPath";
import { geocentricScenePosition, imageCenter, imageFieldArcminutes, skyCoordinates } from "./scene/skyGeometry";
import { TelescopeGalleryFacts, TelescopeImageViewer } from "./telescopes/TelescopeGalleryPanel";
import { hasTelescopeGallery, observationComparisonImages, telescopeGalleryImages } from "./telescopes/telescopeGallery";
import type { TelescopeImage } from "./telescopes/telescopeGallery";
import TelescopeFlightHistory from "./telescopes/TelescopeFlightHistory";
import BetaCarinaeMovie from "./telescopes/BetaCarinaeMovie";
import { solarSystemAt } from "./scene/bodies/solarSystem";
import ViewReadout from "./ui/ViewReadout";
import { viewLabel, viewSources } from "./ui/viewSources";
import TopBarMissionActions from "./ui/TopBarMissionActions";
import { missionBannerActions } from "./missions/missionBannerActions";
import type { MissionBannerAction } from "./missions/missionBannerActions";
import SceneClock from "./ui/SceneClock";
import AudioSettings from "./ui/AudioSettings";
import ScaleTools from "./ui/ScaleTools";
import Tutorial, { rememberTutorial, tutorialStatus } from "./ui/Tutorial";
import MissionImage from "./missions/MissionImage";
import ConstellationArtwork from "./missions/ConstellationArtwork";
import { replayHash, resolveReplayLink } from "./missions/replayLinks";
import ShareReplay from "./ui/ShareReplay";
import UpcomingPanel from "./ui/UpcomingPanel";
import useBooleanPreference from "./hooks/useBooleanPreference";
import type { SearchTarget } from "./ui/SceneSearch";
import { ConstellationSearch, ExoplanetSearch } from "./ui/SceneSearch";
import PlaybackIcon from "./ui/PlaybackIcon";
import { overviewScale, OverviewScaleLabel } from "./scene/OverviewScale";
import { sizeCompareBodies, sizeCompareDiameterKm } from "./scene/sizeCompareCatalog";
import { LandingSiteButton } from "./missions/LandingSites";
import { MarsSiteButtons } from "./missions/mars/MarsExplore";
import { InnerPlanetSiteButtons } from "./missions/InnerPlanetSites";
import { innerMissionKey, innerPlanetMissions } from "./missions/innerPlanetMissions";
import type { InnerPlanetId, InnerPlanetSite } from "./missions/innerPlanetMissions";
import { LunarSiteButtons } from "./missions/lunar/LunarExplore";
import type { LunarMission } from "./missions/lunar/lunarMissions";
import { historyEpoch, historyViewLabel, isPlayable, loadFlightTrack, playbackDuration, playbackElapsed, seekPlayback } from "./missions/lunar/LunarHistory";
import type { LunarHistory } from "./missions/lunar/LunarHistory";
import "./style.css";

type Stage =
  | "earth"
  | "shuttle"
  | "telescope"
  | "slew"
  | "replay"
  | "epic-flight"
  | "epic"
  | "lunar-flight"
  | "lunar"
  | "earth-obs-flight"
  | "earth-obs"
  | "mercury-flight"
  | "mercury"
  | "venus-flight"
  | "venus"
  | "mars-photo-flight"
  | "mars-photo"
  | "jupiter-photo-flight"
  | "jupiter-photo"
  | "saturn-photo-flight"
  | "saturn-photo"
  | "uranus-photo-flight"
  | "uranus-photo"
  | "neptune-photo-flight"
  | "neptune-photo"
  | "pluto-photo-flight"
  | "pluto-photo";
const probeReplayDurationMs = 120_000;
const junoOrbitReplayDurationMs = 240_000;

type CameraPreset =
  | "earth"
  | "moon"
  | "solar"
  | "wide"
  | `inspect-${TelescopeId}`
  | "inspect-moon"
  | "inspect-sun"
  | "system"
  | "inspect-roadster"
  | "roadster-orbit"
  | "roadster-earth-launch"
  | "inspect-voyager-1"
  | "inspect-voyager-2"
  | "voyager-1-path"
  | "voyager-2-path"
  | "inspect-parker"
  | "inspect-solar-orbiter"
  | "parker-path"
  | "solar-orbiter-path"
  | "inspect-europa-clipper"
  | "inspect-juice"
  | "europa-clipper-path"
  | "juice-path"
  | "small-body"
  | "size-compare"
  | "galaxy"
  | `planet-${PlanetId | MarsMoonId | JupiterMoonId | SaturnMoonId | UranusMoonId | NeptuneMoonId | PlutoMoonId}`;

const nearBodyPresets = {
  earth: "earth",
  moon: "inspect-moon",
  sun: "inspect-sun",
} as const;
const encounterAction = (track: GiantPlanetTrackId) => (`planet-${encounterCenter(track)}`) as const;

const bodyPreset = (body: BodyId): CameraPreset =>
  (isPlanetId(body) || isMarsMoonId(body) || isJupiterMoonId(body) || isSaturnMoonId(body) || isUranusMoonId(body) || isNeptuneMoonId(body) || isPlutoMoonId(body)) ? `planet-${body}` : nearBodyPresets[body];

const cameraShortcuts = [
  { id: "earth", label: bodyName("earth"), color: sceneColors.earth },
] as const;
const spacecraftViews = [
  { id: "inspect-iss", label: telescopes.iss.name, color: sceneColors.iss },
  { id: "inspect-voyager-1", label: voyagerCraft["voyager-1"].name, color: voyagerCraft["voyager-1"].color },
  { id: "inspect-voyager-2", label: voyagerCraft["voyager-2"].name, color: voyagerCraft["voyager-2"].color },
  { id: "inspect-parker", label: solarProbeCraft.parker.name, color: solarProbeCraft.parker.color },
  { id: "inspect-solar-orbiter", label: solarProbeCraft["solar-orbiter"].name, color: solarProbeCraft["solar-orbiter"].color },
  { id: "inspect-europa-clipper", label: jupiterCruiseCraft["europa-clipper"].name, color: jupiterCruiseCraft["europa-clipper"].color },
  { id: "inspect-juice", label: jupiterCruiseCraft.juice.name, color: jupiterCruiseCraft.juice.color },
  { id: "inspect-roadster", label: roadsterName, color: roadsterColor },
  { id: "space-shuttle", label: "Space Shuttle", color: shuttleColor },
] as const;
const telescopeOptions = telescopeIds.filter(id => id !== "iss");
const telescopeModelCredits: Partial<Record<TelescopeId, string>> = {
  roman: "3D model / NASA Goddard Conceptual Image Lab",
  chandra: "3D model / NASA, Chandra X-ray Center and Smithsonian",
  euclid: "3D model / European Space Agency SciFleet",
  gaia: "3D model / European Space Agency SciFleet",
  tess: "3D model / NASA Goddard parts assembled for this viewer",
};

const sunMoonViews = [
  { id: "inspect-moon", body: "moon", label: bodyName("moon"), color: sceneColors.moon },
  ...[...marsMoonIds].sort((a, b) => marsMoons[a].orbitKm - marsMoons[b].orbitKm).map(body => ({ id: `planet-${body}` as const, body, label: marsMoons[body].name, color: marsMoons[body].color })),
  ...[...jupiterMoonIds].sort((a, b) => jupiterMoonRecord(a).orbitKm - jupiterMoonRecord(b).orbitKm).map(body => ({ id: `planet-${body}` as const, body, label: jupiterMoonRecord(body).name, color: galileanMoons[body].color })),
  ...[...saturnMoonIds].sort((a, b) => saturnMoonRecord(a).orbitKm - saturnMoonRecord(b).orbitKm).map(body => ({ id: `planet-${body}` as const, body, label: saturnMoonRecord(body).name, color: saturnMoonProfiles[body].color })),
  ...[...uranusMoonIds].sort((a, b) => uranusMoonRecord(a).orbitKm - uranusMoonRecord(b).orbitKm).map(body => ({ id: `planet-${body}` as const, body, label: uranusMoonRecord(body).name, color: uranusMoonProfiles[body].color })),
  ...[...neptuneMoonIds].sort((a, b) => neptuneMoonRecord(a).orbitKm - neptuneMoonRecord(b).orbitKm).map(body => ({ id: `planet-${body}` as const, body, label: neptuneMoonRecord(body).name, color: neptuneMoonProfiles[body].color })),
  ...[...plutoMoonIds].sort((a, b) => plutoMoonRecord(a).orbitKm - plutoMoonRecord(b).orbitKm).map(body => ({ id: `planet-${body}` as const, body, label: plutoMoonRecord(body).name, color: plutoMoonProfiles[body].color })),
  { id: "inspect-sun", body: "sun", label: bodyName("sun"), color: sceneColors.sun },
] as const;

type SunMoonView = (typeof sunMoonViews)[number];

function moonsForPlanet(planet: (typeof planetOrder)[number]): SunMoonView[] {
  if (planet === "earth") return sunMoonViews.filter(view => view.body === "moon");
  if (planet === "mars") return sunMoonViews.filter(view => isMarsMoonId(view.body));
  if (planet === "jupiter") return sunMoonViews.filter(view => isJupiterMoonId(view.body));
  if (planet === "saturn") return sunMoonViews.filter(view => isSaturnMoonId(view.body));
  if (planet === "uranus") return sunMoonViews.filter(view => isUranusMoonId(view.body));
  if (planet === "neptune") return sunMoonViews.filter(view => isNeptuneMoonId(view.body));
  if (planet === "pluto") return sunMoonViews.filter(view => isPlutoMoonId(view.body));
  return [];
}

function MissionToggle({ pressed, disabled, color, onToggle, children }: {
  pressed: boolean
  disabled: boolean
  color?: string
  onToggle: () => void
  children: string
}) {
  return (
    <button type="button" className="quiet mission-toggle" aria-pressed={pressed} disabled={disabled}
      style={color ? { color } : undefined} onClick={onToggle}>
      {children}
    </button>
  );
}

function moonMissionLabel(body: SunMoonView["body"]) {
  if (body === "sun") return "Our Star";
  if (body === "moon") return "Earth's moon";
  if (isPlutoMoonId(body)) return "Pluto moon";
  if (isNeptuneMoonId(body)) return "Neptune moon";
  if (isUranusMoonId(body)) return "Uranus moon";
  if (isSaturnMoonId(body)) return "Saturn moon";
  if (isJupiterMoonId(body)) return "Jupiter moon";
  return "Mars moon";
}

const overviewViews = [
  { id: "system", label: "Solar system", color: "#b9c6ff" },
  { id: "galaxy", label: "Galaxy View", color: "#d4c4ff" },
  { id: "size-compare", label: "Planet sizes", color: "#9ad7ff" },
  { id: "solar", label: "Earth & Sun", color: sceneColors.sun },
  { id: "moon", label: "Earth & Moon", color: sceneColors.moon },
  { id: "wide", label: "Roman orbit", color: sceneColors.roman },
  { id: "roadster-orbit", label: "Roadster orbit", color: roadsterColor },
  { id: "voyager-1-path", label: "Voyager 1", color: voyagerCraft["voyager-1"].color },
  { id: "voyager-2-path", label: "Voyager 2", color: voyagerCraft["voyager-2"].color },
  { id: "parker-path", label: "Parker Solar Probe", color: solarProbeCraft.parker.color },
  { id: "solar-orbiter-path", label: "Solar Orbiter", color: solarProbeCraft["solar-orbiter"].color },
  { id: "europa-clipper-path", label: "Europa Clipper", color: jupiterCruiseCraft["europa-clipper"].color },
  { id: "juice-path", label: "JUICE", color: jupiterCruiseCraft.juice.color },
] as const;

class ViewBoundary extends Component<
  { children: ReactNode; onUnavailable: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onUnavailable();
  }
  render() {
    return this.state.failed ? (
      <p className="canvas-fallback">
        3D is unavailable. Open Missions to browse mission details and images.
      </p>
    ) : (
      this.props.children
    );
  }
}

const keys: Partial<Record<string, ViewAction>> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  "+": "zoom-in",
  "=": "zoom-in",
  "-": "zoom-out",
  Home: "reset",
};

function App() {
  const { click: viewerClick, missionSignal } = useSiteAudio();
  const viewerPress = useRef<{ x: number; y: number } | null>(null);
  const [stage, setStage] = useState<Stage>("earth");
  const [replayLinkMessage, setReplayLinkMessage] = useState<string>();
  const previousShareHash = useRef<string | null>(null);
  const missionsDrawer = useRef<HTMLElement>(null);
  const [missionsOpen, setMissionsOpen] = useBooleanPreference("missions-open");
  const [topbarPinned, setTopbarPinned] = useBooleanPreference("topbar-pinned", true);
  const [topbarExpanded, setTopbarExpanded] = useState(true);
  const topbarCollapseTimer = useRef<number | null>(null);
  const topbarEdgeHoverOpened = useRef(false);
  const topbarEdgeHoverDisabled = useRef(false);
  const topbarPinnedRef = useRef(topbarPinned);
  topbarPinnedRef.current = topbarPinned;
  const topbarPlayback = useRef<HTMLDivElement>(null);
  const [showViewHelp, setShowViewHelp] = useState(true);
  const [mobileViewsOpen, setMobileViewsOpen] = useState(false);
  const [mobileReadoutOpen, setMobileReadoutOpen] = useState(false);
  const [showViewLabel, setShowViewLabel] = useState(true);
  const [marsFlight, setMarsFlight] = useState<MarsReplay | null>(null);
  const [mercuryFlight, setMercuryFlight] = useState<MercuryReplay | null>(null);
  const [mercuryPlaying, setMercuryPlaying] = useState(false);
  const [mercurySpeed, setMercurySpeed] = useState(1);
  const [earthObservationPhoto, setEarthObservationPhoto] = useState<EarthObservationPhoto | null>(null);
  const [mercuryPhoto, setMercuryPhoto] = useState<MercuryPhoto | null>(null);
  const [venusFlight, setVenusFlight] = useState<VenusReplay | null>(null);
  const [venusPlaying, setVenusPlaying] = useState(false);
  const [venusSpeed, setVenusSpeed] = useState(1);
  const [venusPhoto, setVenusPhoto] = useState<VenusPhoto | null>(null);
  const [jupiterPhoto, setJupiterPhoto] = useState<JupiterPhoto | null>(null);
  const [saturnPhoto, setSaturnPhoto] = useState<SaturnPhoto | null>(null);
  const [uranusPhoto, setUranusPhoto] = useState<UranusPhoto | null>(null);
  const [neptunePhoto, setNeptunePhoto] = useState<NeptunePhoto | null>(null);
  const [plutoPhoto, setPlutoPhoto] = useState<PlutoPhoto | null>(null);
  const [marsReplayPhoto, setMarsReplayPhoto] = useState<MarsPhoto | null>(null);
  const [giantPlanetFlight, setGiantPlanetFlight] = useState<GiantPlanetReplay | null>(null);
  const [giantPlanetPlaying, setGiantPlanetPlaying] = useState(false);
  const [giantPlanetSpeed, setGiantPlanetSpeed] = useState(1);
  const giantPlanetFlightId = giantPlanetFlight?.flight.id;
  const giantPlanetEnd = giantPlanetFlightId ? giantPlanetTrackDuration(giantPlanetFlightId) : 0;
  const giantPlanetFlightPlaying = giantPlanetPlaying && Boolean(giantPlanetFlight && giantPlanetFlight.elapsed < giantPlanetEnd);
  const [marsPlaying, setMarsPlaying] = useState(false);
  const [marsSpeed, setMarsSpeed] = useState(1);
  const marsFlightId = marsFlight?.flight.id;
  const marsEnd = marsFlightId ? trackDuration(marsFlightId) : 0;
  const marsFlightPlaying = marsPlaying && Boolean(marsFlight && marsFlight.elapsed < marsEnd);
  useEffect(() => {
    if (!marsFlightPlaying || !marsFlightId) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const advance = Math.min(now - previous, 250) * marsEnd * marsSpeed / probeReplayDurationMs;
      previous = now;
      setMarsFlight(current => current?.flight.id === marsFlightId
        ? { ...current, elapsed: Math.min(marsEnd, current.elapsed + advance) }
        : current);
    }, 100);
    return () => window.clearInterval(timer);
  }, [marsFlightPlaying, marsFlightId, marsEnd, marsSpeed]);
  const mercuryFlightId = mercuryFlight?.flight.id;
  const mercuryEnd = mercuryFlightId ? mercuryTrackDuration(mercuryFlightId) : 0;
  const mercuryFlightPlaying = mercuryPlaying && Boolean(mercuryFlight && mercuryFlight.elapsed < mercuryEnd);
  useEffect(() => {
    if (!mercuryFlightPlaying || !mercuryFlightId) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const advance = Math.min(now - previous, 250) * mercuryEnd * mercurySpeed / probeReplayDurationMs;
      previous = now;
      setMercuryFlight(current => current?.flight.id === mercuryFlightId
        ? { ...current, elapsed: Math.min(mercuryEnd, current.elapsed + advance) }
        : current);
    }, 100);
    return () => window.clearInterval(timer);
  }, [mercuryFlightPlaying, mercuryFlightId, mercuryEnd, mercurySpeed]);
  const venusFlightId = venusFlight?.flight.id;
  const venusEnd = venusFlightId ? venusTrackDuration(venusFlightId) : 0;
  const venusFlightPlaying = venusPlaying && Boolean(venusFlight && venusFlight.elapsed < venusEnd);
  useEffect(() => {
    if (!venusFlightPlaying || !venusFlightId) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const advance = Math.min(now - previous, 250) * venusEnd * venusSpeed / probeReplayDurationMs;
      previous = now;
      setVenusFlight(current => current?.flight.id === venusFlightId
        ? { ...current, elapsed: Math.min(venusEnd, current.elapsed + advance) }
        : current);
    }, 100);
    return () => window.clearInterval(timer);
  }, [venusFlightPlaying, venusFlightId, venusEnd, venusSpeed]);
  useEffect(() => {
    if (!giantPlanetFlightPlaying || !giantPlanetFlightId) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const duration = giantPlanetFlightId === "juno" ? junoOrbitReplayDurationMs : probeReplayDurationMs;
      const advance = Math.min(now - previous, 250) * giantPlanetEnd * giantPlanetSpeed / duration;
      previous = now;
      setGiantPlanetFlight(current => current?.flight.id === giantPlanetFlightId
        ? { ...current, elapsed: Math.min(giantPlanetEnd, current.elapsed + advance) }
        : current);
    }, 100);
    return () => window.clearInterval(timer);
  }, [giantPlanetFlightPlaying, giantPlanetFlightId, giantPlanetEnd, giantPlanetSpeed]);
  const [marsOverlay, setMarsOverlay] = useState<MarsOverlay | null>(null);
  const [focusedInnerPlanetSite, setFocusedInnerPlanetSite] = useState<{ body: InnerPlanetId; missionId: string } | null>(null);
  const [focusedHuygensSite, setFocusedHuygensSite] = useState(false);
  const [bodyMission, setBodyMission] = useState<BodyId | null>(null);
  const [destinationPage, setDestinationPage] = useState<string | null>(null);
  const [hiddenRingSystem, setHiddenRingSystem] = useState<RingPlanet | null>(null);
  const [showSaturnRings, setShowSaturnRings] = useState(true);
  const [showSaturnShepherds, setShowSaturnShepherds] = useState(false);
  const [showUranusRingMoons, setShowUranusRingMoons] = useState(false);
  const [showNeptuneArcs, setShowNeptuneArcs] = useState(false);
  const [showAllSaturnMoons, setShowAllSaturnMoons] = useState(false);
  const [showAllUranusMoons, setShowAllUranusMoons] = useState(false);
  const [showAllNeptuneMoons, setShowAllNeptuneMoons] = useState(false);
  const [showAllJupiterMoons, setShowAllJupiterMoons] = useState(false);
  const [hideMoonOrbits, setHideMoonOrbits] = useState(false);
  const [searchedPhoto, setSearchedPhoto] = useState<{ id: string; selection: number } | null>(null);
  const searchSelection = useRef(0);
  const searchFlight = useRef<AbortController | null>(null);
  const [selectedLunarMission, setSelectedLunarMission] = useState<LunarMission | null>(null);
  const galileoEntryAnchors = useRef<(HTMLButtonElement | null)[]>([]);
  const cassiniEntryAnchors = useRef<(HTMLButtonElement | null)[]>([]);
  const huygensSiteAnchors = useRef<(HTMLButtonElement | null)[]>([]);
  const marsSiteAnchors = useRef<(HTMLButtonElement | null)[]>([]);
  const innerPlanetSiteAnchors = useRef<(HTMLButtonElement | null)[]>([]);
  const lunarSiteAnchors = useRef<(HTMLButtonElement | null)[]>([]);
  const [earthPhoto, setEarthPhoto] = useState<EarthPhoto | null>(null);
  const [issImageOpen, setIssImageOpen] = useState(false);
  const [showIssCaptureLocation, setShowIssCaptureLocation] = useState(false);
  const [moonPhoto, setMoonPhoto] = useState<MoonPhoto | null>(null);
  const [lunarHistory, setLunarHistory] = useState<LunarHistory | null>(null);
  const [lunarPlaying, setLunarPlaying] = useState(false);
  const [lunarSpeed, setLunarSpeed] = useState(1);
  const [inspectedCraft, setInspectedCraft] = useState<CraftId | null>(null);
  const [modelGuide, setModelGuide] = useState<ModelPartsId | null>(null);
  const [modelPartIndex, setModelPartIndex] = useState<number | null>(null);
  const modelPartButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const [detailedIss, setDetailedIss] = useState(false);
  const playable = isPlayable(lunarHistory) ? lunarHistory : null;
  const playbackEnd = playable ? playbackDuration(playable) : 0;
  const playbackTime = playable ? playbackElapsed(playable) : 0;
  const playing = lunarPlaying && playable !== null && playbackTime < playbackEnd;
  const playbackKind = playable?.kind;

  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = Math.min(now - previous, 150);
      previous = now;
      setLunarHistory(current => {
        if (!isPlayable(current)) return current;
        const previewDuration = lunarSpeed === 1
          ? (current.kind === 'track' ? 240_000 : 85_000)
          : (current.kind === 'track' ? 180_000 : 65_000);
        return seekPlayback(current, playbackElapsed(current) + delta * lunarSpeed * playbackDuration(current) / previewDuration);
      });
    }, 40);
    return () => window.clearInterval(timer);
  }, [playing, lunarSpeed, playbackKind]);
  const [earthLaunch, setEarthLaunch] = useState<EarthLaunchReplay | null>(null);
  const [earthLaunchPlaying, setEarthLaunchPlaying] = useState(false);
  useEffect(() => {
    if (!earthLaunchPlaying) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const step = Math.min(now - previous, 100) / earthLaunchDuration;
      previous = now;
      setEarthLaunch(replay => replay && { ...replay, progress: Math.min(1, replay.progress + step) });
    }, 33);
    return () => window.clearInterval(timer);
  }, [earthLaunchPlaying]);
  useEffect(() => {
    if (earthLaunch?.progress === 1) setEarthLaunchPlaying(false);
  }, [earthLaunch?.progress]);

  const [time, setTime] = useState(() => new Date());
  const [preset, setPreset] = useState<CameraPreset | "constellation">("earth");
  const [voyageAu, setVoyageAu] = useState(50);
  const [command, setCommand] = useState<CameraCommand | null>(null);
  const [viewAvailable, setViewAvailable] = useState(true);
  const [flashlight, setFlashlight] = useState(false);
  const [flashlightNotice, setFlashlightNotice] = useState(false);
  const flashlightNoticeTimer = useRef<number | null>(null);
  const [sceneLoading, setSceneLoading] = useState<Partial<Record<SceneAsset, number>>>({});
  const reportSceneLoading = useCallback((asset: SceneAsset, loading: boolean) => {
    setSceneLoading(current => ({ ...current, [asset]: Math.max(0, (current[asset] ?? 0) + (loading ? 1 : -1)) }));
  }, []);
  const [telescopeImage, setTelescopeImage] = useState<TelescopeImage | null>(null);
  const [issCrewPhoto, setIssCrewPhoto] = useState<IssCrewPhoto | null>(null);
  const [issCrewLimit, setIssCrewLimit] = useState(galleryInitial);
  const [selectedTelescope, setSelectedTelescope] = useState<TelescopeId>("roman");
  const [observation, setObservation] = useState<Observation>(observations[0]);
  const [showTelescopeOrbits, setShowTelescopeOrbits] = useState(true);
  const [showIssOrbit, setShowIssOrbit] = useState(true);
  const [showRoadsterOrbit, setShowRoadsterOrbit] = useState(false);
  const [showL2Region, setShowL2Region] = useState(false);
  const [showPoleField, setShowPoleField] = useState(false);
  const [voyagerPaths, setVoyagerPaths] = useState<Record<VoyagerId, boolean>>({ "voyager-1": false, "voyager-2": false });
  const [selectedVoyagerPhoto, setSelectedVoyagerPhoto] = useState<string | null>(null);
  // The clock override for Voyager pictures and solar-probe milestones. Only one of them is open at a time.
  const [voyagerMoment, setVoyagerMoment] = useState<number | null>(null);
  const [solarProbePaths, setSolarProbePaths] = useState<Record<SolarProbeId, boolean>>({ parker: false, "solar-orbiter": false });
  const [selectedProbeEvent, setSelectedProbeEvent] = useState<string | null>(null);
  const [jupiterCruisePaths, setJupiterCruisePaths] = useState<Record<JupiterCruiseId, boolean>>({ "europa-clipper": false, juice: false });
  const [selectedCruiseEvent, setSelectedCruiseEvent] = useState<string | null>(null);
  const [smallBodyId, setSmallBodyId] = useState<SmallBodyMissionId>("rosetta");
  const [smallBodyFocus, setSmallBodyFocus] = useState<string | null>(null);
  const [smallBodyView, setSmallBodyView] = useState<"path" | "craft" | "target">("path");
  const [selectedSmallBodyEvent, setSelectedSmallBodyEvent] = useState<string | null>(null);
  const [showBelt, setShowBelt] = useState<Record<BeltToggle, boolean>>({ belt: false, trojans: false, kuiper: false, scattered: false, oort: false });
  const [showPlanetOrbits, setShowPlanetOrbits] = useState(true);
  const [showDwarfOrbits, setShowDwarfOrbits] = useState(false);
  const [showConstellations, setShowConstellations] = useState(false);
  const [constellationSelection, setConstellationSelection] = useState("");
  const [selectedConstellation, setSelectedConstellation] = useState<Constellation | null>(null);
  const constellationView = preset === "constellation";
  const galaxyView = preset === "galaxy";
  const constellationChoice = constellations.find(item => item.id === constellationSelection);
  const constellationPointing = constellationChoice ? constellationCoordinates(constellationChoice) : null;
  const [showExoplanets, setShowExoplanets] = useState(false);
  const [shownExoplanetGroups, setShownExoplanetGroups] = useState<readonly ExoplanetGroup[]>(exoplanetGroupIds);
  const [exoplanetChoice, setExoplanetChoice] = useState<ExoplanetSystem | null>(null);
  const [selectedExoplanet, setSelectedExoplanet] = useState<ExoplanetSystem | null>(null);
  const [exoplanetMenuOpen, setExoplanetMenuOpen] = useState(false);
  const exoplanetSystems = useDataset(exoplanetCatalog, showExoplanets || exoplanetMenuOpen) ?? featuredExoplanets;
  const [showSkyEvents, setShowSkyEvents] = useState(false);
  const [shownSkyEventGroups, setShownSkyEventGroups] = useState<readonly SkyEventGroup[]>(skyEventGroupIds);
  const [skyEventChoice, setSkyEventChoice] = useState<SkyEvent | null>(null);
  const [selectedSkyEvent, setSelectedSkyEvent] = useState<SkyEvent | null>(null);
  const [skyEventMenuOpen, setSkyEventMenuOpen] = useState(false);
  const skyEvents = useDataset(skyEventCatalog, showSkyEvents || skyEventMenuOpen || skyEventChoice !== null);
  const viewedSkyEvent = constellationView ? selectedSkyEvent : null;
  const [showSurfaceLabels, setShowSurfaceLabels] = useState(false);
  const [surfaceChoice, setSurfaceChoice] = useState<SurfaceFeature | null>(null);
  const [selectedSurface, setSelectedSurface] = useState<SurfaceFeature | null>(null);
  const [surfaceMenuOpen, setSurfaceMenuOpen] = useState(false);
  const [bodyAtlas, setBodyAtlas] = useState<SurfaceBody | null>(null);
  const [scaleRequest, setScaleRequest] = useState(0);
  const surfaces = useDataset(surfaceCatalog, showSurfaceLabels || surfaceMenuOpen || bodyAtlas !== null || surfaceChoice !== null);
  const surfaceLabels = useSurfaceLabels();
  const surfaceFlashlight = useRef(false);
  const surfaceScroll = useRef(false);
  const romanMarker = useRef<HTMLDivElement>(null);
  const l2Marker = useRef<HTMLDivElement>(null);
  const roadsterMarker = useRef<HTMLDivElement>(null);
  const voyagerMarkers = useRef<Record<VoyagerId, RefObject<HTMLDivElement | null>>>({
    "voyager-1": createRef<HTMLDivElement>(),
    "voyager-2": createRef<HTMLDivElement>(),
  }).current;
  const solarProbeMarkers = useRef<Record<SolarProbeId, RefObject<HTMLDivElement | null>>>({
    parker: createRef<HTMLDivElement>(),
    "solar-orbiter": createRef<HTMLDivElement>(),
  }).current;
  const jupiterCruiseMarkers = useRef<Record<JupiterCruiseId, RefObject<HTMLDivElement | null>>>({
    "europa-clipper": createRef<HTMLDivElement>(),
    juice: createRef<HTMLDivElement>(),
  }).current;
  const smallBodyCraftMarker = useRef<HTMLDivElement>(null);
  // A page has at most 15 targets on screen at once (the Shoemaker-Levy 9 fragments, early in July 1994; Lucy has seven).
  const smallBodyTargetMarkers = useRef(Array.from({ length: 16 }, () => createRef<HTMLDivElement>())).current;
  const voyagerPhotoAnchors = useRef(Object.fromEntries(voyagerPhotos.map(photo => [photo.id, createRef<HTMLDivElement>()]))).current;
  const sizeCompareLabels = useRef(Object.fromEntries(sizeCompareBodies.map(body => [body.id, createRef<HTMLDivElement>()]))).current;
  const [telescopeMarkers] = useState(() => Object.fromEntries(additionalTelescopes.map(id => [id, createRef<HTMLDivElement>()])) as Record<typeof additionalTelescopes[number], ReturnType<typeof createRef<HTMLDivElement>>>);
  const earthMarker = useRef<HTMLDivElement>(null);
  const moonMarker = useRef<HTMLDivElement>(null);
  const sunMarker = useRef<HTMLDivElement>(null);
  const phobosMarker = useRef<HTMLDivElement>(null);
  const deimosMarker = useRef<HTMLDivElement>(null);
  const marsMoonMarkers = { phobos: phobosMarker, deimos: deimosMarker };
  const ioMarker = useRef<HTMLDivElement>(null);
  const europaMarker = useRef<HTMLDivElement>(null);
  const ganymedeMarker = useRef<HTMLDivElement>(null);
  const callistoMarker = useRef<HTMLDivElement>(null);
  const [saturnMoonMarkers] = useState(() => Object.fromEntries(saturnMoonIds.map(id => [id, createRef<HTMLDivElement>()])) as Record<SaturnMoonId, ReturnType<typeof createRef<HTMLDivElement>>>);
  const [uranusMoonMarkers] = useState(() => Object.fromEntries(uranusMoonIds.map(id => [id, createRef<HTMLDivElement>()])) as Record<UranusMoonId, ReturnType<typeof createRef<HTMLDivElement>>>);
  const [neptuneMoonMarkers] = useState(() => Object.fromEntries(neptuneMoonIds.map(id => [id, createRef<HTMLDivElement>()])) as Record<NeptuneMoonId, ReturnType<typeof createRef<HTMLDivElement>>>);
  const [plutoMoonMarkers] = useState(() => Object.fromEntries(plutoMoonIds.map(id => [id, createRef<HTMLDivElement>()])) as Record<PlutoMoonId, ReturnType<typeof createRef<HTMLDivElement>>>);
  const jupiterMoonMarkers = { io: ioMarker, europa: europaMarker, ganymede: ganymedeMarker, callisto: callistoMarker };
  const [dwarfMarkers] = useState(() => Object.fromEntries(smallBodyMissions.filter(item => item.kind === "dwarf").map(item => [item.id, createRef<HTMLDivElement>()])));
  const planetMarkers = useMemo(
    () =>
      Object.fromEntries(
        planetIds.map((id) => [id, createRef<HTMLDivElement>()]),
      ) as PlanetMarkers,
    [],
  );
  const [visitIndex, setVisitIndex] = useState<number | null>(null);
  const [overlayOpacity, setOverlayOpacity] = useState(1);
  const [visitsPlaying, setVisitsPlaying] = useState(false);
  useEffect(() => {
    const pauseHiddenReplays = () => {
      if (!document.hidden) return;
      setMarsPlaying(false);
      setMercuryPlaying(false);
      setVenusPlaying(false);
      setGiantPlanetPlaying(false);
      setLunarPlaying(false);
      setEarthLaunchPlaying(false);
      setVisitsPlaying(false);
    };
    document.addEventListener("visibilitychange", pauseHiddenReplays);
    return () => document.removeEventListener("visibilitychange", pauseHiddenReplays);
  }, []);
  const viewport = useRef<HTMLElement>(null);
  const overviewAnchor = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const constellationMenu = useRef<HTMLDetailsElement>(null);
  const exoplanetMenu = useRef<HTMLDetailsElement>(null);
  const skyEventMenu = useRef<HTMLDetailsElement>(null);
  const surfaceMenu = useRef<HTMLDetailsElement>(null);
  const missionsToggle = useRef<HTMLButtonElement>(null);
  const upcomingToggle = useRef<HTMLButtonElement>(null);
  const drawerToggles = useRef<HTMLDivElement>(null);
  const [backSlot, setBackSlot] = useState<HTMLElement | null>(null);
  const [drawerHead, setDrawerHead] = useState(0);
  // The Missions drawer starts below the toggle strip, which grows when back buttons wrap onto a second row.
  useLayoutEffect(() => {
    const strip = drawerToggles.current;
    if (!strip) return;
    const measure = () => setDrawerHead(Math.ceil(strip.offsetTop + strip.offsetHeight + 8));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    return () => observer.disconnect();
  }, []);
  const [upcomingOpen, setUpcomingOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const tutorialPanels = useRef({ missions: false, upcoming: false });
  const offeredTutorial = useRef(false);
  const showMissions = () => {
    setMobileViewsOpen(false);
    setUpcomingOpen(false);
    setMissionsOpen(true);
  };
  const openTutorial = useCallback(() => {
    tutorialPanels.current = { missions: missionsOpen, upcoming: upcomingOpen };
    setTutorialOpen(true);
  }, [missionsOpen, upcomingOpen]);
  const closeTutorial = useCallback((status: "done" | "skipped") => {
    rememberTutorial(status);
    setMobileViewsOpen(false);
    setMobileReadoutOpen(false);
    setMissionsOpen(tutorialPanels.current.missions);
    setUpcomingOpen(tutorialPanels.current.upcoming);
    setTutorialOpen(false);
  }, [setMissionsOpen]);
  const showTutorialStep = useCallback((id: string) => {
    setMobileReadoutOpen(id === "readout");
    setMobileViewsOpen(id === "orbits" || id === "cameras" || id === "menus");
    if (id === "missions") {
      setUpcomingOpen(false);
      setMissionsOpen(true);
    } else if (id === "upcoming") {
      setMissionsOpen(false);
      setUpcomingOpen(true);
    } else {
      setMissionsOpen(false);
      setUpcomingOpen(false);
    }
  }, [setMissionsOpen]);
  const technical = useRef<HTMLDetailsElement>(null);
  const focusNext = useRef(false);
  const earthReplay = stage === "epic-flight" || stage === "epic";
  const lunarReplay = stage === "lunar-flight" || stage === "lunar";
  const earthObsReplay = stage === "earth-obs-flight" || stage === "earth-obs";
  const mercuryReplay = stage === "mercury-flight" || stage === "mercury";
  const venusReplay = stage === "venus-flight" || stage === "venus";
  const marsPhotoReplay = stage === "mars-photo-flight" || stage === "mars-photo";
  const jupiterReplay = stage === "jupiter-photo-flight" || stage === "jupiter-photo";
  const saturnReplay = stage === "saturn-photo-flight" || stage === "saturn-photo";
  const uranusReplay = stage === "uranus-photo-flight" || stage === "uranus-photo";
  const neptuneReplay = stage === "neptune-photo-flight" || stage === "neptune-photo";
  const plutoReplay = stage === "pluto-photo-flight" || stage === "pluto-photo";
  const surfaceReplay = earthReplay || lunarReplay || earthObsReplay || mercuryReplay || venusReplay || marsPhotoReplay || jupiterReplay || saturnReplay || uranusReplay || neptuneReplay || plutoReplay;
  const slewing =
    stage === "slew" || stage === "epic-flight" || stage === "lunar-flight" || stage === "earth-obs-flight" || stage === "mercury-flight" || stage === "venus-flight" || stage === "mars-photo-flight" || stage === "jupiter-photo-flight" || stage === "saturn-photo-flight" || stage === "uranus-photo-flight" || stage === "neptune-photo-flight" || stage === "pluto-photo-flight";
  const replay = surfaceReplay || stage === "slew" || stage === "replay";
  const viewingEarth = !replay && !lunarHistory && !earthLaunch && preset === "earth";
  const showEarthFlashlightNotice = () => {
    setFlashlight(false);
    setFlashlightNotice(true);
    if (flashlightNoticeTimer.current !== null) window.clearTimeout(flashlightNoticeTimer.current);
    flashlightNoticeTimer.current = window.setTimeout(() => {
      setFlashlightNotice(false);
      flashlightNoticeTimer.current = null;
    }, 3000);
  };
  const toggleFlashlight = () => {
    if (viewingEarth) {
      showEarthFlashlightNotice();
      return;
    }
    setFlashlightNotice(false);
    surfaceFlashlight.current = false;
    setFlashlight(enabled => !enabled);
  };
  useEffect(() => () => {
    if (flashlightNoticeTimer.current !== null) window.clearTimeout(flashlightNoticeTimer.current);
  }, []);
  useEffect(() => {
    if (!viewingEarth) return;
    setFlashlight(false);
  }, [viewingEarth]);
  useEffect(() => {
    if (viewingEarth) return;
    setFlashlightNotice(false);
  }, [viewingEarth]);
  useEffect(() => {
    if (!viewAvailable) return;
    const onFlashlightKey = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.key.toLowerCase() !== "f") return;
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest("input, select, textarea, dialog"))) return;
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      toggleFlashlight();
    };
    window.addEventListener("keydown", onFlashlightKey);
    return () => window.removeEventListener("keydown", onFlashlightKey);
  }, [viewAvailable, viewingEarth]);
  useEffect(() => {
    if (offeredTutorial.current) return;
    offeredTutorial.current = true;
    if (replay || lunarHistory || marsFlight || mercuryFlight || venusFlight || giantPlanetFlight || earthLaunch || window.location.hash.includes("replay=")) return;
    if (!tutorialStatus()) openTutorial();
  }, [replay, lunarHistory, marsFlight, mercuryFlight, venusFlight, giantPlanetFlight, earthLaunch, openTutorial]);
  const activeVisit =
    visitIndex === null ? null : observation.visits[visitIndex];
  const shareHash = replay
    ? earthReplay && earthPhoto ? replayHash(earthPhoto.file)
      : lunarReplay && moonPhoto ? replayHash(moonPhoto.file)
        : earthObsReplay && earthObservationPhoto ? replayHash(earthObservationPhoto.id)
        : jupiterReplay && jupiterPhoto ? replayHash(jupiterPhoto.id)
        : saturnReplay && saturnPhoto ? replayHash(saturnPhoto.id)
        : uranusReplay && uranusPhoto ? replayHash(uranusPhoto.id)
        : neptuneReplay && neptunePhoto ? replayHash(neptunePhoto.id)
        : plutoReplay && plutoPhoto ? replayHash(plutoPhoto.id)
        : mercuryReplay && mercuryPhoto ? replayHash(mercuryPhoto.id)
        : venusReplay && venusPhoto ? replayHash(venusPhoto.id)
        : marsPhotoReplay && marsReplayPhoto ? replayHash(marsReplayPhoto.id)
        : !surfaceReplay ? replayHash(observation.id, activeVisit?.id) : null
    : telescopeImage && !telescopeImage.observation ? replayHash(telescopeImage.id) : null;
  const romanParts = useDataset(romanComponents, activeVisit !== null && observation.telescope === "roman");
  const activeParts = activeVisit ? romanParts?.observations[observation.id]?.visits[activeVisit.id] : undefined;
  const pointing = useMemo(
    () => activeVisit ?? skyCoordinates(imageCenter(observation.wcs)),
    [activeVisit, observation],
  );
  const originVisit = activeVisit ?? observation.visits[0] ?? observation.reference!;
  const replayPosition = spacecraftPosition(observation, activeVisit);
  const skyOnly = isSkyOnlyReplay(observation, activeVisit);
  const observationTelescope = telescopes[observation.telescope];
  const lastVisitIndex = observation.visits.length - 1;

  useEffect(() => {
    if (!visitsPlaying || stage !== "replay" || visitIndex === null) return;
    const timer = window.setTimeout(() => {
      const next = visitIndex + 1;
      setVisitIndex(next);
      if (next === lastVisitIndex) setVisitsPlaying(false);
    }, visitStepDelay(lastVisitIndex + 1));
    return () => window.clearTimeout(timer);
  }, [stage, visitIndex, visitsPlaying, lastVisitIndex]);
  const replayStamp =
    jupiterReplay && jupiterPhoto ? jupiterPhoto.date :
    saturnReplay && saturnPhoto ? saturnPhoto.date :
    uranusReplay && uranusPhoto ? uranusPhoto.date :
    neptuneReplay && neptunePhoto ? neptunePhoto.date :
    plutoReplay && plutoPhoto ? plutoPhoto.date :
    earthObsReplay && earthObservationPhoto ? earthObservationPhoto.date :
    earthReplay && earthPhoto
      ? earthPhoto.date
      : lunarReplay && moonPhoto
        ? moonPhoto.date
        : mercuryReplay && mercuryPhoto
          ? mercuryPhoto.date
          : venusReplay && venusPhoto
            ? venusPhoto.date
            : marsPhotoReplay && marsReplayPhoto
              ? marsReplayPhoto.date
        : replayTimestamp(observation, activeVisit) || originVisit.start;
  const replayDate = useMemo(() => new Date(replayStamp), [replayStamp]);
  const missionEpoch = lunarHistory ? historyEpoch(lunarHistory)
    : marsFlight ? trackFor(marsFlight.flight.id).start + marsFlight.elapsed
    : mercuryFlight ? mercuryTrackFor(mercuryFlight.flight.id).start + mercuryFlight.elapsed
    : venusFlight ? venusTrackFor(venusFlight.flight.id).start + venusFlight.elapsed
    : giantPlanetFlight ? giantPlanetTrackFor(giantPlanetFlight.flight.id).start + giantPlanetFlight.elapsed
    : earthLaunch ? earthLaunchTime(earthLaunch.progress) : null;
  const missionDate = useMemo(
    () => (missionEpoch === null ? null : new Date(missionEpoch)),
    [missionEpoch],
  );
  const voyagerDate = useMemo(
    () => (voyagerMoment === null ? null : new Date(voyagerMoment)),
    [voyagerMoment],
  );
  const skyEventDate = useMemo(
    () => (viewedSkyEvent ? new Date(viewedSkyEvent.time) : null),
    [viewedSkyEvent],
  );
  const sceneDate = missionDate ?? (replay ? replayDate : voyagerDate ?? skyEventDate ?? time);
  // Large ephemeris chunks load on demand. The values are memo dependencies so positions refresh on arrival.
  const voyagerRows = useDataset(voyagerEphemerides, preset.includes("voyager") || voyagerPaths["voyager-1"] || voyagerPaths["voyager-2"]);
  const solarProbeRows = useDataset(solarProbeEphemerides, preset.includes("parker") || preset.includes("solar-orbiter") || solarProbePaths.parker || solarProbePaths["solar-orbiter"]);
  const jupiterCruiseRows = useDataset(jupiterCruiseEphemerides, preset.includes("europa-clipper") || preset.includes("juice") || jupiterCruisePaths["europa-clipper"] || jupiterCruisePaths.juice);
  const giantTracks = useDataset(giantPlanetArchive, giantPlanetFlight !== null);
  const marsTracks = useDataset(marsTrackArchive, marsFlight !== null || bodyMission === "mars" || preset === "planet-mars");
  const mercuryTracks = useDataset(mercuryTrackArchive, mercuryFlight !== null || bodyMission === "mercury" || preset === "planet-mercury");
  const roverRouteData = useDataset(roverRoutes, bodyMission === "mars" || preset === "planet-mars" || marsOverlay !== null);
  const roadsterRows = useDataset(roadsterEphemerides);
  const telescopeData = useDataset(telescopeTracks);
  useEffect(() => prefetchWhenIdle([voyagerEphemerides, giantPlanetArchive, solarProbeEphemerides, jupiterCruiseEphemerides, marsTrackArchive, mercuryTrackArchive, roverRoutes, roadsterEphemerides], 12000), []);
  const bodies = useMemo(() => {
    const system = solarSystemAt(sceneDate);
    system.uranusMoons = uranusEncounterPositions(system, sceneDate.getTime());
    system.neptuneMoons = neptuneEncounterPositions(system, sceneDate.getTime());
    system.plutoMoons = plutoEncounterPositions(system, sceneDate.getTime());
    if (jupiterReplay && jupiterPhoto?.moonOffsetKm) {
      system.jupiterMoons.europa = geocentricScenePosition(jupiterPhoto.moonOffsetKm).add(system.planets.jupiter.position);
    }
    if (saturnReplay && saturnPhoto?.moonOffsetKm && (saturnPhoto.body === "enceladus" || saturnPhoto.body === "titan")) {
      system.saturnMoons[saturnPhoto.body] = geocentricScenePosition(saturnPhoto.moonOffsetKm).add(system.planets.saturn.position);
    }
    if (uranusReplay && uranusPhoto?.moonOffsetKm && uranusPhoto.body === "miranda") {
      system.uranusMoons.miranda = geocentricScenePosition(uranusPhoto.moonOffsetKm).add(system.planets.uranus.position);
    }
    if (neptuneReplay && neptunePhoto?.moonOffsetKm && neptunePhoto.body === "triton") {
      system.neptuneMoons.triton = geocentricScenePosition(neptunePhoto.moonOffsetKm).add(system.planets.neptune.position);
    }
    if (plutoReplay && plutoPhoto?.moonOffsetKm && plutoPhoto.body === "charon") {
      system.plutoMoons.charon = geocentricScenePosition(plutoPhoto.moonOffsetKm).add(system.planets.pluto.position);
    }
    return system;
  }, [giantTracks, jupiterPhoto, jupiterReplay, saturnPhoto, saturnReplay, uranusPhoto, uranusReplay, neptunePhoto, neptuneReplay, plutoPhoto, plutoReplay, sceneDate]);
  const roadsterPosition = useMemo(() => roadsterOffset(sceneDate.getTime())?.add(bodies.sun) ?? null, [sceneDate, bodies.sun, roadsterRows]);
  const voyagerPositions = useMemo(() => {
    const epoch = sceneDate.getTime();
    return {
      "voyager-1": voyagerOffset("voyager-1", epoch)?.add(bodies.sun) ?? null,
      "voyager-2": voyagerOffset("voyager-2", epoch)?.add(bodies.sun) ?? null,
    };
  }, [sceneDate, bodies.sun, voyagerRows]);
  const voyagerSpeeds = useMemo(() => {
    const epoch = sceneDate.getTime();
    return { "voyager-1": voyagerSpeed("voyager-1", epoch), "voyager-2": voyagerSpeed("voyager-2", epoch) };
  }, [sceneDate, voyagerRows]);
  const solarProbePositions = useMemo(() => {
    const epoch = sceneDate.getTime();
    return {
      parker: solarProbeOffset("parker", epoch)?.add(bodies.sun) ?? null,
      "solar-orbiter": solarProbeOffset("solar-orbiter", epoch)?.add(bodies.sun) ?? null,
    };
  }, [sceneDate, bodies.sun, solarProbeRows]);
  const solarProbeSpeeds = useMemo(() => {
    const epoch = sceneDate.getTime();
    return { parker: solarProbeSpeed("parker", epoch), "solar-orbiter": solarProbeSpeed("solar-orbiter", epoch) };
  }, [sceneDate, solarProbeRows]);
  const solarProbeId: SolarProbeId | null = preset === "inspect-parker" || preset === "parker-path" ? "parker"
    : preset === "inspect-solar-orbiter" || preset === "solar-orbiter-path" ? "solar-orbiter" : null;
  const jupiterCruisePositions = useMemo(() => {
    const epoch = sceneDate.getTime();
    return {
      "europa-clipper": jupiterCruiseOffset("europa-clipper", epoch)?.add(bodies.sun) ?? null,
      juice: jupiterCruiseOffset("juice", epoch)?.add(bodies.sun) ?? null,
    };
  }, [sceneDate, bodies.sun, jupiterCruiseRows]);
  const jupiterCruiseSpeeds = useMemo(() => {
    const epoch = sceneDate.getTime();
    return { "europa-clipper": jupiterCruiseSpeed("europa-clipper", epoch), juice: jupiterCruiseSpeed("juice", epoch) };
  }, [sceneDate, jupiterCruiseRows]);
  const jupiterCruiseId: JupiterCruiseId | null = preset === "inspect-europa-clipper" || preset === "europa-clipper-path" ? "europa-clipper"
    : preset === "inspect-juice" || preset === "juice-path" ? "juice" : null;
  const jupiterCruiseLayer = useMemo<JupiterCruiseLayer>(() => ({
    positions: jupiterCruisePositions,
    markers: jupiterCruiseMarkers,
    showPath: constellationView ? { "europa-clipper": false, juice: false } : jupiterCruisePaths,
    inspect: preset === "inspect-europa-clipper" ? "europa-clipper" : preset === "inspect-juice" ? "juice" : null,
  }), [jupiterCruisePositions, jupiterCruiseMarkers, constellationView, jupiterCruisePaths, preset]);
  const solarProbeLayer = useMemo<SolarProbeLayer>(() => ({
    positions: solarProbePositions,
    markers: solarProbeMarkers,
    showPath: constellationView ? { parker: false, "solar-orbiter": false } : solarProbePaths,
    inspect: preset === "inspect-parker" ? "parker" : preset === "inspect-solar-orbiter" ? "solar-orbiter" : null,
  }), [solarProbePositions, solarProbeMarkers, constellationView, solarProbePaths, preset]);
  // Comets and asteroids: only the mission whose page is open is drawn, so each mission's data loads on demand.
  const smallBodyActive = preset === "small-body" && !constellationView;
  const smallBodyInfo = smallBodyMission(smallBodyId)!;
  const smallBodyFocusTarget = smallBodyInfo.targets.find(target => target.key === smallBodyFocus) ?? smallBodyInfo.targets[0];
  const smallBodyFocusName = smallBodyFocusTarget?.kind === "moon" ? smallBodyFocusTarget.name : smallBodyInfo.name;
  // Every mission page opens at its top, whatever the drawer was scrolled to on the previous page.
  const missionPageKey = [preset, bodyMission, destinationPage, smallBodyActive ? smallBodyId + ":" + (smallBodyFocus ?? "") : ""].join("|");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (surfaceScroll.current && surfaceMenu.current) surfaceMenu.current.scrollIntoView({ block: "start" });
      else missionsDrawer.current?.querySelector(".mission-content")?.scrollTo({ top: 0 });
      surfaceScroll.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [missionPageKey]);
  const smallBodyRows = useDataset(smallBodyDataset(smallBodyId), smallBodyActive);
  const beltRows = useDataset(asteroidBelt, beltGroups.some(group => showBelt[group]) || galaxyView);
  const smallBodyLayer = useMemo<SmallBodyLayerState | null>(() => {
    if (!smallBodyActive || !smallBodyInfo) return null;
    const epoch = sceneDate.getTime();
    const targets = smallBodyInfo.targets.flatMap(target => {
      const place = targetOffset(smallBodyRows, target.key, epoch);
      return place ? [{
        key: target.key, name: target.name, kind: target.kind, tint: target.tint, position: place.add(bodies.sun),
        physical: targetPhysical(smallBodyRows, target.key, target.extentKm, target.published),
        velocity: targetVelocity(smallBodyRows, target.key, epoch),
      }] : [];
    });
    return {
      mission: smallBodyInfo.id, color: smallBodyInfo.color, data: smallBodyRows,
      craft: craftOffset(smallBodyRows, epoch)?.add(bodies.sun) ?? null,
      targets, craftMarker: smallBodyCraftMarker, targetMarkers: smallBodyTargetMarkers,
      showPath: !selectedSmallBodyEvent,
      pathKeys: smallBodyInfo.object ? smallBodyInfo.targets.map(target => target.key) : undefined,
      hideTargetPaths: smallBodyInfo.kind === "dwarf",
    };
  }, [smallBodyActive, smallBodyInfo, smallBodyRows, sceneDate, bodies.sun, smallBodyTargetMarkers, selectedSmallBodyEvent]);
  const roadsterView = preset === "inspect-roadster" || preset === "roadster-orbit" || earthLaunch !== null;
  const voyagerId: VoyagerId | null = preset === "inspect-voyager-1" || preset === "voyager-1-path" ? "voyager-1"
    : preset === "inspect-voyager-2" || preset === "voyager-2-path" ? "voyager-2" : null;
  // The solar probes use the same Overview paths, so one call clears them all.
  const hideVoyagerPaths = () => {
    setVoyagerPaths({ "voyager-1": false, "voyager-2": false });
    setSolarProbePaths({ parker: false, "solar-orbiter": false });
    setJupiterCruisePaths({ "europa-clipper": false, juice: false });
  };
  const roadsterDistance = roadsterView ? roadsterDistanceTraveled(sceneDate.getTime()) : null;
  const romanPosition = useMemo(
    () => currentRomanPosition(sceneDate.getTime()),
    [sceneDate],
  );
  const { samples: issOrbit, failed: issOrbitFailed } = useIssOrbit(!replay);
  const otherTelescopes = useMemo(() => Object.fromEntries(additionalTelescopes.map(id =>
    [id, telescopePosition(id, sceneDate.getTime(), issOrbit)])) as Record<typeof additionalTelescopes[number], number[] | null>, [sceneDate, issOrbit, telescopeData]);
  const telescopePositions = { roman: romanPosition, ...otherTelescopes };
  const extraTelescope = additionalTelescopes.find(id => preset === `inspect-${id}`) ?? null;
  const featuredTelescope = telescopes[selectedTelescope];
  const [telescopePhotoLimits, setTelescopePhotoLimits] = useState({ roman: galleryInitial, hubble: galleryInitial, webb: galleryInitial, chandra: galleryInitial, euclid: galleryInitial, tess: galleryInitial, spitzer: galleryInitial, gaia: galleryInitial, kepler: galleryInitial, iss: galleryInitial });
  const telescopePhotos = observations.filter(item => item.telescope === selectedTelescope);
  const telescopePhotoLimit = telescopePhotoLimits[selectedTelescope];
  const stationGallery = selectedTelescope === "iss";
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const issPreview = coarsePointer || !detailedIss;
  const releasePhotos = telescopeGalleryImages.filter(photo => photo.telescope === selectedTelescope);
  const hiddenPhotoCount = Math.max(0, (stationGallery ? issPhotos.length : telescopePhotos.length) - telescopePhotoLimit)
    + Math.max(0, releasePhotos.length - telescopePhotoLimit);
  const comparisonImages = observationComparisonImages(observation.id);
  const featuredPosition = telescopePositions[selectedTelescope];
  const hasIssPosition = otherTelescopes.iss !== null;
  useEffect(() => {
    if (stage !== "telescope" || selectedTelescope !== "iss" || preset !== "earth" || !hasIssPosition) return;
    setPreset("inspect-iss");
    setCommand({ action: "inspect-iss" });
  }, [stage, selectedTelescope, preset, hasIssPosition]);
  const featuredCoverage = selectedTelescope === "roman" ? currentCoverage : telescopeCoverage(selectedTelescope, issOrbit);
  const scale = useMemo(
    () => replay || lunarHistory || marsFlightId || mercuryFlightId || venusFlightId || giantPlanetFlightId ? null : overviewScale(preset, bodies, romanPosition),
    [replay, lunarHistory, marsFlightId, mercuryFlightId, venusFlightId, giantPlanetFlightId, preset, bodies, romanPosition],
  );
  const viewedId = preset.startsWith("planet-") ? preset.slice(7) : "";
  const focusMarker = replay || inspectedCraft ? null
    : jupiterCruiseId ?? solarProbeId ?? voyagerId
    ?? (preset === "inspect-roadster" ? "roadster" : null)
    ?? (preset.startsWith("inspect-") && preset !== "inspect-moon" && preset !== "inspect-sun" ? preset.slice("inspect-".length) : null)
    ?? (preset === "inspect-moon" || preset === "moon" ? "moon" : preset === "inspect-sun" ? "sun" : preset === "earth" ? "earth" : null)
    ?? (viewedId || null)
    ?? (smallBodyActive ? (smallBodyView === "craft" ? smallBodyId : smallBodyFocus) : null);
  const earthMoonActive = !replay && !lunarHistory && (preset === "earth" || preset === "moon" || preset === "inspect-moon");
  // Keep Mars HD textures during framed photo replay (replay otherwise suppresses planet detail).
  const marsActive = !lunarHistory && (
    marsPhotoReplay
    || (!replay && (viewedId === "mars" || isMarsMoonId(viewedId)))
  );
  const saturnMoon = isSaturnMoonId(viewedId) ? viewedId : null;
  const saturnActive = saturnReplay || (!replay && !lunarHistory && (viewedId === "saturn" || saturnMoon !== null));
  useEffect(() => {
    if (!saturnActive) {
      setShowAllSaturnMoons(false);
      setShowSaturnShepherds(false);
      setShowSaturnRings(true);
    }
  }, [saturnActive]);
  const uranusMoon = isUranusMoonId(viewedId) ? viewedId : null;
  const uranusActive = uranusReplay || (!replay && !lunarHistory && (viewedId === "uranus" || uranusMoon !== null));
  useEffect(() => {
    if (!uranusActive) {
      setShowAllUranusMoons(false);
      setShowUranusRingMoons(false);
    }
  }, [uranusActive]);
  const neptuneMoon = isNeptuneMoonId(viewedId) ? viewedId : null;
  const plutoMoon = isPlutoMoonId(viewedId) ? viewedId : null;
  const neptuneActive = neptuneReplay || (!replay && !lunarHistory && (viewedId === "neptune" || neptuneMoon !== null));
  const plutoActive = plutoReplay || (!replay && !lunarHistory && (viewedId === "pluto" || plutoMoon !== null));
  useEffect(() => {
    if (!neptuneActive) {
      setShowAllNeptuneMoons(false);
      setShowNeptuneArcs(false);
    }
  }, [neptuneActive]);
  const jupiterActive = jupiterReplay || (!replay && !lunarHistory && (viewedId === "jupiter" || isJupiterMoonId(viewedId)));
  useEffect(() => {
    if (!jupiterActive) setShowAllJupiterMoons(false);
  }, [jupiterActive]);
  const moonSystemActive = earthMoonActive || marsActive || jupiterActive || saturnActive || uranusActive || neptuneActive || plutoActive;
  useEffect(() => {
    if (!moonSystemActive) setHideMoonOrbits(false);
  }, [moonSystemActive]);
  const l2TelescopeSelected =
    selectedTelescope === "webb" || selectedTelescope === "roman" || selectedTelescope === "euclid";
  const l2RegionActive =
    showL2Region &&
    stage === "telescope" &&
    l2TelescopeSelected &&
    (preset === "wide" || preset === `inspect-${selectedTelescope}`);
  useEffect(() => {
    if (showL2Region && !l2RegionActive) setShowL2Region(false);
  }, [l2RegionActive, showL2Region]);
  const ringSystem = jupiterActive ? "jupiter" : uranusActive ? "uranus"
    : neptuneActive ? "neptune" : null;
  useEffect(() => { setHiddenRingSystem(null); }, [ringSystem]);
  const visibleRings = ringSystem && hiddenRingSystem !== ringSystem ? ringSystem : null;
  const viewedPlanet = isPlanetId(viewedId) ? planets[viewedId] : null;
  const surfaceBody = preset === "inspect-moon" || preset === "moon" ? "moon" as const : isSurfaceBody(viewedId) ? viewedId : null;
  const viewedSurface = selectedSurface && selectedSurface.body === surfaceBody ? selectedSurface : null;
  const bodyView =
    (preset === "constellation" ? (selectedSkyEvent?.name ?? (selectedExoplanet ? exoplanetName(selectedExoplanet) : selectedConstellation?.name)) : undefined) ??
    (voyagerId ? voyagerCraft[voyagerId].name : undefined) ??
    (solarProbeId ? solarProbeCraft[solarProbeId].name : undefined) ??
    (jupiterCruiseId ? jupiterCruiseCraft[jupiterCruiseId].name : undefined) ??
    (smallBodyActive ? smallBodyFocusName : undefined) ??
    (roadsterView ? roadsterName : undefined) ??
    (destinationPage ? spacecraftPage(destinationPage)?.name : undefined) ??
    (viewedSurface ? viewedSurface.name : undefined) ??
    (preset === "planet-mars" ? marsOverlay?.name : undefined) ?? viewedPlanet?.name ?? (isMarsMoonId(viewedId) ? marsMoons[viewedId].name : undefined) ??
    (neptuneMoon ? neptuneMoonRecord(neptuneMoon).name : undefined) ??
    (plutoMoon ? plutoMoonRecord(plutoMoon).name : undefined) ??
    (uranusMoon ? uranusMoonRecord(uranusMoon).name : undefined) ??
    (saturnMoon ? saturnMoonRecord(saturnMoon).name : undefined) ??
    (isJupiterMoonId(viewedId) ? jupiterMoonRecord(viewedId).name : undefined) ??
    (preset === "inspect-moon"
      ? "Moon"
      : preset === "inspect-sun"
        ? "Sun"
        : null);
  const trackRoman =
    !replay &&
    !lunarHistory &&
    (preset === "wide" || preset === "inspect-roman") &&
    romanPosition !== null;
  const viewFocus = (() => {
    if (marsFlight) return { kind: "mars-flight", replay: marsFlight } as const;
    if (mercuryFlight) return { kind: "mercury-flight", replay: mercuryFlight } as const;
    if (venusFlight) return { kind: "venus-flight", replay: venusFlight } as const;
    if (giantPlanetFlight) return { kind: "giant-planet-flight", replay: giantPlanetFlight } as const;
    if (lunarHistory)
      return { kind: "lunar-history", history: lunarHistory } as const;
    if (lunarReplay && moonPhoto)
      return { kind: "moon-photo", photo: moonPhoto } as const;
    if (earthObsReplay && earthObservationPhoto)
      return { kind: "earth-observation-photo", photo: earthObservationPhoto } as const;
    if (mercuryReplay && mercuryPhoto)
      return { kind: "mercury-photo", photo: mercuryPhoto } as const;
    if (venusReplay && venusPhoto)
      return { kind: "venus-photo", photo: venusPhoto } as const;
    if (jupiterReplay && jupiterPhoto)
      return { kind: "jupiter-photo", photo: jupiterPhoto } as const;
    if (saturnReplay && saturnPhoto)
      return { kind: "saturn-photo", photo: saturnPhoto } as const;
    if (uranusReplay && uranusPhoto)
      return { kind: "uranus-photo", photo: uranusPhoto } as const;
    if (neptuneReplay && neptunePhoto)
      return { kind: "neptune-photo", photo: neptunePhoto } as const;
    if (plutoReplay && plutoPhoto)
      return { kind: "pluto-photo", photo: plutoPhoto } as const;
    if (marsPhotoReplay && marsReplayPhoto)
      return { kind: "mars-photo", photo: marsReplayPhoto } as const;
    if (earthReplay && earthPhoto)
      return { kind: "earth-photo", photo: earthPhoto } as const;
    if (replay)
      return {
        kind: "sky",
        label: observation.name,
        pointing,
        visit: activeVisit !== null,
        position: replayPosition,
        telescope: observation.telescope,
        source: observation.source,
        skyOnly,
      } as const;
    if (extraTelescope) return {
      kind: "telescope", position: otherTelescopes[extraTelescope], telescope: extraTelescope, label: telescopes[extraTelescope].name,
    } as const;
    if (earthLaunch) return { kind: "roadster-launch", progress: earthLaunch.progress } as const;
    if (voyagerId) return {
      kind: "voyager", id: voyagerId, position: voyagerPositions[voyagerId], speed: voyagerSpeeds[voyagerId], label: voyagerCraft[voyagerId].name,
    } as const;
    if (solarProbeId) return {
      kind: "solar-probe", id: solarProbeId, position: solarProbePositions[solarProbeId], speed: solarProbeSpeeds[solarProbeId], label: solarProbeCraft[solarProbeId].name,
    } as const;
    if (jupiterCruiseId) return {
      kind: "jupiter-cruise", id: jupiterCruiseId, position: jupiterCruisePositions[jupiterCruiseId], speed: jupiterCruiseSpeeds[jupiterCruiseId], label: jupiterCruiseCraft[jupiterCruiseId].name,
    } as const;
    if (smallBodyActive) {
      const focusKey = smallBodyFocusTarget?.key ?? smallBodyInfo.targets[0].key;
      const focusPlace = smallBodyLayer?.targets.find(target => target.key === focusKey)?.position ?? null;
      return {
        kind: "small-body", mission: smallBodyInfo, position: smallBodyLayer?.craft ?? focusPlace ?? smallBodyLayer?.targets[0]?.position ?? null,
        speed: craftSpeed(smallBodyRows, sceneDate.getTime()) ?? targetSpeed(smallBodyRows, focusKey, sceneDate.getTime()), label: smallBodyFocusName,
      } as const;
    }
    if (roadsterView) return { kind: "roadster", position: roadsterPosition, distance: roadsterDistance, label: roadsterName } as const;
    if (preset === "size-compare") return { kind: "size-compare" } as const;
    if (viewedSkyEvent) return { kind: "sky-event", event: viewedSkyEvent } as const;
    if (preset === "constellation" && selectedExoplanet) return { kind: "exoplanet", system: selectedExoplanet } as const;
    if (preset === "constellation" && selectedConstellation) return { kind: "constellation", constellation: selectedConstellation } as const;
    if (preset === "system") return { kind: "system" } as const;
    if (preset === "galaxy") return { kind: "galaxy" } as const;
    if (preset === "wide" || preset === "inspect-roman") {
      return {
        kind: "telescope",
        telescope: "roman",
        position: romanPosition,
        label: preset === "wide" ? "Roman orbit" : "Roman",
      } as const;
    }
    if (isPlanetId(viewedId) || isMarsMoonId(viewedId) || isJupiterMoonId(viewedId) || isSaturnMoonId(viewedId) || isUranusMoonId(viewedId) || isNeptuneMoonId(viewedId) || isPlutoMoonId(viewedId))
      return { kind: "body", id: viewedId, label: viewedId === "mars" ? marsOverlay?.name : undefined } as const;
    if (preset === "moon")
      return { kind: "body", id: "moon", label: "Earth & Moon" } as const;
    if (preset === "solar")
      return { kind: "body", id: "sun", label: "Earth & Sun" } as const;
    return {
      kind: "body",
      id:
        preset === "inspect-moon"
          ? "moon"
          : preset === "inspect-sun"
            ? "sun"
            : "earth",
    } as const;
  })();
  const activeModelGuide = !replay && !inspectedCraft && modelGuide && preset === `inspect-${modelGuide}`
    ? modelGuide : null;
  const guide = activeModelGuide ? modelGuides[activeModelGuide] : null;
  const guideName = activeModelGuide === "voyager-1" || activeModelGuide === "voyager-2"
    ? voyagerCraft[activeModelGuide].name : activeModelGuide ? telescopes[activeModelGuide].name : "";
  const openModelPart = modelPartIndex === null ? null : guide?.parts[modelPartIndex] ?? null;
  useEffect(() => {
    if (activeModelGuide) return;
    setModelGuide(null);
    setModelPartIndex(null);
  }, [activeModelGuide]);
  const loadingMarsAssets = [sceneLoading.mars && "Mars textures",
    ...marsMoonIds.map(id => sceneLoading[id] && marsMoons[id].name + " model")].filter(Boolean);
  const loadingJupiterAssets = jupiterMoonIds.map(id => sceneLoading[id] && jupiterMoonRecord(id).name + " model").filter(Boolean);
  const surfaceInView = viewFocus.kind === "body" ? viewFocus.id
    : viewFocus.kind === "jupiter-photo" || viewFocus.kind === "saturn-photo" || viewFocus.kind === "uranus-photo" || viewFocus.kind === "neptune-photo" || viewFocus.kind === "pluto-photo" ? viewFocus.photo.body
    : viewFocus.kind === "lunar-history" || viewFocus.kind === "moon-photo" ? "moon"
    : viewFocus.kind === "earth-photo" || viewFocus.kind === "earth-observation-photo" ? "earth" : null;
  const loadingMessage = !viewAvailable ? null
    : marsFlight && !marsTracks ? "Loading archived Mars positions"
    : mercuryFlight && !mercuryTracks ? "Loading archived Mercury positions"
    : roadsterView && !earthLaunch && !roadsterRows ? "Loading Roadster orbit data"
    : marsActive && loadingMarsAssets.length ? "Loading " + (loadingMarsAssets.length === 1 ? loadingMarsAssets[0] : "Mars textures and models")
    : plutoMoon && sceneLoading[plutoMoon] ? "Loading " + plutoMoonRecord(plutoMoon).name + " model"
    : neptuneMoon && sceneLoading[neptuneMoon] ? "Loading " + neptuneMoonRecord(neptuneMoon).name + " model"
    : uranusMoon && sceneLoading[uranusMoon] ? "Loading " + uranusMoonRecord(uranusMoon).name + " model"
    : saturnMoon && sceneLoading[saturnMoon] ? "Loading " + saturnMoonRecord(saturnMoon).name + " model"
    : jupiterActive && loadingJupiterAssets.length ? "Loading " + (loadingJupiterAssets.length === 1 ? loadingJupiterAssets[0] : "Jupiter moon models")
    : viewFocus.kind === "telescope" && sceneLoading[viewFocus.telescope] ? "Loading " + telescopes[viewFocus.telescope].name + " model"
    : surfaceInView && sceneLoading[surfaceInView] ? "Loading " + bodyName(surfaceInView) + " textures"
    : null;
  const arrive = useCallback(() => {
    if (document.activeElement?.id === "skip") focusNext.current = true;
    setStage((current) =>
      current === "epic-flight" || current === "epic"
        ? "epic"
        : current === "lunar-flight" || current === "lunar"
          ? "lunar"
          : current === "earth-obs-flight" || current === "earth-obs"
            ? "earth-obs"
            : current === "mercury-flight" || current === "mercury"
              ? "mercury"
              : current === "venus-flight" || current === "venus"
                ? "venus"
                : current === "mars-photo-flight" || current === "mars-photo"
                  ? "mars-photo"
                  : current === "jupiter-photo-flight" || current === "jupiter-photo"
                    ? "jupiter-photo"
                    : current === "saturn-photo-flight" || current === "saturn-photo"
                      ? "saturn-photo"
                      : current === "uranus-photo-flight" || current === "uranus-photo"
                        ? "uranus-photo"
                        : current === "neptune-photo-flight" || current === "neptune-photo"
                          ? "neptune-photo"
                          : current === "pluto-photo-flight" || current === "pluto-photo"
                            ? "pluto-photo"
                            : "replay",
    );
  }, []);

  const changeStage = (next: Stage) => {
    setMobileViewsOpen(false);
    setInspectedCraft(null);
    setTelescopeImage(null);
    searchFlight.current?.abort();
    setEarthLaunch(null);
    setEarthLaunchPlaying(false);
    setMarsFlight(null);
    setMarsPlaying(false);
    setMercuryFlight(null);
    setMercuryPlaying(false);
    setVenusFlight(null);
    setVenusPlaying(false);
    if (next !== "jupiter-photo" && next !== "jupiter-photo-flight") setJupiterPhoto(null);
    if (next !== "saturn-photo" && next !== "saturn-photo-flight") setSaturnPhoto(null);
    if (next !== "uranus-photo" && next !== "uranus-photo-flight") setUranusPhoto(null);
    if (next !== "neptune-photo" && next !== "neptune-photo-flight") setNeptunePhoto(null);
    if (next !== "pluto-photo" && next !== "pluto-photo-flight") setPlutoPhoto(null);
    if (next !== "mars-photo" && next !== "mars-photo-flight") setMarsReplayPhoto(null);
    if (next !== "earth-obs" && next !== "earth-obs-flight") setEarthObservationPhoto(null);
    setGiantPlanetFlight(null);
    setGiantPlanetPlaying(false);
    setLunarPlaying(false);
    setLunarHistory(null);
    setIssImageOpen(false);
    setShowIssCaptureLocation(false);
    setReplayLinkMessage(undefined);
    focusNext.current = true;
    if (next === "earth") setPreset("earth");
    else hideVoyagerPaths();
    setVoyagerMoment(null);
    setCommand(next === "earth" ? { action: "reset" } : null);
    setVisitsPlaying(false);
    if (next !== "telescope") setShowL2Region(false);
    setStage(next);
  };
  useEffect(() => {
    if (replay) return;
    setTime(new Date());
    const timer = window.setInterval(() => setTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [replay]);
  useEffect(() => {
    if (focusNext.current) {
      if (missionsOpen) heading.current?.focus({ preventScroll: Boolean(searchedPhoto) });
      focusNext.current = false;
    }
  }, [stage, bodyMission, destinationPage, missionsOpen, searchedPhoto, roadsterView, voyagerId, solarProbeId, jupiterCruiseId, smallBodyFocus]);

  useDetailsMemory(missionsDrawer, searchedPhoto !== null);
  useEffect(() => {
    if (missionsOpen) return;
    missionsDrawer.current?.querySelectorAll<HTMLMediaElement>("audio, video").forEach(media => media.pause());
  }, [missionsOpen]);

  const startReplay = (item: Observation, linkedVisit: number | null = null, immediate = false) => {
    setEarthPhoto(null);
    setSelectedTelescope(item.telescope);
    setObservation(item);
    setPreset("earth");
    setVisitIndex(linkedVisit);
    setOverlayOpacity(1);
    setTelescopeImage(null);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    changeStage(immediate || reduced || !viewAvailable ? "replay" : "slew");
  };

  useEffect(() => {
    if (!replay && !romanPosition && preset === "inspect-roman") {
      setPreset("earth");
      setCommand({ action: "reset" });
    }
  }, [romanPosition, preset, replay]);

  const choosePreset = (requested: CameraPreset, closest = false, modelParts?: CameraCommand["modelParts"], frame?: { body?: boolean; poles?: boolean }) => {
    if (stage === "shuttle") changeStage("earth");
    setMobileViewsOpen(false);
    setInspectedCraft(null);
    searchFlight.current?.abort();
    setEarthLaunch(null);
    setEarthLaunchPlaying(false);
    if (replay) {
      if (!surfaceReplay) {
        if (requested === "earth") changeStage("earth");
        return;
      }
      // Leave framed photo / EPIC / lunar photo stages so mission actions can take the camera.
      setEarthPhoto(null);
      setMoonPhoto(null);
      setEarthObservationPhoto(null);
      setMercuryPhoto(null);
      setVenusPhoto(null);
      setMarsReplayPhoto(null);
      setShowIssCaptureLocation(false);
      changeStage("earth");
    }
    setLunarPlaying(false);
    setLunarHistory(null);
    setVoyagerMoment(null);
    hideVoyagerPaths();
    const next =
      requested === "inspect-roman" && !currentRomanPosition(Date.now()) ? "wide" : requested;
    setMarsOverlay(null);
    setFocusedInnerPlanetSite(null);
    setFocusedHuygensSite(false);
    setMarsFlight(null);
    setMarsPlaying(false);
    setMercuryFlight(null);
    setMercuryPlaying(false);
    setVenusFlight(null);
    setVenusPlaying(false);
    setGiantPlanetFlight(null);
    setGiantPlanetPlaying(false);
    const stayingOnL2 =
      (next === "wide" && selectedTelescope === "roman") ||
      next === "inspect-webb" ||
      next === "inspect-roman" ||
      next === "inspect-euclid";
    if (!stayingOnL2) setShowL2Region(false);
    setSelectedSkyEvent(null);
    setSelectedSurface(null);
    if (surfaceFlashlight.current) {
      surfaceFlashlight.current = false;
      setFlashlight(false);
    }
    setPreset(next);
    setCommand({ action: next === "earth" ? "reset" : next, closest, modelParts,
      frameBody: frame?.body, framePoles: frame?.poles });
  };

  const selectShuttle = () => {
    changeStage("shuttle");
    setPreset("earth");
    setDestinationPage(null);
    setCommand({ action: "reset" });
    showMissions();
  };

  const viewConstellation = (constellation: Constellation) => {
    choosePreset("earth");
    setPreset("constellation");
    setSelectedConstellation(constellation);
    setSelectedExoplanet(null);
    setShowConstellations(true);
    setCommand({ action: "constellation", constellation });
    setMissionsOpen(false);
    viewport.current?.focus({ preventScroll: true });
  };

  const selectConstellationFromSky = (figure: number) => {
    const constellation = constellations[figure];
    setSelectedSkyEvent(null);
    setSelectedConstellation(constellation);
    setSelectedExoplanet(null);
    setConstellationSelection(constellation.id);
    setBodyMission(null);
    setDestinationPage(null);
    setStage("earth");
    showMissions();
    requestAnimationFrame(() => {
      if (constellationMenu.current) constellationMenu.current.open = true;
      missionsDrawer.current?.querySelector(".mission-content")?.scrollTo({ top: 0 });
    });
  };

  const viewExoplanet = (system: ExoplanetSystem) => {
    choosePreset("earth");
    setPreset("constellation");
    setSelectedConstellation(null);
    setSelectedExoplanet(system);
    setExoplanetChoice(system);
    setShownExoplanetGroups(groups => groups.includes(system.group) ? groups : [...groups, system.group]);
    setShowExoplanets(true);
    setCommand({ action: "constellation", exoplanet: system });
    setMissionsOpen(false);
    viewport.current?.focus({ preventScroll: true });
  };

  const openExoplanet = (system: ExoplanetSystem, fromSearch = false) => {
    if (fromSearch && (replay || stage !== "earth")) changeStage("earth");
    setSelectedSkyEvent(null);
    setSelectedConstellation(null);
    setSelectedExoplanet(system);
    setExoplanetChoice(system);
    setBodyMission(null);
    setDestinationPage(null);
    setStage("earth");
    showMissions();
    requestAnimationFrame(() => {
      if (exoplanetMenu.current) exoplanetMenu.current.open = true;
      exoplanetMenu.current?.scrollIntoView({ block: "start" });
    });
  };

  const toggleExoplanetGroup = (group: ExoplanetGroup) => {
    setShownExoplanetGroups(groups => groups.includes(group)
      ? (showExoplanets ? groups.filter(item => item !== group) : groups)
      : [...groups, group]);
    setShowExoplanets(true);
  };

  const viewSkyEvent = (event: SkyEvent) => {
    choosePreset("earth");
    setPreset("constellation");
    setSelectedConstellation(null);
    setSelectedExoplanet(null);
    setSelectedSkyEvent(event);
    setSkyEventChoice(event);
    setCommand({ action: "constellation", skyEvent: event });
    setMissionsOpen(false);
    viewport.current?.focus({ preventScroll: true });
  };

  const openSkyEvent = (event: SkyEvent, fromSearch = false) => {
    if (fromSearch && (replay || stage !== "earth")) changeStage("earth");
    setSelectedConstellation(null);
    setSelectedExoplanet(null);
    setSkyEventChoice(event);
    setBodyMission(null);
    setDestinationPage(null);
    setStage("earth");
    showMissions();
    requestAnimationFrame(() => {
      if (skyEventMenu.current) skyEventMenu.current.open = true;
      skyEventMenu.current?.scrollIntoView({ block: "start" });
    });
  };

  const viewSurface = (feature: SurfaceFeature) => {
    setSurfaceChoice(feature);
    if (!viewAvailable) return;
    const next = bodyPreset(feature.body);
    const manualLight = flashlight && !surfaceFlashlight.current;
    if (replay && !surfaceReplay) {
      changeStage("earth");
      setPreset(next);
    } else choosePreset(next);
    surfaceScroll.current = preset !== next;
    setSelectedSurface(feature);
    setShowSurfaceLabels(true);
    setCommand({ action: next === "earth" ? "reset" : next, surface: feature });
    if (!manualLight && surfaceInShadow(feature, bodies)) {
      surfaceFlashlight.current = true;
      setFlashlight(true);
    }
  };

  const toggleBodyAtlas = (body: SurfaceBody) => {
    if (bodyAtlas === body) {
      setBodyAtlas(null);
      setShowSurfaceLabels(false);
      return;
    }
    if (viewAvailable && (preset !== bodyPreset(body) || replayMode)) choosePreset(bodyPreset(body));
    setBodyAtlas(body);
    if (viewAvailable) setShowSurfaceLabels(true);
  };

  const openSurface = (feature: SurfaceFeature, fromSearch = false) => {
    if (!fromSearch && stage === "earth" && bodyMission === feature.body) {
      setBodyAtlas(feature.body);
      viewSurface(feature);
      showMissions();
      return;
    }
    if (fromSearch && (replay || stage !== "earth")) changeStage("earth");
    setBodyMission(null);
    setDestinationPage(null);
    setStage("earth");
    viewSurface(feature);
    showMissions();
    requestAnimationFrame(() => {
      if (surfaceMenu.current) surfaceMenu.current.open = true;
      surfaceMenu.current?.scrollIntoView({ block: "start" });
    });
  };

  const measureSurface = (feature: SurfaceFeature) => {
    if (viewedSurface !== feature) viewSurface(feature);
    setScaleRequest(count => count + 1);
  };

  const toggleSkyEventGroup = (group: SkyEventGroup) => {
    setShownSkyEventGroups(groups => groups.includes(group) ? groups.filter(item => item !== group) : [...groups, group]);
  };

  const jumpToBody = (body: BodyId) => {
    setShowL2Region(false);
    choosePreset(bodyPreset(body), false);
    viewport.current?.focus();
  };

  const openBodyMission = (body: BodyId | null) => {
    searchFlight.current?.abort();
    setBodyAtlas(shown => shown === body ? shown : null);
    setSearchedPhoto(null);
    setDestinationPage(null);
    setShowL2Region(false);
    // Leaving a mission / opening another always despawns craft Inspect.
    if (inspectedCraft !== null) {
      setInspectedCraft(null);
      if (body === null) {
        setPreset("earth");
        setCommand({ action: "reset" });
      }
    }
    if (lunarHistory && body !== "moon") {
      setLunarPlaying(false);
      setLunarHistory(null);
      setPreset("earth");
      setCommand({ action: "reset" });
    }
    showMissions();
    focusNext.current = true;
    if (body === bodyMission && stage === "earth") heading.current?.focus({ preventScroll: true });
    setBodyMission(body);
    if (body !== "moon") setSelectedLunarMission(null);
    if (replay) {
      changeStage("earth");
      if (body) {
        const next = bodyPreset(body);
        setPreset(next);
        setCommand({ action: next === "earth" ? "reset" : next });
      }
    } else setStage("earth");
  };

  const openLunarMission = (mission: LunarMission) => {
    openBodyMission("moon");
    setSelectedLunarMission(mission);
  };

  const selectMission = (body: BodyId) => {
    setSelectedLunarMission(null);
    openBodyMission(body);
    choosePreset(bodyPreset(body));
  };

  const toggleRings = (planet: RingPlanet) => {
    const enabled = visibleRings !== planet;
    if (enabled && ringSystem !== planet) selectMission(planet);
    setHiddenRingSystem(enabled ? null : planet);
    if (!enabled && planet === "neptune") setShowNeptuneArcs(false);
    if (enabled && (viewedId === planet || ringSystem !== planet) && !giantPlanetFlight) {
      setCommand({ action: `planet-${planet}`, frameRings: true });
    }
  };

  const toggleSaturnRings = () => {
    const enabled = !showSaturnRings;
    setShowSaturnRings(enabled);
    if (enabled && viewedId === "saturn" && !giantPlanetFlight) {
      setCommand({ action: "planet-saturn", frameRings: true });
    }
  };

  const toggleSaturnShepherds = () => {
    const enabled = !showSaturnShepherds;
    if (enabled && !saturnActive) selectMission("saturn");
    setShowSaturnShepherds(enabled);
    if (enabled) setShowSaturnRings(true);
    if (enabled && (viewedId === "saturn" || !saturnActive) && !giantPlanetFlight) {
      setCommand({ action: "planet-saturn", frameRings: true });
    }
  };

  const toggleUranusRingMoons = () => {
    const enabled = !showUranusRingMoons;
    if (enabled && ringSystem !== "uranus") selectMission("uranus");
    setShowUranusRingMoons(enabled);
    if (enabled) setHiddenRingSystem(null);
    if (enabled && (viewedId === "uranus" || ringSystem !== "uranus") && !giantPlanetFlight) {
      setCommand({ action: "planet-uranus", frameRings: true });
    }
  };

  const toggleNeptuneArcs = () => {
    const enabled = !showNeptuneArcs;
    if (enabled && ringSystem !== "neptune") selectMission("neptune");
    setShowNeptuneArcs(enabled);
    if (enabled) setHiddenRingSystem(null);
    if (enabled && (viewedId === "neptune" || ringSystem !== "neptune") && !giantPlanetFlight) {
      setCommand({ action: "planet-neptune", frameRings: true });
    }
  };

  const returnToNow = () => {
    setTime(new Date());
    const voyagerSubject = voyagerDate
      ? voyagerPhotos.find(photo => photo.id === selectedVoyagerPhoto)?.subjects[0]
      : undefined;
    const planet = giantPlanetFlight ? encounterPlanet(giantPlanetFlight.flight.id)
      : jupiterReplay ? "jupiter"
      : saturnReplay ? "saturn"
      : uranusReplay ? "uranus"
      : neptuneReplay ? "neptune"
      : plutoReplay ? "pluto"
      : marsFlight || marsPhotoReplay ? "mars"
      : earthObsReplay ? "earth"
      : mercuryFlight || mercuryReplay ? "mercury"
      : venusFlight || venusReplay ? "venus"
      : voyagerSubject === "triton" ? "neptune"
      : voyagerSubject === "io" ? "jupiter"
      : voyagerSubject === "moon" ? "earth"
      : voyagerSubject;

    if (planet) {
      if (missionsOpen) openBodyMission(planet);
      setSelectedVoyagerPhoto(null);
      choosePreset(bodyPreset(planet));
      return;
    }

    if (!lunarHistory) setBodyMission(null);
    changeStage("earth");
  };

  const inspectCraft = (id: CraftId) => {
    setInspectedCraft(id);
    setMarsFlight(null);
    setMercuryFlight(null);
    setVenusFlight(null);
    setGiantPlanetFlight(null);
    setLunarHistory(null);
    setLunarPlaying(false);
    setCommand({ action: "inspect-craft", craftId: id });
  };

  const openSizeCompare = () => {
    setInspectedCraft(null);
    hideVoyagerPaths();
    changeStage("earth");
    setBodyMission(null);
    setDestinationPage(null);
    setSearchedPhoto(null);
    setSelectedLunarMission(null);
    setSelectedVoyagerPhoto(null);
    showMissions();
    setPreset("size-compare");
    setCommand({ action: "size-compare" });
  };

  // Any camera command that isn't Inspect (or a nudge/zoom) despawns the floating craft.
  useEffect(() => {
    if (!command) return;
    const { action } = command;
    if (action === "inspect-craft" || action === "zoom-in" || action === "zoom-out"
      || action === "left" || action === "right" || action === "up" || action === "down") return;
    setInspectedCraft(null);
  }, [command]);

  const startMarsFlight = (flight: MarsFlight) => {
    const begin = () => {
      setInspectedCraft(null);
      choosePreset("planet-mars");
      setMarsFlight({ flight, elapsed: 0, follow: true });
      setMarsPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      setCommand({ action: "planet-mars", marsTrack: flight.id });
    };
    if (marsTrackArchive.get()) begin();
    else void marsTrackArchive.load().then(begin);
  };

  const startMercuryFlight = (flight: MercuryFlight) => {
    const begin = () => {
      setInspectedCraft(null);
      choosePreset("planet-mercury");
      setMercuryFlight({ flight, elapsed: 0, follow: true });
      setMercuryPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      setCommand({ action: "planet-mercury", mercuryTrack: flight.id });
    };
    if (mercuryTrackArchive.get()) begin();
    else void mercuryTrackArchive.load().then(begin);
  };

  const seekMercuryFlight = (elapsed: number) => {
    setMercuryPlaying(false);
    setMercuryFlight(current => current ? { ...current, elapsed: Math.max(0, Math.min(mercuryEnd, elapsed)) } : current);
  };

  const startEarthObservationPhoto = (photo: EarthObservationPhoto, immediate = false) => {
    setEarthPhoto(null);
    setMoonPhoto(null);
    setMercuryPhoto(null);
    setVenusPhoto(null);
    setMarsReplayPhoto(null);
    setEarthObservationPhoto(photo);
    setPreset("earth");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    changeStage(immediate || reduced || !viewAvailable ? "earth-obs" : "earth-obs-flight");
  };

  const startMercuryPhoto = (photo: MercuryPhoto, immediate = false) => {
    setVenusPhoto(null);
    setMarsReplayPhoto(null);
    setEarthObservationPhoto(null);
    setMercuryPhoto(photo);
    setPreset("planet-mercury");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    changeStage(immediate || reduced || !viewAvailable ? "mercury" : "mercury-flight");
  };

  const startVenusFlight = (flight: VenusFlight) => {
    setInspectedCraft(null);
    choosePreset("planet-venus");
    setVenusFlight({ flight, elapsed: 0, follow: true });
    setVenusPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setCommand({ action: "planet-venus", venusTrack: flight.id });
  };

  const seekVenusFlight = (elapsed: number) => {
    setVenusPlaying(false);
    setVenusFlight(current => current ? { ...current, elapsed: Math.max(0, Math.min(venusEnd, elapsed)) } : current);
  };

  const startVenusPhoto = (photo: VenusPhoto, immediate = false) => {
    setMercuryPhoto(null);
    setMarsReplayPhoto(null);
    setEarthObservationPhoto(null);
    setVenusPhoto(photo);
    setPreset("planet-venus");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    changeStage(immediate || reduced || !viewAvailable ? "venus" : "venus-flight");
  };

  const startMarsPhoto = (photo: MarsPhoto, immediate = false) => {
    setMercuryPhoto(null);
    setVenusPhoto(null);
    setEarthObservationPhoto(null);
    setMarsReplayPhoto(photo);
    setPreset("planet-mars");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    changeStage(immediate || reduced || !viewAvailable ? "mars-photo" : "mars-photo-flight");
  };

  const startJupiterPhoto = (photo: JupiterPhoto, immediate = false) => {
    setJupiterPhoto(photo);
    setPreset(bodyPreset(photo.body));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    changeStage(immediate || reduced || !viewAvailable ? "jupiter-photo" : "jupiter-photo-flight");
  };

  const startSaturnPhoto = (photo: SaturnPhoto, immediate = false) => {
    setSaturnPhoto(photo);
    setPreset(bodyPreset(photo.body));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    changeStage(immediate || reduced || !viewAvailable ? "saturn-photo" : "saturn-photo-flight");
  };

  const startUranusPhoto = (photo: UranusPhoto, immediate = false) => {
    setUranusPhoto(photo);
    setPreset(bodyPreset(photo.body));
    if (photo.body === "uranus" && (photo.id.includes("ring") || photo.id.includes("webb") || photo.id.includes("hubble"))) {
      setHiddenRingSystem(null);
      setShowUranusRingMoons(true);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    changeStage(immediate || reduced || !viewAvailable ? "uranus-photo" : "uranus-photo-flight");
  };

  const startNeptunePhoto = (photo: NeptunePhoto, immediate = false) => {
    setNeptunePhoto(photo);
    setPreset(bodyPreset(photo.body));
    if (photo.body === "neptune" && (photo.id.includes("ring") || photo.id.includes("webb"))) {
      setHiddenRingSystem(null);
      setShowNeptuneArcs(true);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    changeStage(immediate || reduced || !viewAvailable ? "neptune-photo" : "neptune-photo-flight");
  };

  const startPlutoPhoto = (photo: PlutoPhoto, immediate = false) => {
    setPlutoPhoto(photo);
    setPreset(bodyPreset(photo.body));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    changeStage(immediate || reduced || !viewAvailable ? "pluto-photo" : "pluto-photo-flight");
  };

  const focusGalileoProbeEntry = () => {
    choosePreset("planet-jupiter", true);
    setCommand({ action: "planet-jupiter", innerPlanetSite: { body: "jupiter", coordinates: galileoProbeEntry.coordinates } });
  };

  const focusCassiniFinaleEntry = () => {
    choosePreset("planet-saturn", true);
    setCommand({ action: "planet-saturn", innerPlanetSite: { body: "saturn", coordinates: cassiniFinaleEntry.coordinates } });
  };

  const startGiantPlanetFlight = (flight: GiantPlanetFlight) => {
    setInspectedCraft(null);
    const action = encounterAction(flight.id);
    choosePreset(action);
    setGiantPlanetFlight({ flight, elapsed: 0, follow: true });
    setGiantPlanetPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setCommand({ action, giantPlanetTrack: flight.id });
  };

  const seekGiantPlanetFlight = (elapsed: number) => {
    setGiantPlanetPlaying(false);
    setGiantPlanetFlight(current => current ? { ...current, elapsed: Math.max(0, Math.min(giantPlanetEnd, elapsed)) } : current);
  };

  const seekMarsFlight = (elapsed: number) => {
    setMarsPlaying(false);
    setMarsFlight(current => current ? { ...current, elapsed: Math.max(0, Math.min(marsEnd, elapsed)) } : current);
  };

  const focusInnerPlanetSite = (body: InnerPlanetId, site: InnerPlanetSite) => {
    const action = `planet-${body}` as const;
    const mission = innerPlanetMissions[body].find(entry => entry.site === site || entry.site?.label === site.label);
    choosePreset(action);
    setFocusedInnerPlanetSite(mission ? { body, missionId: mission.id } : null);
    setFocusedHuygensSite(false);
    setCommand({ action, innerPlanetSite: { body, coordinates: site.coordinates } });
  };

  const focusHuygensSite = () => {
    choosePreset("planet-titan", true);
    setFocusedHuygensSite(true);
    setFocusedInnerPlanetSite(null);
    setCommand({ action: "planet-titan", huygensSite: true });
  };

  const focusMarsSite = (overlay: MarsOverlay) => {
    choosePreset("planet-mars");
    setFocusedInnerPlanetSite(null);
    setFocusedHuygensSite(false);
    setMarsOverlay(overlay);
    setCommand({ action: "planet-mars", marsSite: overlay.site, showTraverse: Boolean(overlay.route) });
  };

  const selectTelescopeMission = (id: TelescopeId, wide = false) => {
    setInspectedCraft(null);
    showMissions();
    setSelectedTelescope(id);
    changeStage("telescope");
    const now = Date.now();
    const livePosition = id === "roman" ? currentRomanPosition(now) : telescopePosition(id, now, issOrbit);
    const next = wide || (id === "roman" && !livePosition) ? "wide"
      : livePosition ? `inspect-${id}` as const : "earth";
    const keepL2 = (id === "webb" || id === "roman" || id === "euclid") &&
      (next === "wide" || next === `inspect-${id}`);
    if (!keepL2) setShowL2Region(false);
    setPreset(next);
    setCommand({ action: next === "earth" ? "reset" : next });
  };

  const selectTelescopeFromMissions = (id: TelescopeId) => {
    missionSignal(id);
    selectTelescopeMission(id);
  };

  const selectVoyager = (id: VoyagerId, mode: "inspect" | "path" = "inspect", photoId: string | null = null, modelParts?: CameraCommand["modelParts"]) => {
    const action = (mode === "path" ? `${id}-path` : `inspect-${id}`) as ViewAction;
    changeStage("earth");
    setBodyMission(null);
    setDestinationPage(null);
    setSearchedPhoto(null);
    showMissions();
    setPreset(action as CameraPreset);
    setSelectedVoyagerPhoto(photoId);
    setVoyagerMoment(photoId ? voyagerPhotos.find(photo => photo.id === photoId)?.epoch ?? null : null);
    hideVoyagerPaths();
    setVoyagerPaths({ "voyager-1": id === "voyager-1", "voyager-2": id === "voyager-2" });
    setInspectedCraft(null);
    if (!modelParts) setModelGuide(null);
    // Framing the path or the craft needs the ephemeris, which loads as a separate chunk.
    const frame = () => setCommand(photoId ? { action, voyagerPhoto: photoId } : { action, modelParts });
    if (voyagerEphemerides.get()) frame();
    else void voyagerEphemerides.load().then(frame);
  };

  const selectVoyagerOverview = (id: VoyagerId) => {
    selectVoyager(id, "path");
  };

  const selectSolarProbe = (id: SolarProbeId, mode: "inspect" | "path" = "inspect", eventId: string | null = null) => {
    const action = (mode === "path" ? `${id}-path` : `inspect-${id}`) as ViewAction;
    changeStage("earth");
    setBodyMission(null);
    setDestinationPage(null);
    setSearchedPhoto(null);
    showMissions();
    setPreset(action as CameraPreset);
    setSelectedProbeEvent(eventId);
    setSelectedVoyagerPhoto(null);
    // A milestone sets the clock; the other views follow the live clock.
    setVoyagerMoment(eventId ? solarProbeEvent(eventId)?.epoch ?? null : null);
    hideVoyagerPaths();
    setSolarProbePaths({ parker: id === "parker", "solar-orbiter": id === "solar-orbiter" });
    setInspectedCraft(null);
    setModelGuide(null);
    // Framing the path or the craft needs the ephemeris, which loads as a separate chunk.
    const frame = () => setCommand(eventId ? { action, solarProbeEvent: eventId } : { action });
    if (solarProbeEphemerides.get()) frame();
    else void solarProbeEphemerides.load().then(frame);
  };

  const selectJupiterCruise = (id: JupiterCruiseId, mode: "inspect" | "path" = "inspect", eventId: string | null = null) => {
    const action = (mode === "path" ? `${id}-path` : `inspect-${id}`) as ViewAction;
    changeStage("earth");
    setBodyMission(null);
    setDestinationPage(null);
    setSearchedPhoto(null);
    showMissions();
    setPreset(action as CameraPreset);
    setSelectedCruiseEvent(eventId);
    setSelectedProbeEvent(null);
    setSelectedVoyagerPhoto(null);
    setVoyagerMoment(eventId ? jupiterCruiseEvent(eventId)?.epoch ?? null : null);
    hideVoyagerPaths();
    setJupiterCruisePaths({ "europa-clipper": id === "europa-clipper", juice: id === "juice" });
    setInspectedCraft(null);
    setModelGuide(null);
    const frame = () => setCommand(eventId ? { action, jupiterCruiseEvent: eventId } : { action });
    if (jupiterCruiseEphemerides.get()) frame();
    else void jupiterCruiseEphemerides.load().then(frame);
  };

  const selectSmallBody = (id: SmallBodyMissionId, view: "path" | "craft" | "target" = "path", eventId: string | null = null, target?: string, live = false) => {
    changeStage("earth");
    setBodyMission(null);
    setDestinationPage(null);
    setSearchedPhoto(null);
    showMissions();
    setPreset("small-body");
    setSmallBodyId(id);
    setSmallBodyFocus(target ?? smallBodyMission(id)?.targets[0]?.key ?? null);
    setSmallBodyView(view);
    setSelectedVoyagerPhoto(null);
    // A milestone sets the clock and the route view returns to the live clock. Viewing the craft or a target keeps the milestone's clock.
    if (view === "path" || eventId || live) {
      setSelectedSmallBodyEvent(eventId);
      setVoyagerMoment(eventId ? smallBodyEvent(eventId)?.epoch ?? null : null);
    } else {
      setVoyagerMoment(voyagerMoment);
    }
    hideVoyagerPaths();
    setInspectedCraft(null);
    setModelGuide(null);
    // The trajectory chunk loads on demand, and the camera frames the route again once it arrives.
    setCommand({ action: "small-body", smallBody: { event: eventId ?? undefined, view, target } });
  };

  // Comets, asteroids and dwarf planets open zoomed onto the object itself. When it has no position at the clock, the route is framed instead.
  const openSmallBody = (id: SmallBodyMissionId) => {
    const mission = smallBodyMission(id);
    if (mission?.object && mission.targets[0]) selectSmallBody(id, "target", null, mission.targets[0].key, true);
    else selectSmallBody(id, "craft");
  };

  const toggleModelGuide = (id: ModelPartsId) => {
    setModelPartIndex(null);
    if (activeModelGuide === id) {
      setModelGuide(null);
      return;
    }
    if (id === "voyager-1" || id === "voyager-2") selectVoyager(id, "inspect", null, "full");
    else choosePreset(`inspect-${id}`, true, id === "iss" && issPreview ? "preview" : "full");
    setModelGuide(id);
    if (coarsePointer) setMissionsOpen(false);
  };

  const selectDestination = (entry: DestinationEntry) => {
    if (entry.target.type === "voyager") {
      missionSignal(entry.target.id);
      selectVoyager(entry.target.id);
      return;
    }
    if (entry.target.type === "solar-probe") {
      missionSignal(entry.target.id);
      selectSolarProbe(entry.target.id);
      return;
    }
    if (entry.target.type === "jupiter-cruise") {
      selectJupiterCruise(entry.target.id);
      return;
    }
    if (entry.target.type === "small-body") {
      openSmallBody(entry.target.id);
      return;
    }
    const key = entry.target.key;
    const body = spacecraftPageBody(key);
    setDestinationPage(key);
    setBodyMission(null);
    setSearchedPhoto(null);
    setSelectedLunarMission(key.startsWith("moon:") ? lunarMissionById(key.slice(5)) : null);
    showMissions();
    focusNext.current = true;
    changeStage("earth");
    if (body) choosePreset(bodyPreset(body));
  };

  const openDestinationPlanet = (body: BodyId, selection: string) => {
    openBodyMission(body);
    if (body === "moon") {
      const mission = lunarMissionById(selection);
      if (mission) setSelectedLunarMission(mission);
    } else {
      setSearchedPhoto({ id: selection, selection: ++searchSelection.current });
    }
    choosePreset(bodyPreset(body));
  };

  const selectRoadster = (mode: "inspect-roadster" | "roadster-orbit" | "roadster-earth-launch" = "inspect-roadster") => {
    const begin = () => {
      setInspectedCraft(null);
      hideVoyagerPaths();
      changeStage("earth");
      setBodyMission(null);
      setDestinationPage(null);
      setSearchedPhoto(null);
      setSelectedLunarMission(null);
      showMissions();
      setPreset(mode);
      setCommand({ action: mode });
      if (mode === "inspect-roadster" || mode === "roadster-orbit") setShowRoadsterOrbit(true);
      if (mode === "roadster-earth-launch") {
        setEarthLaunch({ progress: 0, follow: true });
        setEarthLaunchPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      }
    };
    if (mode === "roadster-earth-launch" || roadsterEphemerides.get()) begin();
    else void roadsterEphemerides.load().then(begin);
  };

  const openCurrentViewMission = () => {
    if (viewFocus.kind === "mars-flight") {
      openBodyMission("mars");
      setSearchedPhoto({ id: viewFocus.replay.flight.name, selection: ++searchSelection.current });
      return;
    }
    if (viewFocus.kind === "lunar-history") {
      openBodyMission("moon");
      return;
    }
    if (viewFocus.kind === "body" || viewFocus.kind === "system" || viewFocus.kind === "galaxy") {
      openBodyMission(viewFocus.kind === "body" ? viewFocus.id : null);
      return;
    }
    if (missionsOpen && (replay || stage === "telescope")) {
      heading.current?.focus();
      return;
    }
    focusNext.current = true;
    showMissions();
    if (viewFocus.kind === "telescope") {
      setSelectedTelescope(viewFocus.telescope);
      setStage("telescope");
    }
  };

  const showLunarHistory = (view: LunarHistory, refit = true, play = false) => {
    searchFlight.current?.abort();
    setInspectedCraft(null);
    setMarsFlight(null);
    setMarsPlaying(false);
    setGiantPlanetFlight(null);
    setGiantPlanetPlaying(false);
    setFocusedInnerPlanetSite(null);
    setFocusedHuygensSite(false);
    setLunarPlaying(play);
    setLunarHistory(view);
    if (refit) {
      setCommand({ action: "lunar-history" });
    }
  };

  const runMissionBannerAction = (action: MissionBannerAction) => {
    switch (action.type) {
      case "mars-flight":
        startMarsFlight(action.flight);
        return;
      case "mars-focus":
        focusMarsSite(action.overlay);
        return;
      case "mars-photo":
        startMarsPhoto(action.photo);
        return;
      case "mercury-flight":
        startMercuryFlight(action.flight);
        return;
      case "venus-flight":
        startVenusFlight(action.flight);
        return;
      case "giant-flight":
        startGiantPlanetFlight(action.flight);
        return;
      case "inner-site":
        focusInnerPlanetSite(action.body, action.site);
        return;
      case "mercury-photo":
        startMercuryPhoto(action.photo);
        return;
      case "venus-photo":
        startVenusPhoto(action.photo);
        return;
      case "huygens-site":
        focusHuygensSite();
        return;
      case "lunar-view":
        showLunarHistory(action.view, true, false);
        return;
    }
  };

  const topBannerMissionActions = useMemo(() => missionBannerActions({
    marsFlight: marsFlight?.flight,
    mercuryFlight: mercuryFlight?.flight,
    venusFlight: venusFlight?.flight,
    giantFlight: giantPlanetFlight?.flight,
    marsPhoto: marsPhotoReplay ? marsReplayPhoto : null,
    mercuryPhoto: mercuryReplay ? mercuryPhoto : null,
    venusPhoto: venusReplay ? venusPhoto : null,
    marsOverlay: preset === "planet-mars" ? marsOverlay : null,
    lunarHistory,
    focusedInner: focusedInnerPlanetSite,
    focusedHuygens: focusedHuygensSite,
  }), [
    marsFlight, mercuryFlight, venusFlight, giantPlanetFlight,
    marsPhotoReplay, marsReplayPhoto, mercuryReplay, mercuryPhoto, venusReplay, venusPhoto,
    preset, marsOverlay, lunarHistory, focusedInnerPlanetSite, focusedHuygensSite, roverRouteData,
  ]);

  const startEarthPhoto = (photo: EarthPhoto, immediate = false) => {
    setEarthPhoto(photo);
    setPreset("earth");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    changeStage(immediate || reduced || !viewAvailable ? "epic" : "epic-flight");
  };

  const startMoonPhoto = (photo: MoonPhoto, immediate = false) => {
    setMoonPhoto(photo);
    setPreset("earth");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    changeStage(immediate || reduced || !viewAvailable ? "lunar" : "lunar-flight");
  };

  const openLinkedReplay = useEffectEvent((hashChanged: boolean) => {
    const { replay: linked, message } = resolveReplayLink(window.location.hash);
    if (linked) {
      showMissions();
      if (linked.kind === "observation") startReplay(linked.observation, linked.visitIndex, true);
      else if (linked.kind === "telescope-image") {
        selectTelescopeMission(linked.photo.telescope);
        setTelescopeImage(linked.photo);
      }
      else if (linked.kind === "moon") startMoonPhoto(linked.photo, true);
      else if (linked.kind === "jupiter") startJupiterPhoto(linked.photo, true);
      else if (linked.kind === "saturn") startSaturnPhoto(linked.photo, true);
      else if (linked.kind === "uranus") startUranusPhoto(linked.photo, true);
      else if (linked.kind === "neptune") startNeptunePhoto(linked.photo, true);
      else if (linked.kind === "pluto") startPlutoPhoto(linked.photo, true);
      else if (linked.kind === "mercury") startMercuryPhoto(linked.photo, true);
      else if (linked.kind === "venus") startVenusPhoto(linked.photo, true);
      else if (linked.kind === "mars") startMarsPhoto(linked.photo, true);
      else if (linked.kind === "earth-observation") startEarthObservationPhoto(linked.photo, true);
      else startEarthPhoto(linked.photo, true);
    } else if (hashChanged || message) {
      changeStage("earth");
    }
    setReplayLinkMessage(message);
  });

  useEffect(() => {
    openLinkedReplay(false);
    const handleHashChange = () => openLinkedReplay(true);
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    const previous = previousShareHash.current;
    previousShareHash.current = shareHash;
    if (!shareHash && (!previous || !new URLSearchParams(window.location.hash.slice(1)).has("replay"))) return;
    if (shareHash === window.location.hash) return;
    const url = new URL(window.location.href);
    url.hash = shareHash ?? "";
    window.history.replaceState(window.history.state, "", url);
  }, [shareHash]);

  const openSearchResult = (target: SearchTarget) => {
    showMissions();
    switch (target.kind) {
      case "body": selectMission(target.body); break;
      case "roadster": selectRoadster(); break;
      case "voyager": selectVoyager(target.id); break;
      case "solar-probe": selectSolarProbe(target.id); break;
      case "jupiter-cruise": selectJupiterCruise(target.id); break;
      case "small-body":
        if (target.moon) selectSmallBody(target.id, "target", null, target.moon, true);
        else openSmallBody(target.id);
        break;
      case "telescope": selectTelescopeMission(target.telescope); break;
      case "telescope-image":
        selectTelescopeMission(target.photo.telescope);
        setTelescopeImage(target.photo);
        break;
      case "iss-crew-photo":
        selectTelescopeMission("iss");
        setIssCrewPhoto(target.photo);
        break;
      case "observation": startReplay(target.observation); break;
      case "exoplanet": openExoplanet(target.system, true); break;
      case "sky-event": openSkyEvent(target.event, true); break;
      case "surface-feature": openSurface(target.feature, true); break;
      case "earth-photo": startEarthPhoto(target.photo); break;
      case "earth-observation-photo": startEarthObservationPhoto(target.photo); break;
      case "moon-photo": startMoonPhoto(target.photo); break;
      case "jupiter-photo": startJupiterPhoto(target.photo); break;
      case "saturn-photo": startSaturnPhoto(target.photo); break;
      case "uranus-photo": startUranusPhoto(target.photo); break;
      case "neptune-photo": startNeptunePhoto(target.photo); break;
      case "pluto-photo": startPlutoPhoto(target.photo); break;
      case "mercury-photo": startMercuryPhoto(target.photo); break;
      case "venus-photo": startVenusPhoto(target.photo); break;
      case "mars-frame": startMarsPhoto(target.photo); break;
      case "sun-photo":
        selectMission("sun");
        setSearchedPhoto({ id: target.photoId, selection: ++searchSelection.current });
        break;
      case "closeup": {
        const framedMars = Object.hasOwn(marsPhotoById, target.photoId) ? marsPhotoById[target.photoId] : undefined
        if (framedMars) {
          startMarsPhoto(framedMars);
          break;
        }
        selectMission(target.body === "earth" ? "earth" : target.body);
        setSearchedPhoto({ id: target.photoId, selection: ++searchSelection.current });
        break;
      }
      case "mission-milestone":
        selectMission(target.body);
        setSearchedPhoto({ id: target.missionId, selection: ++searchSelection.current });
        break;
      case "inner-planet-mission": {
        const { body, missionId } = target;
        openBodyMission(body);
        setSearchedPhoto({ id: missionId, selection: ++searchSelection.current });
        const site = innerPlanetMissions[body].find(mission => innerMissionKey(body, mission.id) === missionId)?.site;
        if (site) focusInnerPlanetSite(body, site);
        else choosePreset(bodyPreset(body));
        break;
      }
      case "mars-mission": {
        const { mission, photo } = target;
        const framed = photo ? marsPhotoById[photo.id] : undefined;
        if (framed && mission.surfacePhotos?.some(item => item.id === framed.id)) {
          startMarsPhoto(framed);
          break;
        }
        selectMission("mars");
        setSearchedPhoto({ id: photo?.id ?? mission.name, selection: ++searchSelection.current });
        const frame = () => {
          const survey = missionSurvey(mission);
          const waypoint = photo?.sol !== undefined ? survey?.photoSites[photo.sol] : undefined;
          const site = photo ? waypoint?.site : mission.landing?.site;
          const name = waypoint ? mission.name + " waypoint / Sol " + waypoint.sol : mission.landing?.name ?? mission.name;
          if (site) focusMarsSite({ name, site, route: survey?.route, showLocator: Boolean(waypoint) });
        };
        if (!mission.surveyName || roverRoutes.get()) frame();
        else void roverRoutes.load().then(frame);
        break;
      }
      case "lunar-mission": {
        const { mission } = target;
        openLunarMission(mission);
        if (mission.landing) {
          const site = mission.landing;
          showLunarHistory({ kind: "site", mission, site, epoch: Date.parse(site.date) });
        } else if (mission.polar) {
          showLunarHistory({ kind: "polar", mission, epoch: Date.now() });
        } else if (mission.departure && mission.reference) {
          showLunarHistory({ kind: "phase", mission, phase: mission.id === "apollo-13" ? "Lunar flyby" : "Arrival at Moon", epoch: Date.parse(mission.reference) });
        } else if (mission.track) {
          choosePreset("inspect-moon");
          const request = new AbortController();
          searchFlight.current = request;
          loadFlightTrack(mission.id, request.signal).then(track => {
            if (!request.signal.aborted) {
              showLunarHistory({ kind: "track", mission, track, index: track.nearestMoon, focusMoon: true });
            }
          }).catch(() => { /* Keep the Moon view if the archive is unavailable. */ });
        } else {
          const earthMission = mission.id === "artemis-3" || mission.orbits?.some(orbit => orbit.center === "earth");
          choosePreset(earthMission ? "earth" : "inspect-moon");
        }
        break;
      }
    }
  };

  const onViewKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    const action = keys[event.key];
    if (!action || slewing || !viewAvailable) return;
    event.preventDefault();
    if (action === "reset" && !replay) choosePreset("earth");
    else setCommand({ action });
  };

  const updateVisit = (index: number | null) => {
    setVisitsPlaying(false);
    setCommand(null);
    setVisitIndex(index);
  };

  const toggleVisitPlayback = () => {
    if (visitsPlaying) {
      setVisitsPlaying(false);
      return;
    }
    setCommand(null);
    if (visitIndex === null || visitIndex === lastVisitIndex) setVisitIndex(0);
    setVisitsPlaying(true);
  };

  const toggleLunarPlayback = () => {
    if (!playable) return;
    if (playing) {
      setLunarPlaying(false);
      return;
    }
    const view = playbackTime >= playbackEnd ? seekPlayback(playable, 0) : playable;
    showLunarHistory({ ...view, follow: true }, !playable.follow, true);
  };

  const clearTopbarCollapseTimer = () => {
    if (topbarCollapseTimer.current !== null) {
      window.clearTimeout(topbarCollapseTimer.current);
      topbarCollapseTimer.current = null;
    }
  };

  const scheduleTopbarCollapse = () => {
    if (topbarPinnedRef.current) return;
    clearTopbarCollapseTimer();
    topbarCollapseTimer.current = window.setTimeout(() => {
      topbarCollapseTimer.current = null;
      if (topbarPinnedRef.current) return;
      setTopbarExpanded(false);
    }, 2300);
  };

  const toggleTopbarExpanded = () => {
    clearTopbarCollapseTimer();
    setTopbarExpanded(open => !open);
  };

  const toggleTopbarPinned = () => {
    setTopbarPinned(pinned => {
      const next = !pinned;
      if (next) {
        clearTopbarCollapseTimer();
        setTopbarExpanded(true);
      }
      return next;
    });
  };

  useEffect(() => () => {
    if (topbarCollapseTimer.current !== null) window.clearTimeout(topbarCollapseTimer.current);
  }, []);

  const topbarHasPlayback = !!(earthLaunch || giantPlanetFlight || marsFlight || mercuryFlight || venusFlight || playable);
  const replayMode = replay || lunarHistory !== null || marsFlight !== null || mercuryFlight !== null || venusFlight !== null || giantPlanetFlight !== null || earthLaunch !== null || voyagerDate !== null;
  const surfaceLayer = showSurfaceLabels && surfaces && surfaceBody && !replayMode && !inspectedCraft
    ? { body: surfaceBody, features: surfaces.byBody[surfaceBody], selected: viewedSurface, labels: surfaceLabels }
    : null;
  useEffect(() => {
    const el = topbarPlayback.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 1) return;
      if (event.shiftKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [topbarHasPlayback]);

  return (
    <div className="app" data-topbar-collapsed={topbarExpanded || activeModelGuide ? undefined : "true"}>
      {tutorialOpen && (
        <Tutorial
          layoutToken={`${missionsOpen}-${upcomingOpen}-${mobileReadoutOpen}-${mobileViewsOpen}`}
          onStep={showTutorialStep}
          onClose={closeTutorial}
        />
      )}
      {telescopeImage && <TelescopeImageViewer photo={telescopeImage} onSelect={setTelescopeImage}
        onClose={() => setTelescopeImage(null)} onReplay={startReplay} />}
      {issImageOpen && earthPhoto?.iss && <MissionImage
        src={import.meta.env.BASE_URL + earthPhoto.file}
        alt={earthPhoto.alt}
        title={earthPhoto.title}
        caption="NASA/JSC Crew Earth Observations"
        onClose={() => setIssImageOpen(false)}
      />}
      {issCrewPhoto && <MissionImage
        src={import.meta.env.BASE_URL + issCrewPhoto.image}
        alt={issCrewPhoto.alt}
        title={issCrewPhoto.title}
        caption={<>{issCrewPhoto.caption} {issCrewPhoto.credit} · <a href={issCrewPhoto.source}>Image source</a></>}
        onClose={() => setIssCrewPhoto(null)}
      />}
      <div className="topbar-slot">
      <header
        className={marsFlight || mercuryFlight || venusFlight || giantPlanetFlight ? "topbar topbar-replay topbar-mars-replay" : replay || lunarHistory || earthLaunch ? "topbar topbar-replay" : "topbar"}
        data-mobile-readout={mobileReadoutOpen}
        data-model-guide={Boolean(activeModelGuide)}
        onMouseEnter={clearTopbarCollapseTimer}
        onMouseLeave={scheduleTopbarCollapse}
      >
        <span className="brand">
          <button type="button" className="brand-mark" aria-label="Open the Milky Way voyage" onClick={event => {
            choosePreset("galaxy");
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const mark = event.currentTarget;
            const star = mark.firstElementChild;
            if (!star) return;
            for (const animation of [...mark.getAnimations(), ...star.getAnimations()]) animation.cancel();
            const timing = { duration: 650, easing: "cubic-bezier(0.2, 0.7, 0.25, 1)" };
            mark.animate([{ scale: "1" }, { scale: "1.4", offset: 0.4 }, { scale: "1" }], timing);
            star.animate([{ rotate: "0deg" }, { rotate: "360deg" }], timing);
          }}>
            <span aria-hidden="true" className="brand-star" />
          </button>
          SkyFrame Observatory
        </span>
        <button type="button" className="quiet mobile-readout-toggle"
          aria-expanded={mobileReadoutOpen} aria-controls="view-readout"
          onClick={() => setMobileReadoutOpen(open => !open)}>Info</button>
        <ViewReadout view={viewFocus} system={bodies} />
        <div className="topbar-tools">
        <div className="topbar-trailing">
        {guide && activeModelGuide && (
          <div key={activeModelGuide} className="topbar-model-parts" role="group" aria-label={guideName + " model parts"}>
            <details>
              <summary className="quiet">Parts list</summary>
              <ul aria-label={guideName + " parts"}>
                {guide.parts.map((part, index) => (
                  <li key={part.name}><button type="button" className="quiet" aria-haspopup="dialog"
                    onClick={() => setModelPartIndex(index)}>{index + 1} · {part.name}</button></li>
                ))}
              </ul>
            </details>
            <button type="button" className="quiet" onClick={() => toggleModelGuide(activeModelGuide)}>Hide model parts</button>
          </div>
        )}
        <SceneClock
          onSearch={openSearchResult}
          onNow={() => selectMission("earth")}
          onStartTutorial={openTutorial}
          onSizeCompare={openSizeCompare}
          date={sceneDate}
          showDate={voyagerDate !== null || skyEventDate !== null}
          replay={replayMode}
          skyOnly={replay && !surfaceReplay && skyOnly}
          reference={
            lunarHistory
              ? lunarHistory.kind !== "track"
              : earthObsReplay || mercuryReplay || venusReplay || marsPhotoReplay || (replay && !surfaceReplay && !activeVisit)
          }
        />
        </div>
        <div className="topbar-secondary">
        {topbarHasPlayback && (
        <div className="topbar-playback" ref={topbarPlayback}>
        {earthLaunch && (
          <div className="lunar-transport" role="group" aria-label="Earth liftoff replay">
            <button type="button" className="quiet playback-square" title="Restart liftoff" aria-label="Restart liftoff"
              onClick={() => selectRoadster("roadster-earth-launch")}><PlaybackIcon kind="back" /></button>
            <button type="button" className="quiet playback-square" aria-label={earthLaunchPlaying ? "Pause liftoff" : "Play liftoff"}
              onClick={() => {
                if (earthLaunch.progress === 1) setEarthLaunch({ progress: 0, follow: true });
                setEarthLaunchPlaying(!earthLaunchPlaying);
              }}><PlaybackIcon kind={earthLaunchPlaying ? "pause" : "play"} /></button>
            <button type="button" className="quiet" onClick={() => {
              setEarthLaunch({ ...earthLaunch, follow: !earthLaunch.follow });
              setCommand({ action: "roadster-earth-launch" });
            }}>{earthLaunch.follow ? "Fit path" : "Follow rocket"}</button>
            <label className="replay-scrubber">
              <input type="range" min="0" max="1000" step="1" value={Math.round(earthLaunch.progress * 1000)}
                aria-label="Liftoff replay position" aria-valuetext={earthLaunchPhase(earthLaunch.progress)}
                onChange={event => {
                  setEarthLaunchPlaying(false);
                  setEarthLaunch({ ...earthLaunch, progress: Number(event.currentTarget.value) / 1000 });
                }} />
            </label>
          </div>
        )}
        {giantPlanetFlight && (
          <GiantPlanetFlightControls replay={giantPlanetFlight} playing={giantPlanetFlightPlaying} speed={giantPlanetSpeed}
            onPlay={() => {
              if (giantPlanetFlightPlaying) {
                setGiantPlanetPlaying(false);
                return;
              }
              if (giantPlanetFlight.elapsed >= giantPlanetEnd) {
                setGiantPlanetFlight({ ...giantPlanetFlight, elapsed: 0, follow: true });
              }
              setCommand({ action: encounterAction(giantPlanetFlight.flight.id), giantPlanetTrack: giantPlanetFlight.flight.id });
              setGiantPlanetPlaying(true);
            }}
            onSeek={seekGiantPlanetFlight} onSpeed={setGiantPlanetSpeed}
            onToggleView={() => {
              setGiantPlanetFlight({ ...giantPlanetFlight, follow: !giantPlanetFlight.follow });
              setCommand({ action: encounterAction(giantPlanetFlight.flight.id), giantPlanetTrack: giantPlanetFlight.flight.id });
            }} />
        )}
        {marsFlight && (
          <MarsFlightControls replay={marsFlight} playing={marsFlightPlaying} speed={marsSpeed}
            onPlay={() => {
              if (marsFlightPlaying) {
                setMarsPlaying(false);
                return;
              }
              setMarsFlight({ ...marsFlight, elapsed: marsFlight.elapsed >= marsEnd ? 0 : marsFlight.elapsed, follow: true });
              if (!marsFlight.follow) setCommand({ action: "planet-mars", marsTrack: marsFlight.flight.id });
              setMarsPlaying(true);
            }}
            onSeek={seekMarsFlight} onSpeed={setMarsSpeed}
            onToggleView={() => {
              setMarsFlight({ ...marsFlight, follow: !marsFlight.follow });
              setCommand({ action: "planet-mars", marsTrack: marsFlight.flight.id });
            }} />
        )}
        {mercuryFlight && (
          <MercuryFlightControls replay={mercuryFlight} playing={mercuryFlightPlaying} speed={mercurySpeed}
            onPlay={() => {
              if (mercuryFlightPlaying) {
                setMercuryPlaying(false);
                return;
              }
              setMercuryFlight({ ...mercuryFlight, elapsed: mercuryFlight.elapsed >= mercuryEnd ? 0 : mercuryFlight.elapsed, follow: true });
              if (!mercuryFlight.follow) setCommand({ action: "planet-mercury", mercuryTrack: mercuryFlight.flight.id });
              setMercuryPlaying(true);
            }}
            onSeek={seekMercuryFlight} onSpeed={setMercurySpeed}
            onToggleView={() => {
              setMercuryFlight({ ...mercuryFlight, follow: !mercuryFlight.follow });
              setCommand({ action: "planet-mercury", mercuryTrack: mercuryFlight.flight.id });
            }} />
        )}
        {venusFlight && (
          <VenusFlightControls replay={venusFlight} playing={venusFlightPlaying} speed={venusSpeed}
            onPlay={() => {
              if (venusFlightPlaying) {
                setVenusPlaying(false);
                return;
              }
              setVenusFlight({ ...venusFlight, elapsed: venusFlight.elapsed >= venusEnd ? 0 : venusFlight.elapsed, follow: true });
              if (!venusFlight.follow) setCommand({ action: "planet-venus", venusTrack: venusFlight.flight.id });
              setVenusPlaying(true);
            }}
            onSeek={seekVenusFlight} onSpeed={setVenusSpeed}
            onToggleView={() => {
              setVenusFlight({ ...venusFlight, follow: !venusFlight.follow });
              setCommand({ action: "planet-venus", venusTrack: venusFlight.flight.id });
            }} />
        )}
        {playable && (
          <div className="lunar-transport" role="group" aria-label="Lunar replay controls">
            <button type="button" className="quiet playback-square" aria-label="Back 10 replay steps"
              title="Back 10 replay steps (1% of the timeline)" disabled={playbackTime <= 0}
              onClick={() => setLunarHistory(seekPlayback(playable, playbackTime - playbackEnd / 100))}>
              <PlaybackIcon kind="back" />
            </button>
            <button type="button" className="quiet playback-square" onClick={toggleLunarPlayback}
              aria-label={playing ? "Pause replay" : "Play replay"} title={playing ? "Pause replay" : "Play replay"}>
              <PlaybackIcon kind={playing ? "pause" : "play"} />
            </button>
            <button type="button" className="quiet playback-square" aria-label="Forward 10 replay steps"
              title="Forward 10 replay steps (1% of the timeline)" disabled={playbackTime >= playbackEnd}
              onClick={() => setLunarHistory(seekPlayback(playable, playbackTime + playbackEnd / 100))}>
              <PlaybackIcon kind="forward" />
            </button>
            <select aria-label="Replay speed" value={lunarSpeed} onChange={event => setLunarSpeed(Number(event.currentTarget.value))}
              title={playable.kind === 'track' ? '1\u00d7 plays the archived flight in about 4 minutes' : '1\u00d7 plays one illustrated orbit in about 1 minute 25 seconds'}>
              {[1, 2, 4, 8, 16].map(speed => <option value={speed} key={speed}>{speed}{"\u00d7"}</option>)}
            </select>
            <button type="button" className="quiet lunar-camera-toggle" onClick={() =>
              showLunarHistory({ ...playable, follow: !playable.follow, ...(playable.kind === 'track' ? { focusMoon: false } : {}) }, true, playing)
            }>{playable.follow ? 'Fit path' : 'Follow spacecraft'}</button>
            <button type="button" className="quiet playback-square" aria-label="Find spacecraft"
              title="Find spacecraft" onClick={() => {
                setLunarHistory(current => isPlayable(current) ? { ...current, follow: true } : current);
                setCommand({ action: "lunar-history" });
              }}>
              <svg className="playback-icon" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                <circle cx="10" cy="10" r="5" />
                <path d="M10 2v4m0 8v4M2 10h4m8 0h4" />
              </svg>
            </button>
            <label className="lunar-progress">
              <input type="range" aria-label="Replay position" min={0} max={1000} step={1} value={Math.round(playbackTime / playbackEnd * 1000)}
                aria-valuetext={Math.round(playbackTime / playbackEnd * 100) + '%'}
                onChange={event => {
                  setLunarPlaying(false);
                  setLunarHistory(seekPlayback(playable, Number(event.currentTarget.value) * playbackEnd / 1000));
                }} />
            </label>
          </div>
        )}
        </div>
        )}
        {earthReplay && earthPhoto?.iss && (
          <button type="button" className="quiet replay-frame" disabled={!viewAvailable || slewing}
            onClick={() => setShowIssCaptureLocation(show => !show)}>
            {showIssCaptureLocation ? "Return to frame" : "Show capture location"}
          </button>
        )}
        {replay && !(earthReplay && earthPhoto?.iss) && (
          <button type="button" className="quiet replay-frame" disabled={!viewAvailable || slewing}
            onClick={() => {
              setVisitsPlaying(false);
              setVisitIndex(null);
              setCommand({ action: "reset" });
            }}>
            Return to frame
          </button>
        )}
        <TopBarMissionActions actions={topBannerMissionActions} onAction={runMissionBannerAction} />
        {shareHash && !slewing && <ShareReplay hash={shareHash} />}
        </div>
        {replayMode && (
          <button
            className="quiet replay-return"
            onClick={returnToNow}
          >
            Return to Now
          </button>
        )}
        </div>
        <div className="topbar-fixed-actions">
        {!replayMode && <ScaleTools view={viewFocus} observation={observation} system={bodies} epoch={sceneDate.getTime()} telescopes={telescopePositions}
          smallBodyFocus={smallBodyFocusTarget?.key} smallBodyEvent={selectedSmallBodyEvent}
          surfaceFeature={viewedSurface} request={scaleRequest} />}
        <AudioSettings />
        <button
          type="button"
          className="quiet topbar-pin"
          aria-pressed={topbarPinned}
          aria-label={topbarPinned ? "Unpin top banner" : "Pin top banner"}
          title={topbarPinned ? "Pinned open" : "Auto-hide when idle"}
          onClick={toggleTopbarPinned}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 12V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v8l-2 2v2h5.97v7l1.03 1 1-1v-7H19v-2l-3-2z" />
          </svg>
        </button>
        </div>
        <button
          type="button"
          className="topbar-edge"
          hidden={topbarExpanded || Boolean(activeModelGuide)}
          aria-label="Expand top banner"
          aria-expanded={topbarExpanded}
          title="Expand top banner"
          onMouseEnter={() => {
            clearTopbarCollapseTimer();
            if (topbarEdgeHoverDisabled.current) return;
            if (!topbarExpanded) {
              topbarEdgeHoverOpened.current = true;
              setTopbarExpanded(true);
            }
          }}
          onMouseLeave={() => {
            topbarEdgeHoverOpened.current = false;
            scheduleTopbarCollapse();
          }}
          onClick={() => {
            if (topbarEdgeHoverOpened.current) {
              topbarEdgeHoverOpened.current = false;
              topbarEdgeHoverDisabled.current = true;
              return;
            }
            topbarEdgeHoverDisabled.current = !topbarEdgeHoverDisabled.current;
            toggleTopbarExpanded();
          }}
        >
          <span className="topbar-edge-dots" aria-hidden="true">
            <span /><span /><span />
          </span>
        </button>
      </header>
      </div>
      <main
        className="workspace"
        data-drawer-open={missionsOpen || upcomingOpen}
        onKeyDown={(event) => {
          if (
            event.key === "Escape" &&
            (missionsOpen || upcomingOpen) &&
            !event.defaultPrevented
          ) {
            event.preventDefault();
            setMissionsOpen(false);
            setUpcomingOpen(false);
            (upcomingOpen ? upcomingToggle : missionsToggle).current?.focus();
          }
        }}
      >
        <section
          ref={viewport}
          className="viewport"
          data-constellation-view={constellationView}
          aria-label={
            lunarHistory
              ? lunarHistory.mission.name + " " + historyViewLabel(lunarHistory)
              : lunarReplay
                ? "Moon from LRO"
                : earthObsReplay
                  ? earthObservationPhoto?.mission + " Earth observation"
                  : earthReplay
                    ? earthPhoto?.iss ? "Earth from the ISS" : "Earth from DSCOVR"
                    : replay
                      ? observation.name + " sky view"
                    : trackRoman
                      ? "Roman spacecraft view"
                      : extraTelescope ? telescopes[extraTelescope].name + " spacecraft view"
                      : (preset === "size-compare"
                          ? "Planet size comparison"
                          : preset === "system"
                          ? "Solar system"
                          : preset === "galaxy"
                          ? "Milky Way voyage"
                          : (bodyView ?? "Earth")) + " view"
          }
          aria-describedby="view-help"
          tabIndex={0}
          onKeyDown={onViewKey}
          onPointerDownCapture={event => { viewerPress.current = { x: event.clientX, y: event.clientY }; }}
          onClickCapture={event => {
            if (!(event.target instanceof Element) || event.target.closest("dialog")) return;
            const start = viewerPress.current;
            viewerPress.current = null;
            if (event.detail === 0 || !start || Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 8) viewerClick();
          }}
        >
          <ViewBoundary
            onUnavailable={() => {
              setViewAvailable(false);
              if (replay) arrive();
            }}
          >
            <SpaceView
              observation={replay && !surfaceReplay ? observation : null}
              observationPosition={replay && !surfaceReplay ? replayPosition : null}
              observationOpacity={overlayOpacity}
              otherTelescopes={otherTelescopes}
              issOrbit={issOrbit}
              issPreview={issPreview}
              renderPaused={Boolean(openModelPart)}
              modelParts={activeModelGuide ? { id: activeModelGuide, buttons: modelPartButtons } : undefined}
              telescopeMarkers={telescopeMarkers}
              trackedTelescope={!replay && !lunarHistory ? extraTelescope : null}
              issCapture={earthReplay ? earthPhoto?.iss : undefined}
              showIssCaptureLocation={showIssCaptureLocation}
              earthPhotoPosition={
                earthReplay ? (earthPhoto?.position ?? null) : null
              }
              lunarPhoto={lunarReplay ? moonPhoto : null}
              earthObservationPhoto={earthObsReplay ? earthObservationPhoto : null}
              mercuryPhoto={mercuryReplay ? mercuryPhoto : null}
              venusPhoto={venusReplay ? venusPhoto : null}
              marsPhoto={marsPhotoReplay ? marsReplayPhoto : null}
              jupiterPhoto={jupiterReplay ? jupiterPhoto : null}
              saturnPhoto={saturnReplay ? saturnPhoto : null}
              uranusPhoto={uranusReplay ? uranusPhoto : null}
              neptunePhoto={neptuneReplay ? neptunePhoto : null}
              plutoPhoto={plutoReplay ? plutoPhoto : null}
              selectedVisit={replay && !surfaceReplay ? activeVisit : null}
              currentRoman={romanPosition}
              trackRoman={trackRoman}
              showTelescopeOrbits={showTelescopeOrbits && !constellationView}
              showIssOrbit={showIssOrbit && !constellationView}
              showPlanetOrbits={(showPlanetOrbits || (galaxyView && voyageAu < 220)) && !constellationView}
              showDwarfOrbits={showDwarfOrbits && !constellationView}
              dwarfMarkers={dwarfMarkers}
              showConstellations={showConstellations}
              highlightedConstellation={selectedConstellation?.id}
              onSelectConstellation={replay || missionDate || voyagerId || solarProbeId || jupiterCruiseId || smallBodyActive || roadsterView || inspectedCraft
                ? undefined : selectConstellationFromSky}
              showExoplanets={showExoplanets}
              exoplanetGroups={shownExoplanetGroups}
              highlightedExoplanet={selectedExoplanet?.id}
              onSelectExoplanet={replay || missionDate || voyagerId || solarProbeId || jupiterCruiseId || smallBodyActive || roadsterView || inspectedCraft
                ? undefined : openExoplanet}
              showSkyEvents={showSkyEvents}
              skyEventGroups={shownSkyEventGroups}
              skyEvent={viewedSkyEvent ?? undefined}
              surfaceLabels={surfaceLayer}
              onSelectSkyEvent={replay || missionDate || voyagerId || solarProbeId || jupiterCruiseId || smallBodyActive || roadsterView || inspectedCraft
                ? undefined : openSkyEvent}
              showL2Region={l2RegionActive}
              poleFieldBody={showPoleField && bodyMission && bodyMission !== "sun" ? bodyMission : null}
              earthMoonActive={earthMoonActive}
              hideMoonOrbits={hideMoonOrbits || constellationView}
              romanMarker={romanMarker}
              l2Marker={l2Marker}
              roadsterPosition={roadsterPosition}
              roadsterMarker={roadsterMarker}
              showRoadsterOrbit={showRoadsterOrbit && !constellationView}
              inspectRoadster={preset === "inspect-roadster"}
              voyagerPositions={voyagerPositions}
              voyagerMarkers={voyagerMarkers}
              showVoyagerPath={constellationView ? { "voyager-1": false, "voyager-2": false } : voyagerPaths}
              inspectVoyager={preset === "inspect-voyager-1" ? "voyager-1" : preset === "inspect-voyager-2" ? "voyager-2" : null}
              solarProbes={solarProbeLayer}
              jupiterCruises={jupiterCruiseLayer}
              smallBody={smallBodyLayer}
              beltData={beltRows}
              showBelt={galaxyView ? { ...showBelt, kuiper: showBelt.kuiper || (voyageAu > 12 && voyageAu < 400), oort: showBelt.oort || (voyageAu > 18 && voyageAu < 1_200_000) } : showBelt}
              galaxyVoyage={galaxyView && !replay}
              onVoyageDistance={setVoyageAu}
              inspectedCraft={inspectedCraft}
              sizeCompare={preset === "size-compare"}
              sizeCompareLabels={sizeCompareLabels}
              voyagerPhotoAnchors={voyagerPhotoAnchors}
              selectedVoyagerPhoto={selectedVoyagerPhoto}
              earthLaunch={earthLaunch}
              bodyMarkers={{
                earth: earthMarker,
                moon: moonMarker,
                sun: sunMarker,
              }}
              planetMarkers={planetMarkers}
              marsMoonMarkers={marsMoonMarkers}
              saturnMoonMarkers={saturnMoonMarkers}
              saturnActive={saturnActive}
              saturnMoon={saturnActive ? saturnMoon : null}
              showAllSaturnMoons={showAllSaturnMoons && saturnActive}
              showSaturnShepherds={showSaturnShepherds && saturnActive}
              uranusMoonMarkers={uranusMoonMarkers}
              uranusActive={uranusActive}
              uranusMoon={uranusActive ? uranusMoon : null}
              showAllUranusMoons={showAllUranusMoons && uranusActive}
              showUranusRingMoons={showUranusRingMoons && uranusActive}
              neptuneMoonMarkers={neptuneMoonMarkers}
              neptuneActive={neptuneActive}
              plutoMoonMarkers={plutoMoonMarkers}
              plutoActive={plutoActive}
              neptuneMoon={neptuneActive ? neptuneMoon : null}
              showAllNeptuneMoons={showAllNeptuneMoons && neptuneActive}
              showNeptuneArcs={showNeptuneArcs && neptuneActive && visibleRings === "neptune"}
              jupiterMoonMarkers={jupiterMoonMarkers}
              date={sceneDate}
              bodies={bodies}
              lunarHistory={lunarHistory}
              moonMission={bodyMission === "moon"}
              marsActive={marsActive}
              jupiterActive={jupiterActive}
              ringPlanet={visibleRings}
              saturnRings={showSaturnRings}
              showAllJupiterMoons={showAllJupiterMoons && jupiterActive}
              marsFlight={marsFlight}
              mercuryFlight={mercuryFlight}
              venusFlight={venusFlight}
              giantPlanetFlight={giantPlanetFlight}
              reportSceneLoading={reportSceneLoading}
              flashlight={flashlight && !viewingEarth}
              focusMarker={focusMarker}
              marsOverlay={!replay && !lunarHistory && preset === "planet-mars" ? marsOverlay : null}
              overviewScale={scale}
              overviewAnchor={overviewAnchor}
              siteAnchors={lunarSiteAnchors}
              galileoEntryAnchors={galileoEntryAnchors}
              cassiniEntryAnchors={cassiniEntryAnchors}
              huygensSiteAnchors={huygensSiteAnchors}
              marsSiteAnchors={marsSiteAnchors}
              innerPlanetSiteAnchors={innerPlanetSiteAnchors}
              slewing={slewing}
              command={command}
              onArrive={arrive}
              onFrame={() => {
                if (jupiterReplay || saturnReplay || uranusReplay || neptuneReplay || plutoReplay || mercuryReplay || venusReplay || marsPhotoReplay || earthObsReplay) showMissions();
                if (earthPhoto?.iss && earthReplay) {
                  setIssImageOpen(true);
                  return;
                }
                if (technical.current) {
                  technical.current.open = true;
                  technical.current.querySelector("summary")?.focus();
                }
              }}
            />
          </ViewBoundary>
          {guide && activeModelGuide && (
            <div key={activeModelGuide + (activeModelGuide === "iss" && issPreview ? "-preview" : "")}
              className="scene-model-parts" role="group" aria-label={guideName + " model parts"}>
              {guide.parts.map((part, index) => (
                <button type="button" key={part.name} className="model-part-marker" hidden
                  ref={element => { modelPartButtons.current[index] = element; }}
                  aria-label={part.name} aria-haspopup="dialog" title={part.name}
                  onClick={() => setModelPartIndex(index)}>{index + 1}</button>
              ))}
            </div>
          )}
          {guide && openModelPart && <ModelPartDetails name={guideName} part={openModelPart} source={guide.source}
            onClose={() => setModelPartIndex(null)} />}
          {loadingMessage && (
            <p className="scene-asset-loading" role="status">
              <span aria-hidden="true" />
              {loadingMessage}
            </p>
          )}
          {flashlightNotice && (
            <p className="flashlight-notice" role="status">Flashlight is disabled on Earth.</p>
          )}
          {scale && <OverviewScaleLabel scale={scale} anchor={overviewAnchor} />}
          {galaxyView && !replay && (
            <GalaxyScaleWheel
              distanceAu={voyageAu}
              onDistanceAu={distanceAu => setCommand({ action: "galaxy-distance", voyageAu: distanceAu })}
              onSolarSystem={() => setCommand({ action: "galaxy" })}
              onLeave={() => choosePreset("earth")}
            />
          )}
          {preset === "size-compare" && sizeCompareBodies.map(body => (
            <div key={body.id} ref={sizeCompareLabels[body.id]} className="size-compare-label" hidden>
              <strong>{body.label}</strong>
              <span>{Math.round(sizeCompareDiameterKm(body)).toLocaleString("en-US")} km across</span>
              {body.group && <small>{body.group} moon</small>}
            </div>
          ))}
          {surfaceLayer && <SurfaceFeatureButtons labels={surfaceLabels} onOpen={openSurface} />}
          {!replay && !lunarHistory && !surfaceLayer && (
            <>
              {(preset === "moon" || preset === "inspect-moon" || bodyMission === "moon") && (
                <LunarSiteButtons anchors={lunarSiteAnchors} onOpen={openLunarMission} />
              )}
              <LandingSiteButton anchors={galileoEntryAnchors} index={0} mission="Galileo probe" site="Atmospheric entry" onOpen={() => {
                showMissions();
                openBodyMission("jupiter");
                setSearchedPhoto({ id: "galileo-probe", selection: ++searchSelection.current });
              }} />
              <LandingSiteButton anchors={cassiniEntryAnchors} index={0} mission="Cassini" site="Atmospheric entry" onOpen={() => {
                showMissions();
                openBodyMission("saturn");
                setSearchedPhoto({ id: "cassini", selection: ++searchSelection.current });
              }} />
              <LandingSiteButton anchors={huygensSiteAnchors} index={0} mission="Huygens" site={huygensLanding.name} onOpen={() => {
                showMissions();
                openBodyMission("titan");
                setSearchedPhoto({ id: "huygens", selection: ++searchSelection.current });
              }} />
              <MarsSiteButtons anchors={marsSiteAnchors} onOpen={mission => openSearchResult({ kind: "mars-mission", mission })} />
              <InnerPlanetSiteButtons anchors={innerPlanetSiteAnchors} onOpen={(body, missionId) =>
                openSearchResult({ kind: "inner-planet-mission", body, missionId: innerMissionKey(body, missionId) })
              } />
            </>
          )}
          {!replay && (
            <>
              <ObjectPopover
                anchor={romanMarker}
                name="Roman"
                kind="Telescope"
                color={sceneColors.roman}
                locator
                onView={() => selectTelescopeMission("roman")}
                onMission={() => selectTelescopeMission("roman")}
              />
              {l2RegionActive && (
                <div ref={l2Marker} className="object-anchor l2-region-label" hidden>
                  <span>Sun–Earth L2</span>
                  <small>Shared halo band</small>
                </div>
              )}
              {additionalTelescopes.map(id => (
                <ObjectPopover key={id} anchor={telescopeMarkers[id]} name={telescopes[id].name}
                  kind={id === "iss" ? "Space station" : "Telescope"} color={sceneColors[id]} locator
                  onView={() => selectTelescopeMission(id)} onMission={() => selectTelescopeMission(id)} />
              ))}
              <ObjectPopover anchor={roadsterMarker} name={roadsterName} kind="Sun-orbiting spacecraft"
                color={roadsterColor} locator onView={() => selectRoadster()} onMission={() => selectRoadster()} />
              {solarProbeIds.map(id => (
                <ObjectPopover key={id} anchor={solarProbeMarkers[id]} name={solarProbeCraft[id].name} kind="Solar spacecraft"
                  color={solarProbeCraft[id].color} locator onView={() => selectSolarProbe(id)} onMission={() => selectSolarProbe(id)} />
              ))}
              {jupiterCruiseIds.map(id => (
                <ObjectPopover key={id} anchor={jupiterCruiseMarkers[id]} name={jupiterCruiseCraft[id].name} kind="Jupiter spacecraft"
                  color={jupiterCruiseCraft[id].color} locator onView={() => selectJupiterCruise(id)} onMission={() => selectJupiterCruise(id)} />
              ))}
              {smallBodyLayer && (
                <ObjectPopover key={smallBodyLayer.mission} anchor={smallBodyCraftMarker} name={smallBodyInfo.name} kind="Spacecraft"
                  color={smallBodyInfo.color} locator onView={() => selectSmallBody(smallBodyInfo.id, "craft")} onMission={() => selectSmallBody(smallBodyInfo.id, "craft")} />
              )}
              {smallBodyLayer?.targets.map((target, index) => (
                <ObjectPopover key={smallBodyLayer.mission + target.key} anchor={smallBodyTargetMarkers[index]} name={target.name}
                  kind={target.kind === "comet" ? "Comet" : target.kind === "dwarf" ? "Dwarf planet" : target.kind === "moon" ? "Moon" : "Asteroid"} color={smallBodyInfo.color} locator
                  onView={() => selectSmallBody(smallBodyInfo.id, "target", null, target.key)} onMission={() => selectSmallBody(smallBodyInfo.id, "target", null, target.key)} />
              ))}
              {voyagerIds.map(id => (
                <ObjectPopover key={id} anchor={voyagerMarkers[id]} name={voyagerCraft[id].name} kind="Interstellar spacecraft"
                  color={voyagerCraft[id].color} locator onView={() => selectVoyager(id)} onMission={() => selectVoyager(id)} />
              ))}
              {voyagerPhotos.map(photo => voyagerPaths[photo.craft] ? (
                <div key={photo.id} ref={voyagerPhotoAnchors[photo.id]} className="voyager-photo" hidden style={{ color: voyagerCraft[photo.craft].color }}>
                  <button type="button" aria-label={photo.title + ", " + photo.taken} onClick={() => selectVoyager(photo.craft, "path", photo.id)}>
                    <span className="voyager-photo-dot" aria-hidden="true" />
                    <img src={import.meta.env.BASE_URL + photo.file.replace(".webp", "-thumb.webp")} alt="" />
                    <small>{photo.title}</small>
                  </button>
                </div>
              ) : null)}
              <ObjectPopover
                anchor={earthMarker}
                name={bodyName("earth")}
                kind="Planet"
                color={sceneColors.earth}
                locator
                onView={() => jumpToBody("earth")}
                onMission={() => selectMission("earth")}
              />
              <ObjectPopover
                anchor={moonMarker}
                name={bodyName("moon")}
                kind="Natural satellite"
                color={sceneColors.moon}
                locator
                onView={() => jumpToBody("moon")}
                onMission={() => selectMission("moon")}
              />
              <ObjectPopover
                anchor={sunMarker}
                name={bodyName("sun")}
                kind="Our Star"
                color={sceneColors.sun}
                locator
                onView={() => jumpToBody("sun")}
                onMission={() => selectMission("sun")}
              />
              {marsMoonIds.map(id => (
                <ObjectPopover key={id} anchor={marsMoonMarkers[id]} name={marsMoons[id].name}
                  kind="Mars moon" color={marsMoons[id].color} locator onView={() => jumpToBody(id)} onMission={() => selectMission(id)} />
              ))}
              {saturnMoonIds.map(id => (
                <ObjectPopover key={id} anchor={saturnMoonMarkers[id]} name={saturnMoonRecord(id).name}
                  kind="Saturn moon" color={saturnMoonProfiles[id].color} locator onView={() => jumpToBody(id)} onMission={() => selectMission(id)} />
              ))}
              {uranusMoonIds.map(id => (
                <ObjectPopover key={id} anchor={uranusMoonMarkers[id]} name={uranusMoonRecord(id).name}
                  kind="Uranus moon" color={uranusMoonProfiles[id].color} locator onView={() => jumpToBody(id)} onMission={() => selectMission(id)} />
              ))}
              {neptuneMoonIds.map(id => (
                <ObjectPopover key={id} anchor={neptuneMoonMarkers[id]} name={neptuneMoonRecord(id).name}
                  kind="Neptune moon" color={neptuneMoonProfiles[id].color} locator onView={() => jumpToBody(id)} onMission={() => selectMission(id)} />
              ))}
              {plutoMoonIds.map(id => (
                <ObjectPopover key={id} anchor={plutoMoonMarkers[id]} name={plutoMoonRecord(id).name}
                  kind="Pluto moon" color={plutoMoonProfiles[id].color} locator openMissionOnClick
                  onView={() => jumpToBody(id)} onMission={() => selectMission(id)} />
              ))}
              {jupiterMoonIds.map(id => (
                <ObjectPopover key={id} anchor={jupiterMoonMarkers[id]} name={jupiterMoonRecord(id).name}
                  kind="Jupiter moon" color={galileanMoons[id].color} locator onView={() => jumpToBody(id)} onMission={() => selectMission(id)} />
              ))}
              {planetIds.map((id) => (
                <ObjectPopover
                  key={id}
                  anchor={planetMarkers[id]}
                  name={planets[id].name}
                  kind={planets[id].kind}
                  color={planets[id].color}
                  locator
                  onView={() => jumpToBody(id)}
                  onMission={() => selectMission(id)}
                />
              ))}
              {showDwarfOrbits && smallBodyMissions.filter(item => item.kind === "dwarf").map(item => (
                <ObjectPopover
                  key={item.id}
                  anchor={dwarfMarkers[item.id]}
                  name={item.name}
                  kind="Dwarf planet"
                  color={item.color}
                  locator
                  onView={() => openSmallBody(item.id)}
                  onMission={() => openSmallBody(item.id)}
                />
              ))}
            </>
          )}
          <div className="view-label" data-collapsed={!showViewLabel} data-tour="label">
            <button
              type="button"
              className="quiet view-label-toggle"
              aria-controls="view-label-content"
              aria-expanded={showViewLabel}
              aria-label={
                showViewLabel
                  ? "Hide object information"
                  : "Show object information"
              }
              title={
                showViewLabel
                  ? "Hide object information"
                  : "Show object information"
              }
              onClick={() => setShowViewLabel((visible) => !visible)}
            />
            <div id="view-label-content" hidden={!showViewLabel}>
              <button
                type="button"
                className="view-mission-link"
                aria-controls="missions-drawer"
                title={replay ? "Open replay details" : "Open current mission"}
                onClick={openCurrentViewMission}
              >
                {viewLabel(viewFocus)}
              </button>
              {preset === "wide" && viewFocus.kind === "telescope" && (
                <small>Scroll in to inspect the telescope</small>
              )}
              {viewSources(viewFocus).map(source => (
                <small key={source.url}>
                  <a className="sky-credit" href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
                </small>
              ))}
            </div>
          </div>
          {slewing && (
            <button id="skip" className="skip" onClick={arrive}>
              Skip camera move
            </button>
          )}
          {replayLinkMessage && <p className="frame-note" role="status">{replayLinkMessage}</p>}
          {marsFlight && <p className="frame-note">{marsFlight.flight.label} / Archived Mars-centered track</p>}
          {mercuryFlight && <p className="frame-note">{mercuryFlight.flight.label} / Archived Mercury-centered track</p>}
          {venusFlight && <p className="frame-note">{venusFlight.flight.label} / Archived Venus-centered track</p>}
          {giantPlanetFlight && <p className="frame-note">{giantPlanetFlight.flight.label} / Archived {encounterCenterName(giantPlanetFlight.flight.id)}-centered track</p>}
          {!replayLinkMessage && lunarHistory && (
            <p className="frame-note">{historyViewLabel(lunarHistory)}</p>
          )}
          {stage === "lunar" && (
            <p className="frame-note">LROC observation footprint on the surface</p>
          )}
          {stage === "earth-obs" && (
            <p className="frame-note">Earth-observation image frame at the reconstructed viewpoint</p>
          )}
          {stage === "mercury" && (
            <p className="frame-note">Image frame at the reconstructed viewpoint</p>
          )}
          {stage === "venus" && (
            <p className="frame-note">Image frame at the reconstructed viewpoint</p>
          )}
          {(stage === "mars-photo" || stage === "jupiter-photo" || stage === "saturn-photo" || stage === "uranus-photo" || stage === "neptune-photo" || stage === "pluto-photo") && (
            <p className="frame-note">Image frame at the reconstructed viewpoint</p>
          )}
          {stage === "epic" && (
            <p className="frame-note">
              {earthPhoto?.iss
                ? showIssCaptureLocation ? "ISS position and viewing direction at capture time"
                  : earthPhoto.iss.center ? "Approximate photo location" : "Point below the ISS at capture time"
                : "3D view from the recorded spacecraft position"}
            </p>
          )}
          {!replayLinkMessage && stage === "replay" && (
            <p className="frame-note">
              {skyOnly
                ? "Sky-only replay: the white frame shows the verified pointing. The historical spacecraft position is unavailable."
                : activeVisit
                ? "Marker shows the visit pointing center"
                : observation.approximateFrame
                  ? "Approximate field centered on the published star position"
                  : "Release image aligned from embedded sky coordinates"}
            </p>
          )}
          <div className="view-footer">
            <div className="view-navigation">
              <button
                type="button"
                className="view-help-toggle"
                data-tour="move"
                aria-controls="view-help"
                aria-expanded={showViewHelp}
                aria-label={showViewHelp ? undefined : "Show navigation tip"}
                title={
                  showViewHelp ? "Hide navigation tip" : "Show navigation tip"
                }
                onClick={() => setShowViewHelp((visible) => !visible)}
              >
                <span id="view-help" hidden={!showViewHelp}>
                  {preset === "size-compare" ? (
                    <>
                      <span className="pointer-view-help">Drag to pan &middot; Right-drag to orbit &middot; Scroll to zoom &middot; Flashlight (F)</span>
                      <span className="touch-view-help">Drag to pan &middot; Pinch to zoom &middot; Two-finger twist to orbit</span>
                    </>
                  ) : (
                    <>
                      <span className="pointer-view-help">Drag or use arrow keys &middot; Scroll or use + / &minus; to
                        zoom &middot; Flashlight (F)</span>
                      <span className="touch-view-help">Drag to look &middot; Pinch to zoom</span>
                    </>
                  )}
                </span>
              </button>
              <div
                className="view-buttons"
                data-tour="zoom"
                role="group"
                aria-label="View controls"
              >
                <button
                  onClick={() => setCommand({ action: "zoom-out" })}
                  disabled={!viewAvailable || slewing}
                  aria-label="Zoom out"
                />
                <button
                  onClick={() => setCommand({ action: "zoom-in" })}
                  disabled={!viewAvailable || slewing}
                  aria-label="Zoom in"
                  className="zoom-in"
                />
                <button type="button" className="quiet flashlight-toggle" aria-pressed={flashlight && !viewingEarth}
                  aria-keyshortcuts="F" title="Toggle flashlight (F)" disabled={!viewAvailable}
                  onClick={toggleFlashlight}>Flashlight</button>
              </div>
            </div>
            <button type="button" className="quiet mobile-views-toggle"
              aria-expanded={mobileViewsOpen} aria-controls="view-options"
              onClick={() => setMobileViewsOpen(open => !open)}>
              {replay ? "Views" : "Views & orbits"}
            </button>
            <div className="view-options" id="view-options" data-mobile-open={mobileViewsOpen}>
              {!replay && (
                <details className="orbit-dropdown" data-tour="orbits">
                  <summary className="quiet">Orbits</summary>
                  <div className="orbit-dropdown-panel">
                    <div className="orbit-group" data-orbit-group="sky">
                      <span className="orbit-group-title">Sky</span>
                      <label>
                        <input type="checkbox" checked={showConstellations} disabled={!viewAvailable}
                          onChange={event => setShowConstellations(event.currentTarget.checked)} />
                        Constellations
                      </label>
                      <label>
                        <input type="checkbox" checked={showExoplanets} disabled={!viewAvailable}
                          onChange={event => setShowExoplanets(event.currentTarget.checked)} />
                        Exoplanets
                      </label>
                      <label>
                        <input type="checkbox" checked={showSkyEvents} disabled={!viewAvailable}
                          onChange={event => setShowSkyEvents(event.currentTarget.checked)} />
                        Sky events
                      </label>
                      <label>
                        <input type="checkbox" checked={showSurfaceLabels} disabled={!viewAvailable}
                          onChange={event => setShowSurfaceLabels(event.currentTarget.checked)} />
                        Surface labels
                      </label>
                    </div>
                    <div className="orbit-group">
                      <span className="orbit-group-title">Telescopes</span>
                      <label style={{ color: sceneColors.roman }}>
                        <input
                          type="checkbox"
                          checked={showTelescopeOrbits}
                          disabled={!viewAvailable}
                          onChange={(event) =>
                            setShowTelescopeOrbits(event.currentTarget.checked)
                          }
                        />{" "}
                        Telescope orbits
                      </label>
                      {showTelescopeOrbits && (
                        <div className="orbit-legend" aria-label="Telescope orbit styles">
                          {telescopeOptions.map((id) => {
                            const style =
                              id === "chandra" || id === "tess"
                                ? "solid"
                                : id === "webb" || id === "euclid" || id === "roman" || id === "spitzer" || id === "gaia" || id === "kepler"
                                  ? "dash"
                                  : "fine-dash";
                            const styleLabel =
                              style === "solid" ? "solid" : style === "dash" ? "dashed" : "dotted";
                            return (
                              <span key={id} data-style={style} style={{ color: sceneColors[id] }}>
                                {telescopes[id].name}
                                <span className="orbit-style">{styleLabel}</span>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <div className="orbit-group">
                      <span className="orbit-group-title">Spacecraft</span>
                      <label style={{ color: sceneColors.iss }}>
                        <input
                          type="checkbox"
                          checked={showIssOrbit}
                          disabled={!viewAvailable}
                          onChange={(event) =>
                            setShowIssOrbit(event.currentTarget.checked)
                          }
                        />{" "}
                        {telescopes.iss.name}
                      </label>
                      <label style={{ color: roadsterColor }}>
                        <input
                          type="checkbox"
                          checked={showRoadsterOrbit}
                          disabled={!viewAvailable}
                          onChange={(event) =>
                            setShowRoadsterOrbit(event.currentTarget.checked)
                          }
                        />{" "}
                        {roadsterName}
                      </label>
                      {(showIssOrbit || showRoadsterOrbit) && (
                        <div className="orbit-legend" aria-label="Spacecraft orbit styles">
                          {showIssOrbit && (
                            <span data-style="fine-dash" style={{ color: sceneColors.iss }}>
                              {telescopes.iss.name}
                              <span className="orbit-style">dotted</span>
                            </span>
                          )}
                          {showRoadsterOrbit && (
                            <span data-style="solid" style={{ color: roadsterColor }}>
                              {roadsterName}
                              <span className="orbit-style">solid</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="orbit-group">
                      <span className="orbit-group-title">Planets</span>
                      <label style={{ color: sceneColors.earth }}>
                        <input
                          type="checkbox"
                          checked={showPlanetOrbits}
                          disabled={!viewAvailable}
                          onChange={(event) =>
                            setShowPlanetOrbits(event.currentTarget.checked)
                          }
                        />{" "}
                        Planet orbits
                      </label>
                      {showPlanetOrbits && (
                        <div
                          className="orbit-legend"
                          aria-label="Planet orbit styles"
                        >
                          {planetOrder.map((id) => (
                            <span
                              key={id}
                              data-style="solid"
                              style={{
                                color:
                                  id === "earth"
                                    ? sceneColors.earth
                                    : planets[id].color,
                              }}
                            >
                              {bodyName(id)}
                              <span className="orbit-style">solid</span>
                            </span>
                          ))}
                        </div>
                      )}
                      <label style={{ color: smallBodyMissions.find((item) => item.id === "eris")?.color }}>
                        <input
                          type="checkbox"
                          checked={showDwarfOrbits}
                          disabled={!viewAvailable}
                          onChange={(event) =>
                            setShowDwarfOrbits(event.currentTarget.checked)
                          }
                        />{" "}
                        Dwarf planet orbits
                      </label>
                      {showDwarfOrbits && (
                        <div
                          className="orbit-legend"
                          aria-label="Dwarf planet orbit styles"
                        >
                          {smallBodyMissions.filter((item) => item.kind === "dwarf").map((item) => (
                            <span key={item.id} data-style="solid" style={{ color: item.color }}>
                              {item.name}
                              <span className="orbit-style">solid</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="orbit-group">
                      <span className="orbit-group-title">Small bodies</span>
                      {([
                        ["belt", "Asteroid belt", "the 3,200 largest main-belt asteroids, each on its own orbit"],
                        ["trojans", "Jupiter Trojans", "two swarms that share Jupiter's orbit"],
                        ["kuiper", "Kuiper belt", "icy bodies beyond Neptune"],
                        ["scattered", "Scattered disc", "icy bodies on stretched orbits, out to about 1,500 AU, with a label"],
                        ["oort", "Oort cloud", "a labeled model of the shells of comets 2,000 to 100,000 AU out; zoom far out to see it"],
                      ] as const).map(([group, label, note]) => (
                        <label key={group} style={{ color: beltColors[group] }} title={note}>
                          <input
                            type="checkbox"
                            checked={showBelt[group]}
                            disabled={!viewAvailable}
                            onChange={(event) => {
                              const checked = event.currentTarget.checked;
                              setShowBelt((shown) => ({ ...shown, [group]: checked }));
                            }}
                          />{" "}
                          {label}
                        </label>
                      ))}
                      {beltRows && Math.abs(julianDate(sceneDate.getTime()) - elementsEpoch(beltRows.groups.belt)) / 365.25 > 100 && (
                        <p className="muted">
                          This date is more than 100 years from the orbits these swarms are computed from. Each object moves along its own orbit,
                          but planets slowly bend those orbits, so the positions here are only roughly right.
                        </p>
                      )}
                    </div>
                  </div>
                </details>
              )}
              <div
                className="camera-shortcuts"
                role="group"
                aria-label="Camera views"
              >
                {cameraShortcuts
                  .filter((view) => !replay || view.id === "earth")
                  .map((view) => {
                    const active = !replay && preset === view.id;
                    return (
                      <button
                        key={view.id}
                        className="quiet camera-shortcut"
                        data-tour="cameras"
                        aria-pressed={active}
                        disabled={!viewAvailable && !replay}
                        style={{ color: view.color }}
                        onClick={() => {
                          selectMission("earth");
                        }}
                      >
                        {view.label}
                      </button>
                    );
                  })}
                {!replay && (() => {
                  const activeSpacecraft = stage === "shuttle"
                    ? spacecraftViews.find((view) => view.id === "space-shuttle")
                    : preset === "roadster-earth-launch"
                    ? spacecraftViews.find((view) => view.id === "inspect-roadster")
                    : spacecraftViews.find((view) => view.id === preset);
                  const activeTelescope = telescopeOptions.find((id) => preset === `inspect-${id}`);
                  const activeMoon = sunMoonViews.find((view) => view.id === preset);
                  const activeDwarf = smallBodyActive && smallBodyInfo.kind === "dwarf" ? smallBodyInfo : null;
                  const activeSmallBody = smallBodyActive && smallBodyInfo.kind !== "dwarf" ? smallBodyInfo : null;
                  const goTo = activeTelescope
                    ? { label: telescopes[activeTelescope].name, color: sceneColors[activeTelescope] }
                    : activeSpacecraft
                      ? { label: activeSpacecraft.label, color: activeSpacecraft.color }
                      : viewedPlanet
                        ? { label: viewedPlanet.name, color: viewedId === "earth" ? sceneColors.earth : viewedPlanet.color }
                        : activeDwarf
                          ? { label: smallBodyFocusName, color: activeDwarf.color }
                          : activeMoon
                            ? { label: activeMoon.label, color: activeMoon.color }
                            : activeSmallBody
                              ? { label: activeSmallBody.name, color: activeSmallBody.color }
                              : null;
                  const chooseGoTo = (action: () => void) => (event: { currentTarget: HTMLButtonElement }) => {
                    action();
                    event.currentTarget.closest(".go-dropdown")?.removeAttribute("open");
                  };
                  const openSpacecraft = (id: (typeof spacecraftViews)[number]["id"]) => {
                    if (id === "inspect-iss") selectTelescopeMission("iss");
                    else if (id === "inspect-voyager-1") selectVoyager("voyager-1");
                    else if (id === "inspect-voyager-2") selectVoyager("voyager-2");
                    else if (id === "inspect-parker") selectSolarProbe("parker");
                    else if (id === "inspect-solar-orbiter") selectSolarProbe("solar-orbiter");
                    else if (id === "inspect-europa-clipper") selectJupiterCruise("europa-clipper");
                    else if (id === "inspect-juice") selectJupiterCruise("juice");
                    else if (id === "inspect-roadster") selectRoadster();
                    else if (id === "space-shuttle") selectShuttle();
                  };
                  return (
                  <>
                    <details className="orbit-dropdown go-dropdown" data-tour="menus">
                      <summary
                        className="quiet"
                        aria-label="Go to an object"
                        aria-disabled={!viewAvailable || undefined}
                        style={{ color: goTo?.color, pointerEvents: viewAvailable ? undefined : "none" }}
                      >
                        {goTo?.label ?? "Go to"}
                      </summary>
                      <div className="orbit-dropdown-panel go-dropdown-panel">
                        <details className="go-group" open={activeTelescope ? true : undefined}>
                          <summary>Telescopes</summary>
                          {telescopeOptions.map((id) => (
                            <button
                              key={id}
                              type="button"
                              className="go-item"
                              style={{ color: sceneColors[id] }}
                              aria-current={activeTelescope === id ? "true" : undefined}
                              disabled={!viewAvailable}
                              onClick={chooseGoTo(() => selectTelescopeMission(id))}
                            >
                              {telescopes[id].name}
                            </button>
                          ))}
                        </details>
                        <details className="go-group" open={activeSpacecraft ? true : undefined}>
                          <summary>Spacecraft</summary>
                          {spacecraftViews.map((view) => (
                            <button
                              key={view.id}
                              type="button"
                              className="go-item"
                              style={{ color: view.color }}
                              aria-current={activeSpacecraft?.id === view.id ? "true" : undefined}
                              disabled={!viewAvailable}
                              onClick={chooseGoTo(() => openSpacecraft(view.id))}
                            >
                              {view.label}
                            </button>
                          ))}
                        </details>
                        <details className="go-group" open={viewedPlanet ? true : undefined}>
                          <summary>Planets</summary>
                          {planetOrder.map((id) => (
                            <button
                              key={id}
                              type="button"
                              className="go-item"
                              style={{ color: id === "earth" ? sceneColors.earth : planets[id].color }}
                              aria-current={viewedPlanet && viewedId === id ? "true" : undefined}
                              disabled={!viewAvailable}
                              onClick={chooseGoTo(() => selectMission(id))}
                            >
                              {bodyName(id)}
                            </button>
                          ))}
                        </details>
                        <details className="go-group" open={activeDwarf ? true : undefined}>
                          <summary>Dwarf planets</summary>
                          {smallBodyMissions.filter((item) => item.kind === "dwarf").map((item) => (
                            <Fragment key={item.id}>
                              <button
                                type="button"
                                className="go-item"
                                style={{ color: item.color }}
                                aria-current={activeDwarf?.id === item.id && smallBodyFocusTarget?.kind !== "moon" ? "true" : undefined}
                                disabled={!viewAvailable}
                                onClick={chooseGoTo(() => openSmallBody(item.id))}
                              >
                                {item.name}
                              </button>
                              {item.targets.filter(target => target.kind === "moon").map(moon => (
                                <button
                                  key={moon.key}
                                  type="button"
                                  className="go-item"
                                  style={{ color: item.color, paddingInlineStart: "1.15rem" }}
                                  aria-current={smallBodyActive && smallBodyId === item.id && smallBodyFocus === moon.key ? "true" : undefined}
                                  disabled={!viewAvailable}
                                  onClick={chooseGoTo(() => selectSmallBody(item.id, "target", null, moon.key, true))}
                                >
                                  {moon.name}
                                </button>
                              ))}
                            </Fragment>
                          ))}
                        </details>
                        <details className="go-group" open={activeMoon ? true : undefined}>
                          <summary>Sun &amp; Moons</summary>
                          {sunMoonViews.map((view) => (
                            <button
                              key={view.id}
                              type="button"
                              className="go-item"
                              style={{ color: view.color }}
                              aria-current={activeMoon?.id === view.id ? "true" : undefined}
                              disabled={!viewAvailable}
                              onClick={chooseGoTo(() => selectMission(view.body))}
                            >
                              {view.label}
                            </button>
                          ))}
                        </details>
                        <details className="go-group" open={activeSmallBody ? true : undefined}>
                          <summary>Comets &amp; Asteroids</summary>
                          <p className="orbit-group-title">Spacecraft missions</p>
                          {smallBodyMissions.filter((item) => !item.object).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              className="go-item"
                              style={{ color: item.color }}
                              aria-current={activeSmallBody?.id === item.id ? "true" : undefined}
                              disabled={!viewAvailable}
                              onClick={chooseGoTo(() => openSmallBody(item.id))}
                            >
                              {item.name}
                            </button>
                          ))}
                          <p className="orbit-group-title">Famous comets and asteroids</p>
                          {smallBodyMissions.filter((item) => item.object && item.kind !== "dwarf").map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              className="go-item"
                              style={{ color: item.color }}
                              aria-current={activeSmallBody?.id === item.id ? "true" : undefined}
                              disabled={!viewAvailable}
                              onClick={chooseGoTo(() => openSmallBody(item.id))}
                            >
                              {item.name}
                            </button>
                          ))}
                        </details>
                      </div>
                    </details>
                    <select
                      aria-label="Overview camera views"
                      data-tour="menus"
                      className="camera-select quiet"
                      value={
                        overviewViews.some((view) => view.id === preset)
                          ? preset
                          : ""
                      }
                      disabled={!viewAvailable}
                      style={{
                        color: overviewViews.find((view) => view.id === preset)
                          ?.color,
                      }}
                      onChange={(event) => {
                        const view = overviewViews.find(
                          (item) => item.id === event.currentTarget.value,
                        );
                        if (!view) return;
                        if (view.id === "roadster-orbit") {
                          selectRoadster(view.id);
                          return;
                        }
                        if (view.id === "voyager-1-path" || view.id === "voyager-2-path") {
                          selectVoyagerOverview(view.id === "voyager-1-path" ? "voyager-1" : "voyager-2");
                          return;
                        }
                        if (view.id === "parker-path" || view.id === "solar-orbiter-path") {
                          selectSolarProbe(view.id === "parker-path" ? "parker" : "solar-orbiter", "path");
                          return;
                        }
                        if (view.id === "europa-clipper-path" || view.id === "juice-path") {
                          selectJupiterCruise(view.id === "europa-clipper-path" ? "europa-clipper" : "juice", "path");
                          return;
                        }
                        if (view.id === "size-compare") {
                          openSizeCompare();
                          return;
                        }
                        setSelectedLunarMission(null);
                        if (view.id === "wide") {
                          selectTelescopeMission("roman", true);
                        } else {
                          openBodyMission(view.id === "moon" ? "moon" : view.id === "solar" ? "sun" : null);
                        }
                        if (view.id !== "wide") choosePreset(view.id);
                      }}
                    >
                      <option value="" disabled hidden>
                        Overview
                      </option>
                      {overviewViews.map((view) => (
                        <option key={view.id} value={view.id} style={{ color: view.color }}>
                          {view.label}
                        </option>
                      ))}
                    </select>
                  </>
                  );
                })()}
              </div>
              {replay && (
                <button
                  className="quiet"
                  onClick={() => {
                    setShowIssCaptureLocation(false);
                    setCommand({ action: "reset" });
                  }}
                  disabled={!viewAvailable || slewing}
                >
                  Reset image view
                </button>
              )}
            </div>
          </div>
        </section>
        <div ref={drawerToggles} className="drawer-toggles" data-drawer-open={missionsOpen || upcomingOpen ? "true" : undefined}>
          {/* Only one drawer is open at a time, and the open one keeps the strip to itself. */}
          <button
            ref={missionsToggle}
            className="quiet missions-toggle"
            type="button"
            data-tour="missions"
            aria-controls="missions-drawer"
            aria-expanded={missionsOpen}
            hidden={upcomingOpen}
            onClick={() => missionsOpen ? setMissionsOpen(false) : showMissions()}
          >
            <span className="missions-icon" aria-hidden="true">
              <span />
            </span>
            Missions
          </button>
          {missionsOpen && <div ref={setBackSlot} className="drawer-back-slot" role="group" aria-label="Mission navigation" />}
          <button
            ref={upcomingToggle}
            className="quiet missions-toggle"
            type="button"
            data-tour="upcoming"
            aria-controls="upcoming-drawer"
            aria-expanded={upcomingOpen}
            hidden={missionsOpen}
            onClick={() => {
                setMobileViewsOpen(false);
              setMissionsOpen(false);
              setUpcomingOpen(open => !open);
            }}
          >
            <span className="missions-icon" aria-hidden="true"><span /></span>
            Upcoming
          </button>
        </div>
        {upcomingOpen && <UpcomingPanel onSkyEvent={event => openSkyEvent(event, true)} />}
        <DrawerBackSlot.Provider value={missionsOpen ? backSlot : null}>
        <aside
          ref={missionsDrawer}
          id="missions-drawer"
          className="panel"
          aria-label="Missions"
          hidden={!missionsOpen}
          style={{ "--drawer-head": drawerHead + "px" } as CSSProperties}
        >
          <button type="button" className="quiet mobile-missions-close"
            aria-label="Close Missions and show the full viewer"
            onClick={() => {
              setMissionsOpen(false);
              missionsToggle.current?.focus();
            }}>
            <span aria-hidden="true">×</span> Close
          </button>
          <div className="mission-content">
            {lunarReplay && moonPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => openBodyMission("moon")}>
                    Back to Moon mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">Moon photo replay</p>
                <h1 ref={heading} tabIndex={-1}>
                  {moonPhoto.title}
                </h1>
                <LunarPhoto photo={moonPhoto} />
              </>
            ) : earthObsReplay && earthObservationPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => openBodyMission("earth")}>
                    Back to Earth mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">Earth observation replay</p>
                <h1 ref={heading} tabIndex={-1}>
                  {earthObservationPhoto.title}
                </h1>
                <EarthObservationPhotoDetails photo={earthObservationPhoto} />
              </>
            ) : mercuryReplay && mercuryPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => openBodyMission("mercury")}>
                    Back to Mercury mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">Mercury photo replay</p>
                <h1 ref={heading} tabIndex={-1}>
                  {mercuryPhoto.title}
                </h1>
                <figure>
                  <MissionImage src={import.meta.env.BASE_URL + mercuryPhoto.file} alt={mercuryPhoto.alt} title={mercuryPhoto.title} caption={mercuryPhoto.credit} />
                  <figcaption>{mercuryPhoto.credit}</figcaption>
                </figure>
                <p>{mercuryPhoto.caption}</p>
                <p className="muted">Display mode is an image frame along the reconstructed sightline. Surface coverage is approximate from the Photojournal center and ~1 km scale.</p>
                <details>
                  <summary>Capture details</summary>
                  <dl>
                    <div><dt>Estimated overflight reference</dt><dd>{photoTime(mercuryPhoto.date)}</dd></div>
                    <div><dt>Target (lat, lon)</dt><dd>{mercuryPhoto.target.join(", ")}°</dd></div>
                    <div><dt>Observer (lat, lon, range)</dt><dd>{mercuryPhoto.observer.slice(0, 2).join(", ")}° · {mercuryPhoto.observer[2]} km</dd></div>
                    <div><dt>Altitude</dt><dd>{mercuryPhoto.altitude} km</dd></div>
                    <div><dt>Display mode</dt><dd>Image frame along the reconstructed sightline</dd></div>
                  </dl>
                </details>
                <div className="sources">
                  <a href={mercuryPhoto.source}>Published image</a>
                  {mercuryPhoto.observationLinks.map(link => (
                    <a key={link.id} href={link.url}>{link.id}</a>
                  ))}
                </div>
                {mercuryPhoto.notes && <p className="muted">{mercuryPhoto.notes}</p>}
              </>
            ) : venusReplay && venusPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => openBodyMission("venus")}>
                    Back to Venus mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">Venus photo replay</p>
                <h1 ref={heading} tabIndex={-1}>
                  {venusPhoto.title}
                </h1>
                <figure>
                  <MissionImage src={import.meta.env.BASE_URL + venusPhoto.file} alt={venusPhoto.alt} title={venusPhoto.title} caption={venusPhoto.credit} />
                  <figcaption>{venusPhoto.credit}</figcaption>
                </figure>
                <p>{venusPhoto.caption}</p>
                <p className="muted">Display mode is an image frame along the reconstructed sightline. Coverage notes document how approximate the surface box is.</p>
                <details>
                  <summary>Capture details</summary>
                  <dl>
                    <div><dt>Replay reference</dt><dd>{venusPhoto.timing}</dd></div>
                    <div><dt>Target (lat, lon)</dt><dd>{venusPhoto.target.join(", ")}°</dd></div>
                    <div><dt>Illustrative viewpoint (lat, lon, range)</dt><dd>{venusPhoto.observer.slice(0, 2).join(", ")}° · {venusPhoto.observer[2]} km</dd></div>
                    <div><dt>Illustrative viewpoint altitude</dt><dd>{venusPhoto.altitude} km</dd></div>
                    <div><dt>Display mode</dt><dd>Image frame along the reconstructed sightline</dd></div>
                  </dl>
                </details>
                <div className="sources">
                  <a href={venusPhoto.source}>Published image</a>
                  {venusPhoto.observationLinks.map(link => (
                    <a key={link.id} href={link.url}>{link.id}</a>
                  ))}
                </div>
                {venusPhoto.notes && <p className="muted">{venusPhoto.notes}</p>}
              </>
            ) : jupiterReplay && jupiterPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => { choosePreset(bodyPreset(jupiterPhoto.body)); openBodyMission(jupiterPhoto.body); }}>
                    Back to {bodyName(jupiterPhoto.body)} mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">{bodyName(jupiterPhoto.body)} photo replay</p>
                <h1 ref={heading} tabIndex={-1}>{jupiterPhoto.title}</h1>
                <JupiterPhotoDetails photo={jupiterPhoto} />
              </>
            ) : saturnReplay && saturnPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => { choosePreset(bodyPreset(saturnPhoto.body)); openBodyMission(saturnPhoto.body); }}>
                    Back to {bodyName(saturnPhoto.body)} mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">{bodyName(saturnPhoto.body)} photo replay</p>
                <h1 ref={heading} tabIndex={-1}>{saturnPhoto.title}</h1>
                <SaturnPhotoDetails photo={saturnPhoto} />
              </>
            ) : uranusReplay && uranusPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => { choosePreset(bodyPreset(uranusPhoto.body)); openBodyMission(uranusPhoto.body); }}>
                    Back to {bodyName(uranusPhoto.body)} mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">{bodyName(uranusPhoto.body)} photo replay</p>
                <h1 ref={heading} tabIndex={-1}>{uranusPhoto.title}</h1>
                <UranusPhotoDetails photo={uranusPhoto} />
              </>
            ) : neptuneReplay && neptunePhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => { choosePreset(bodyPreset(neptunePhoto.body)); openBodyMission(neptunePhoto.body); }}>
                    Back to {bodyName(neptunePhoto.body)} mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">{bodyName(neptunePhoto.body)} photo replay</p>
                <h1 ref={heading} tabIndex={-1}>{neptunePhoto.title}</h1>
                <NeptunePhotoDetails photo={neptunePhoto} />
              </>
            ) : plutoReplay && plutoPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => { choosePreset(bodyPreset(plutoPhoto.body)); openBodyMission(plutoPhoto.body); }}>
                    Back to {bodyName(plutoPhoto.body)} mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">{bodyName(plutoPhoto.body)} photo replay</p>
                <h1 ref={heading} tabIndex={-1}>{plutoPhoto.title}</h1>
                <PlutoPhotoDetails photo={plutoPhoto} />
              </>
            ) : marsPhotoReplay && marsReplayPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => openBodyMission("mars")}>
                    Back to Mars mission
                  </button>
                </DrawerBack>
                <p className="eyebrow">Mars photo replay</p>
                <h1 ref={heading} tabIndex={-1}>
                  {marsReplayPhoto.title}
                </h1>
                <figure>
                  <MissionImage src={import.meta.env.BASE_URL + marsReplayPhoto.file} alt={marsReplayPhoto.alt} title={marsReplayPhoto.title} caption={marsReplayPhoto.credit} />
                  <figcaption>{marsReplayPhoto.credit}</figcaption>
                </figure>
                <p>{marsReplayPhoto.caption}</p>
                <p className="muted">The white frame shows the published image along the reconstructed sightline. Coverage notes document how approximate the surface box is.</p>
                <details>
                  <summary>Capture details</summary>
                  <dl>
                    <div><dt>Observation timing</dt><dd>{marsReplayPhoto.timing}</dd></div>
                    <div><dt>Target (lat, lon)</dt><dd>{marsReplayPhoto.target.join(", ")}°</dd></div>
                    <div><dt>Observer (lat, lon, range)</dt><dd>{marsReplayPhoto.observer.slice(0, 2).join(", ")}° · {marsReplayPhoto.observer[2]} km</dd></div>
                    <div><dt>Altitude</dt><dd>{marsReplayPhoto.altitude} km</dd></div>
                    <div><dt>Display mode</dt><dd>Image frame along the reconstructed sightline</dd></div>
                  </dl>
                </details>
                <div className="sources">
                  <a href={marsReplayPhoto.source}>Published image</a>
                  {marsReplayPhoto.observationLinks.map(link => (
                    <a key={link.id} href={link.url}>{link.id}</a>
                  ))}
                </div>
                {marsReplayPhoto.notes && <p className="muted">{marsReplayPhoto.notes}</p>}
              </>
            ) : earthReplay && earthPhoto ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => earthPhoto.iss ? selectTelescopeMission("iss") : openBodyMission("earth")}>
                    {earthPhoto.iss ? "Back to ISS gallery" : "Back to Earth mission"}
                  </button>
                </DrawerBack>
                <p className="eyebrow">{earthPhoto.iss ? "ISS photo replay" : "Earth photo replay"}</p>
                <h1 ref={heading} tabIndex={-1}>
                  {earthPhoto.title}
                </h1>
                <EpicPhoto photo={earthPhoto} />
              </>
            ) : stage === "earth" && voyagerId ? (
              <VoyagerMission id={voyagerId} heading={heading} position={voyagerPositions[voyagerId]} sun={bodies.sun}
                speed={voyagerSpeeds[voyagerId]} available={viewAvailable && (Boolean(voyagerPositions[voyagerId]) || !voyagerRows)}
                selectedPhoto={selectedVoyagerPhoto}
                onBack={() => { setSelectedVoyagerPhoto(null); choosePreset("earth"); openBodyMission(null); }}
                onInspect={() => selectVoyager(voyagerId, "inspect", null, activeModelGuide === voyagerId ? "full" : undefined)}
                modelGuideActive={activeModelGuide === voyagerId} onModelGuide={() => toggleModelGuide(voyagerId)}
                onPath={() => selectVoyagerOverview(voyagerId)}
                onPhoto={photoId => {
                  const photo = voyagerPhotos.find(item => item.id === photoId);
                  if (!photo) return;
                  selectVoyager(photo.craft, "path", photo.id);
                  setVoyagerPaths({ "voyager-1": photo.craft === "voyager-1", "voyager-2": photo.craft === "voyager-2" });
                }} />
            ) : stage === "earth" && solarProbeId ? (
              <SolarProbeMission id={solarProbeId} heading={heading} clock={sceneDate.getTime()} position={solarProbePositions[solarProbeId]} sun={bodies.sun}
                speed={solarProbeSpeeds[solarProbeId]} available={viewAvailable && (Boolean(solarProbePositions[solarProbeId]) || !solarProbeRows)}
                selectedEvent={selectedProbeEvent}
                onBack={() => { setSelectedProbeEvent(null); choosePreset("earth"); openBodyMission(null); }}
                onInspect={() => selectSolarProbe(solarProbeId, "inspect")}
                onPath={() => selectSolarProbe(solarProbeId, "path")}
                onEvent={eventId => selectSolarProbe(solarProbeId, "path", eventId)} />
            ) : stage === "earth" && jupiterCruiseId ? (
              <JupiterCruiseMission id={jupiterCruiseId} heading={heading} clock={sceneDate.getTime()} position={jupiterCruisePositions[jupiterCruiseId]} sun={bodies.sun}
                speed={jupiterCruiseSpeeds[jupiterCruiseId]} available={viewAvailable && (Boolean(jupiterCruisePositions[jupiterCruiseId]) || !jupiterCruiseRows)}
                selectedEvent={selectedCruiseEvent}
                onBack={() => { setSelectedCruiseEvent(null); choosePreset("earth"); openBodyMission(null); }}
                onInspect={() => selectJupiterCruise(jupiterCruiseId, "inspect")}
                onPath={() => selectJupiterCruise(jupiterCruiseId, "path")}
                onEvent={eventId => selectJupiterCruise(jupiterCruiseId, "path", eventId)}
                onOpenPlanet={openDestinationPlanet} />
            ) : stage === "earth" && smallBodyActive ? (
              <SmallBodyMissionPage mission={smallBodyInfo} heading={heading} clock={sceneDate.getTime()} data={smallBodyRows}
                craft={smallBodyLayer?.craft ?? null} sun={bodies.sun} targets={smallBodyLayer?.targets ?? []}
                focusKey={smallBodyFocusTarget?.key ?? smallBodyInfo.targets[0].key}
                available={viewAvailable} selectedEvent={selectedSmallBodyEvent}
                onBack={() => { setSelectedSmallBodyEvent(null); setSmallBodyFocus(null); choosePreset("earth"); openBodyMission(null); }}
                onPath={() => selectSmallBody(smallBodyInfo.id, "path")}
                onCraft={() => selectSmallBody(smallBodyInfo.id, "craft")}
                onTarget={key => selectSmallBody(smallBodyInfo.id, "target", null, key, true)}
                onEvent={eventId => selectSmallBody(smallBodyInfo.id, smallBodyFocusTarget?.kind === "moon" ? "target" : "path", eventId, smallBodyFocusTarget?.kind === "moon" ? smallBodyFocusTarget.key : undefined)} />
            ) : stage === "earth" && roadsterView ? (
              <RoadsterMission heading={heading} available={viewAvailable && Boolean(roadsterPosition || earthLaunch)} distance={roadsterDistance}
                earthLaunch={earthLaunch} launchAvailable={viewAvailable} onEarthLaunch={() => selectRoadster("roadster-earth-launch")}
                onBackToEarth={() => selectMission("earth")}
                onBackToMissions={() => {
                  choosePreset("earth");
                  openBodyMission(null);
                }}
                onInspect={() => selectRoadster()} onOrbit={() => selectRoadster("roadster-orbit")} />
            ) : stage === "earth" && preset === "size-compare" ? (
              <>
                <DrawerBack>
                  <button type="button" className="quiet" onClick={() => { choosePreset("earth"); openBodyMission(null); }}>← Missions</button>
                </DrawerBack>
                <p className="eyebrow">True scale</p>
                <h1 ref={heading} tabIndex={-1}>Planet sizes</h1>
                <p>
                  The Sun, planets, and main moons sit side by side at their published diameters. Start at the Sun–Jupiter end, then drag to pan in any direction (or use the arrow keys) and scroll to zoom all the way in on the smaller worlds.
                </p>
                <p className="muted">Diameters use the same values as the rest of SkyFrame. Moon models reuse the NASA meshes already loaded for each system.</p>
              </>
            ) : stage === "earth" && destinationPage ? (
              <SpacecraftDestinationPage
                pageKey={destinationPage}
                heading={heading}
                onBack={() => openBodyMission(null)}
                onOpenPlanet={openDestinationPlanet}
                onOpenSmallBody={openSmallBody}
                onMarsFocus={focusMarsSite}
                onMarsFlight={startMarsFlight}
                onMarsPhoto={startMarsPhoto}
                onJupiterFlight={startGiantPlanetFlight}
                onJupiterPhoto={startJupiterPhoto}
                onGalileoProbeEntry={focusGalileoProbeEntry}
                onSaturnFlight={startGiantPlanetFlight}
                onSaturnPhoto={startSaturnPhoto}
                onHuygensSite={focusHuygensSite}
                onCassiniFinaleEntry={focusCassiniFinaleEntry}
                onPlutoFlight={startGiantPlanetFlight}
                onPlutoPhoto={startPlutoPhoto}
                onInnerPlanetSite={focusInnerPlanetSite}
                onMercuryFlight={startMercuryFlight}
                onMercuryPhoto={startMercuryPhoto}
                onVenusFlight={startVenusFlight}
                onVenusPhoto={startVenusPhoto}
                onInspectCraft={inspectCraft}
                lunarHistory={lunarHistory}
                onLunarHistory={showLunarHistory}
                lunarPlaying={playing}
                onToggleLunarPlayback={toggleLunarPlayback}
              />
            ) : stage === "earth" && bodyMission ? (
              <BodyMission
                key={searchedPhoto ? bodyMission + "-" + searchedPhoto.selection : bodyMission}
                body={bodyMission}
                initialPhotoId={searchedPhoto?.id}
                heading={heading}
                onBack={() => openBodyMission(null)}
                onInspect={() => choosePreset(bodyPreset(bodyMission), false, undefined, { body: true, poles: showPoleField })}
                showPoleField={showPoleField}
                onTogglePoleField={() => {
                  setShowPoleField(shown => {
                    if (!shown) choosePreset(bodyPreset(bodyMission), false, undefined, { body: true, poles: true });
                    return !shown;
                  });
                }}
                surfaceAtlas={isSurfaceBody(bodyMission) && (
                  <>
                    <button type="button" className="quiet all-moons-toggle" aria-pressed={bodyAtlas === bodyMission}
                      onClick={() => toggleBodyAtlas(bodyMission)}>
                      {bodyAtlas === bodyMission ? "Hide Planetary atlas" : "Show Planetary atlas"}
                    </button>
                    {bodyAtlas === bodyMission && (
                      <SurfaceAtlasPanel catalog={surfaces} choice={surfaceChoice?.body === bodyMission ? surfaceChoice : null}
                        viewed={bodyMission} fixedBody={bodyMission} viewAvailable={viewAvailable}
                        onChoose={viewSurface} onView={feature => { viewSurface(feature); setMissionsOpen(false); viewport.current?.focus({ preventScroll: true }); }}
                        onScale={replayMode ? undefined : measureSurface} />
                    )}
                  </>
                )}
                onSelectBody={selectMission}
                onMarsFocus={focusMarsSite}
                onHuygensSite={focusHuygensSite}
                onInnerPlanetSite={focusInnerPlanetSite}
                onMercuryFlight={startMercuryFlight}
                onMercuryPhoto={startMercuryPhoto}
                onVenusFlight={startVenusFlight}
                onVenusPhoto={startVenusPhoto}
                onMarsFlight={startMarsFlight}
                onMarsPhoto={startMarsPhoto}
                onJupiterPhoto={startJupiterPhoto}
                onGalileoProbeEntry={focusGalileoProbeEntry}
                onSaturnPhoto={startSaturnPhoto}
                onCassiniFinaleEntry={focusCassiniFinaleEntry}
                onUranusPhoto={startUranusPhoto}
                onNeptunePhoto={startNeptunePhoto}
                onPlutoPhoto={startPlutoPhoto}
                onGiantPlanetFlight={startGiantPlanetFlight}
                onInspectCraft={inspectCraft}
                onSolarProbe={id => selectSolarProbe(id)}
                showAllSaturnMoons={showAllSaturnMoons}
                onToggleAllSaturnMoons={() => setShowAllSaturnMoons(shown => !shown)}
                showAllUranusMoons={showAllUranusMoons}
                onToggleAllUranusMoons={() => setShowAllUranusMoons(shown => !shown)}
                showAllNeptuneMoons={showAllNeptuneMoons}
                onToggleAllNeptuneMoons={() => setShowAllNeptuneMoons(shown => !shown)}
                ringPlanet={visibleRings}
                onToggleRings={toggleRings}
                showSaturnRings={showSaturnRings}
                onToggleSaturnRings={toggleSaturnRings}
                showSaturnShepherds={showSaturnShepherds}
                onToggleSaturnShepherds={toggleSaturnShepherds}
                showUranusRingMoons={showUranusRingMoons}
                onToggleUranusRingMoons={toggleUranusRingMoons}
                showNeptuneArcs={showNeptuneArcs}
                onToggleNeptuneArcs={toggleNeptuneArcs}
                showAllJupiterMoons={showAllJupiterMoons}
                onToggleAllJupiterMoons={() => setShowAllJupiterMoons(shown => !shown)}
                hideMoonOrbits={hideMoonOrbits}
                onToggleHideMoonOrbits={() => setHideMoonOrbits(hidden => !hidden)}
                onEarthPhoto={startEarthPhoto}
                onEarthObservationPhoto={startEarthObservationPhoto}
                onMoonPhoto={startMoonPhoto}
                lunarHistory={lunarHistory}
                onLunarHistory={showLunarHistory}
                lunarPlaying={playing}
                onToggleLunarPlayback={toggleLunarPlayback}
                selectedLunarMission={selectedLunarMission}
                date={sceneDate}
                onSelectLunarMission={mission => {
                  searchFlight.current?.abort();
                  setSelectedLunarMission(mission);
                }}
              />
            ) : stage === "shuttle" ? (
              <ShuttleMissions heading={heading} onBack={() => {
                setBodyMission(null);
                changeStage("earth");
              }} />
            ) : stage === "earth" ? (
              <>
                <h1 ref={heading} tabIndex={-1}>
                  Missions
                </h1>
                <details className="mission-menu" open={smallBodyActive && smallBodyInfo?.kind !== "dwarf" ? true : undefined}>
                  <summary>Comets &amp; Asteroids</summary>
                  <div className="mission-toggles">
                    {([
                      ["belt", "Asteroid belt"],
                      ["trojans", "Jupiter Trojans"],
                      ["kuiper", "Kuiper belt"],
                      ["scattered", "Scattered disc"],
                      ["oort", "Oort cloud"],
                    ] as const).map(([group, label]) => (
                      <MissionToggle key={group} pressed={showBelt[group]} disabled={!viewAvailable} color={beltColors[group]}
                        onToggle={() => setShowBelt(shown => ({ ...shown, [group]: !shown[group] }))}>{label}</MissionToggle>
                    ))}
                  </div>
                  {[
                    { title: "Spacecraft missions", items: smallBodyMissions.filter(item => !item.object) },
                    { title: "Famous comets and asteroids", items: smallBodyMissions.filter(item => item.object && item.kind !== "dwarf") },
                  ].map(group => (
                    <Fragment key={group.title}>
                      <p className="eyebrow">{group.title}</p>
                      {group.items.map(item => (
                        <button key={item.id} type="button" className="mission" style={{ color: item.color }} onClick={() => {
                          missionSignal("parker");
                          openSmallBody(item.id);
                        }}>
                          <span className="mission-dot" aria-hidden="true" />
                          <span><strong>{item.name}</strong><small>{item.tagline} · {item.years}</small></span>
                        </button>
                      ))}
                    </Fragment>
                  ))}
                </details>
                <details ref={constellationMenu} className="mission-menu" open={selectedConstellation ? true : undefined}>
                  <summary>Constellations</summary>
                  <div className="mission-toggles">
                    <MissionToggle pressed={showConstellations} disabled={!viewAvailable}
                      onToggle={() => setShowConstellations(shown => !shown)}>Constellations</MissionToggle>
                  </div>
                  <div className="visit-picker">
                    <label htmlFor="constellation-select">Constellation</label>
                    <div className="constellation-picker">
                      <select id="constellation-select" value={constellationSelection}
                        onChange={event => setConstellationSelection(event.currentTarget.value)}>
                        <option value="" disabled>Choose a constellation</option>
                        {constellations.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                      <ConstellationSearch onSelect={setConstellationSelection} />
                    </div>
                    {constellationPointing && <p>Right ascension {constellationPointing.ra} · Declination {constellationPointing.dec} · J2000</p>}
                    <button type="button" className="quiet" disabled={!constellationChoice || !viewAvailable}
                      onClick={() => { if (constellationChoice) viewConstellation(constellationChoice); }}>
                      View constellation
                    </button>
                    {constellationChoice && (
                      <>
                        <ConstellationArtwork constellation={constellationChoice} />
                        <section aria-label="Constellation origin">
                          <strong>Origin</strong>
                          <p>{constellationOrigins[constellationChoice.id]}</p>
                          <p><a href={constellationOriginsSource}>History · Princeton University Press</a>{" · "}
                            <a href={constellationNamesSource}>Constellation names · IAU</a></p>
                        </section>
                        <section aria-label="Connected stars">
                          <strong>Connected stars</strong>
                          <ul className="constellation-stars">
                            {constellationChoice.stars.map(name => <li key={name}>{name}</li>)}
                          </ul>
                        </section>
                      </>
                    )}
                    <p>Constellations are patterns on the sky. Look around and zoom from the constellation’s reference direction.</p>
                    <p><a href={constellationSource}>Line figures, coordinates, and star names · d3-celestial</a>{" · "}
                      <a href={import.meta.env.BASE_URL + "constellations/LICENSE.txt"}>BSD 3-Clause license</a></p>
                  </div>
                </details>
                <details className="mission-menu" open={smallBodyActive && smallBodyInfo?.kind === "dwarf" ? true : undefined}>
                  <summary>Dwarf planets</summary>
                  <div className="mission-toggles">
                    <MissionToggle pressed={showDwarfOrbits} disabled={!viewAvailable}
                      onToggle={() => setShowDwarfOrbits(shown => !shown)}>Dwarf planet orbits</MissionToggle>
                  </div>
                  {smallBodyMissions.filter(item => item.kind === "dwarf").map(item => (
                    <div key={item.id} className="mission-planet">
                      <button
                        type="button"
                        className="mission"
                        style={{ color: item.color }}
                        onClick={() => {
                          missionSignal("parker");
                          openSmallBody(item.id);
                        }}
                      >
                        <span className="mission-dot" aria-hidden="true" />
                        <span>
                          <strong>{item.name}</strong>
                          <small>{item.tagline}</small>
                        </span>
                      </button>
                      {item.targets.some(target => target.kind === "moon") && (
                        <details className="mission-planet-moons" open={smallBodyActive && smallBodyId === item.id && smallBodyFocusTarget?.kind === "moon" ? true : undefined}>
                          <summary>Moons</summary>
                          {item.targets.filter(target => target.kind === "moon").map(moon => (
                            <button
                              key={moon.key}
                              type="button"
                              className="mission"
                              style={{ color: item.color }}
                              onClick={() => {
                                missionSignal("parker");
                                selectSmallBody(item.id, "target", null, moon.key, true);
                              }}
                            >
                              <span className="mission-dot" aria-hidden="true" />
                              <span>
                                <strong>{moon.name}</strong>
                                <small>Moon of {item.name}</small>
                              </span>
                            </button>
                          ))}
                        </details>
                      )}
                    </div>
                  ))}
                </details>
                <details ref={exoplanetMenu} className="mission-menu" open={selectedExoplanet ? true : undefined}
                  onToggle={event => setExoplanetMenuOpen(event.currentTarget.open)}>
                  <summary>Exoplanets</summary>
                  <div className="mission-toggles">
                    <MissionToggle pressed={showExoplanets} disabled={!viewAvailable}
                      onToggle={() => setShowExoplanets(shown => !shown)}>Exoplanets</MissionToggle>
                    {exoplanetGroupIds.map(group => (
                      <MissionToggle key={group} pressed={showExoplanets && shownExoplanetGroups.includes(group)} disabled={!viewAvailable}
                        color={exoplanetGroups[group].color} onToggle={() => toggleExoplanetGroup(group)}>{exoplanetGroups[group].label}</MissionToggle>
                    ))}
                  </div>
                  <div className="visit-picker">
                    <label htmlFor="exoplanet-select">Exoplanet system</label>
                    <div className="constellation-picker">
                      <select id="exoplanet-select" value={exoplanetChoice?.id ?? ""}
                        onChange={event => {
                          const id = event.currentTarget.value;
                          setExoplanetChoice(exoplanetSystems.find(system => system.id === id) ?? null);
                        }}>
                        <option value="" disabled>Choose a system</option>
                        {exoplanetChoice && !exoplanetChoice.name && <option value={exoplanetChoice.id}>{exoplanetChoice.id}</option>}
                        {featuredExoplanets.map(system => <option key={system.id} value={system.id}>{exoplanetName(system)}</option>)}
                      </select>
                      <ExoplanetSearch systems={exoplanetSystems} onSelect={setExoplanetChoice} />
                    </div>
                    <button type="button" className="quiet" disabled={!exoplanetChoice || !viewAvailable}
                      onClick={() => { if (exoplanetChoice) viewExoplanet(exoplanetChoice); }}>
                      View on the sky
                    </button>
                    {exoplanetChoice && <ExoplanetDetails system={exoplanetChoice} onReplay={startReplay} />}
                    <p>Each marker is a star with confirmed planets. Rings mark featured systems. Use search to find any confirmed system.</p>
                    <ExoplanetCredit />
                  </div>
                </details>
                <details ref={surfaceMenu} className="mission-menu" open={surfaceChoice ? true : undefined}
                  onToggle={event => setSurfaceMenuOpen(event.currentTarget.open)}>
                  <summary>Planetary atlas</summary>
                  <div className="mission-toggles">
                    <MissionToggle pressed={showSurfaceLabels} disabled={!viewAvailable}
                      onToggle={() => setShowSurfaceLabels(shown => !shown)}>Surface labels</MissionToggle>
                  </div>
                  <SurfaceAtlasPanel catalog={surfaces} choice={surfaceChoice} viewed={surfaceBody} viewAvailable={viewAvailable}
                    onChoose={viewSurface} onView={feature => { viewSurface(feature); setMissionsOpen(false); viewport.current?.focus({ preventScroll: true }); }}
                    onScale={replayMode ? undefined : measureSurface} />
                </details>
                <details className="mission-menu">
                  <summary>Planets &amp; Pluto</summary>
                  <div className="mission-toggles">
                    <MissionToggle pressed={showPlanetOrbits} disabled={!viewAvailable}
                      onToggle={() => setShowPlanetOrbits(shown => !shown)}>Planet orbits</MissionToggle>
                  </div>
                  {planetOrder.map((body) => {
                    const moons = moonsForPlanet(body);
                    return (
                      <div key={body} className="mission-planet">
                        <button
                          type="button"
                          className="mission"
                          style={{
                            color:
                              body === "earth"
                                ? sceneColors.earth
                                : planets[body].color,
                          }}
                          onClick={() => selectMission(body)}
                        >
                          <span className="mission-dot" aria-hidden="true" />
                          <span>
                            <strong>{bodyName(body)}</strong>
                            {body === "pluto" && <small>Dwarf planet</small>}
                          </span>
                        </button>
                        {moons.length > 0 && (
                          <details className="mission-planet-moons">
                            <summary>Moons</summary>
                            {moons.map(({ body: moon, color }) => (
                              <button
                                key={moon}
                                type="button"
                                className="mission"
                                style={{ color }}
                                onClick={() => selectMission(moon)}
                              >
                                <span className="mission-dot" aria-hidden="true" />
                                <span>
                                  <strong>{bodyName(moon)}</strong>
                                  <small>{moonMissionLabel(moon)}</small>
                                </span>
                              </button>
                            ))}
                          </details>
                        )}
                      </div>
                    );
                  })}
                </details>
                <details ref={skyEventMenu} className="mission-menu" open={skyEventChoice ? true : undefined}
                  onToggle={event => setSkyEventMenuOpen(event.currentTarget.open)}>
                  <summary>Sky events</summary>
                  <div className="mission-toggles">
                    <MissionToggle pressed={showSkyEvents} disabled={!viewAvailable}
                      onToggle={() => setShowSkyEvents(shown => !shown)}>Sky event markers</MissionToggle>
                  </div>
                  <div className="mission-toggles" role="group" aria-label="Sky event types">
                    {skyEventGroupIds.map(group => (
                      <MissionToggle key={group} pressed={shownSkyEventGroups.includes(group)} disabled={false}
                        color={skyEventGroups[group].color} onToggle={() => toggleSkyEventGroup(group)}>{skyEventGroups[group].label}</MissionToggle>
                    ))}
                  </div>
                  <SkyEventsPanel events={skyEvents} groups={shownSkyEventGroups} choice={skyEventChoice}
                    viewAvailable={viewAvailable} onChoose={setSkyEventChoice} onView={viewSkyEvent} />
                </details>
                <details className="mission-menu">
                  <summary>Spacecraft</summary>
                  <div className="mission-toggles">
                    <MissionToggle pressed={showIssOrbit} disabled={!viewAvailable} color={sceneColors.iss}
                      onToggle={() => setShowIssOrbit(shown => !shown)}>ISS orbit</MissionToggle>
                    <MissionToggle pressed={showRoadsterOrbit} disabled={!viewAvailable} color={roadsterColor}
                      onToggle={() => setShowRoadsterOrbit(shown => !shown)}>Roadster orbit</MissionToggle>
                  </div>
                  <button type="button" className="mission" style={{ color: shuttleColor }} onClick={() => {
                    missionSignal("shuttle");
                    selectShuttle();
                  }}>
                    <span className="mission-dot" aria-hidden="true" />
                    <span><strong>Space Shuttle</strong><small>Fleet and launch archive</small></span>
                  </button>
                  <button type="button" className="mission" style={{ color: sceneColors.iss }} onClick={() => selectTelescopeFromMissions("iss")}>
                    <span className="mission-dot" aria-hidden="true" />
                    <span><strong>{telescopes.iss.name}</strong><small>{telescopes.iss.fullName}</small></span>
                  </button>
                  {voyagerIds.map(id => (
                    <button key={id} type="button" className="mission" style={{ color: voyagerCraft[id].color }} onClick={() => {
                      missionSignal(id);
                      selectVoyager(id);
                    }}>
                      <span className="mission-dot" aria-hidden="true" />
                      <span><strong>{voyagerCraft[id].name}</strong><small>Interstellar probe</small></span>
                    </button>
                  ))}
                  {solarProbeIds.map(id => (
                    <button key={id} type="button" className="mission" style={{ color: solarProbeCraft[id].color }} onClick={() => {
                      missionSignal(id);
                      selectSolarProbe(id);
                    }}>
                      <span className="mission-dot" aria-hidden="true" />
                      <span><strong>{solarProbeCraft[id].name}</strong><small>{id === "parker" ? "Solar probe" : "Solar observatory"}</small></span>
                    </button>
                  ))}
                  {jupiterCruiseIds.map(id => (
                    <button key={id} type="button" className="mission" style={{ color: jupiterCruiseCraft[id].color }} onClick={() => {
                      selectJupiterCruise(id);
                    }}>
                      <span className="mission-dot" aria-hidden="true" />
                      <span><strong>{jupiterCruiseCraft[id].name}</strong><small>Jupiter cruise</small><CruiseStatus id={id} epoch={sceneDate.getTime()} variant="list" /></span>
                    </button>
                  ))}
                  <button type="button" className="mission" style={{ color: roadsterColor }} onClick={() => {
                    missionSignal("roadster");
                    selectRoadster();
                  }}>
                    <span className="mission-dot" aria-hidden="true" />
                    <span><strong>{roadsterName}</strong><small>Starman / Falcon Heavy</small></span>
                  </button>
                </details>
                <details className="mission-menu">
                  <summary>Spacecraft by destination</summary>
                  {destinationGroups.map(group => (
                    <details key={group.id} className="destination-group">
                      <summary>{group.title}</summary>
                      {destinationEntriesFor(group.id).map(entry => (
                        <button key={entry.key} type="button" className="mission" style={{ color: entry.color }} onClick={() => selectDestination(entry)}>
                          <span className="mission-dot" aria-hidden="true" />
                          <span>
                            <strong>{entry.name}</strong>
                            <small>{entry.subtitle}</small>
                            {entry.target.type === "jupiter-cruise" && <CruiseStatus id={entry.target.id} epoch={sceneDate.getTime()} variant="list" />}
                          </span>
                        </button>
                      ))}
                    </details>
                  ))}
                </details>
                <details className="mission-menu">
                  <summary>Sun &amp; Moons</summary>
                  {sunMoonViews.map(({ body, color }) => (
                    <button
                      key={body}
                      type="button"
                      className="mission"
                      style={{ color }}
                      onClick={() => selectMission(body)}
                    >
                      <span className="mission-dot" aria-hidden="true" />
                      <span>
                        <strong>{bodyName(body)}</strong>
                        <small>{moonMissionLabel(body)}</small>
                      </span>
                    </button>
                  ))}
                </details>
                <details className="mission-menu">
                  <summary>Telescopes</summary>
                  <div className="mission-toggles">
                    <MissionToggle pressed={showTelescopeOrbits} disabled={!viewAvailable}
                      onToggle={() => setShowTelescopeOrbits(shown => !shown)}>Telescope orbits</MissionToggle>
                  </div>
                  {telescopeIds.filter(id => id !== "iss").map(id => (
                    <button key={id} className="mission" style={{ color: sceneColors[id] }} onClick={() => selectTelescopeFromMissions(id)}>
                      <span className="mission-dot" aria-hidden="true" />
                      <span><strong>{telescopes[id].name}</strong><small>{telescopes[id].fullName}</small></span>
                    </button>
                  ))}
                </details>
              </>
            ) : stage === "telescope" ? (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => changeStage("earth")}>
                    ← Missions
                  </button>
                </DrawerBack>
                <h1
                  ref={heading}
                  tabIndex={-1}
                  style={{ color: sceneColors[selectedTelescope] }}
                >
                  {featuredTelescope.name}
                </h1>
                <p className="muted">
                  {featuredPosition
                    ? formatDistance(featuredPosition) +
                      " from Earth’s center · predicted"
                    : stationGallery && !issOrbit
                      ? issOrbitFailed ? "ISS orbit data unavailable." : "Loading ISS orbit data..."
                      : "Current position outside the published sample window."}
                  <br />
                  {featuredCoverage && <small>{stationGallery ? "NASA/JSC" : "JPL"} trajectory samples &middot; {featuredCoverage}</small>}
                </p>
                <div className="telescope-mission-actions">
                  <button
                    className="quiet"
                    disabled={!viewAvailable || !featuredPosition}
                    onClick={() => choosePreset(`inspect-${selectedTelescope}`, true)}
                  >
                    {stationGallery ? "Inspect ISS" : "Inspect telescope"}
                  </button>
                  <button type="button" className="quiet" aria-pressed={activeModelGuide === selectedTelescope}
                    disabled={!viewAvailable || !featuredPosition} onClick={() => toggleModelGuide(selectedTelescope)}>
                    Explore model parts
                  </button>
                  {stationGallery && !coarsePointer && (
                    <button type="button" className={"quiet" + (detailedIss ? "" : " model-detail-upgrade")}
                      disabled={!viewAvailable || !featuredPosition}
                      onClick={() => {
                        setDetailedIss(value => !value);
                        choosePreset("inspect-iss", true, activeModelGuide === "iss" ? (detailedIss ? "preview" : "full") : undefined);
                      }}>
                      {detailedIss ? "Use lightweight ISS model" : "Load detailed ISS model"}
                    </button>
                  )}
                  {(selectedTelescope === "webb" || selectedTelescope === "roman" || selectedTelescope === "euclid") && (
                    <button
                      type="button"
                      className="quiet l2-region-toggle"
                      aria-pressed={l2RegionActive}
                      disabled={!viewAvailable}
                      onClick={() => {
                        setShowL2Region((visible) => {
                          const next = !visible;
                          if (next) setShowTelescopeOrbits(true);
                          return next;
                        });
                      }}
                    >
                      {l2RegionActive ? "Hide Sun–Earth L2" : "Show Sun–Earth L2"}
                    </button>
                  )}
                </div>
                {stationGallery && coarsePointer && (
                  <p className="muted">This device uses a lightweight 3D model of the ISS. For the most detailed view, open SkyFrame on a desktop.</p>
                )}
                <small className="model-credit">
                  <a href={featuredTelescope.modelSource}>
                    {telescopeModelCredits[selectedTelescope] ?? "3D model / NASA"}
                  </a>
                </small>
                {!stationGallery && (
                  <nav className="telescope-switcher telescope-mission-switcher" aria-label="Switch telescope mission">
                    {telescopeOptions.map(id => (
                      <button key={id} type="button" className="quiet" aria-pressed={id === selectedTelescope}
                        style={{ color: sceneColors[id] }}
                        onClick={() => selectTelescopeFromMissions(id)}>{telescopes[id].name}</button>
                    ))}
                  </nav>
                )}
                <MissionMedia key={selectedTelescope + "-audio"} clips={telescopePhotos.flatMap(item => imageClips(item.name) ?? [])
                  .filter((clip, index, clips) => clips.findIndex(item => item.src === clip.src) === index)}
                  label="Observation sonifications" />
                {hasTelescopeGallery(selectedTelescope) && <TelescopeGalleryFacts telescope={selectedTelescope} />}
                {selectedTelescope === "webb" && <p className="muted">The path shows Webb's predicted positions relative to Earth over the cached trajectory window.</p>}
                {selectedTelescope === "spitzer" && <p className="muted">The path shows Spitzer's positions relative to Earth over the cached trajectory window.</p>}
                {selectedTelescope === "gaia" && <p className="muted">The path shows Gaia's positions relative to Earth over the cached trajectory window. Science observations ended in January 2025, and Gaia left the Sun–Earth L2 region in March 2025.</p>}
                {selectedTelescope === "kepler" && <p className="muted">The path shows Kepler's positions relative to Earth over the cached trajectory window. Kepler was retired in 2018 and still orbits the Sun.</p>}
                {l2RegionActive && (
                  <p className="muted">
                    The gold dashed axis tracks the live Sun–Earth line. Rings mark the shared L2 halo band (~1.15–1.75 million km from Earth) used by Webb, Roman, and Euclid.
                  </p>
                )}
                {(selectedTelescope === "roman" || selectedTelescope === "hubble" || selectedTelescope === "webb") && <TelescopeFlightHistory key={selectedTelescope} telescope={selectedTelescope} />}
                {selectedTelescope === "kepler" && <KeplerDiscoveries viewAvailable={viewAvailable} onView={viewExoplanet} onReplay={startReplay} />}
                <p className="muted">{stationGallery ? "Astronaut photographs" : "Selected observations"}</p>
                {selectedTelescope === "roman" && <BetaCarinaeMovie />}
                <div className="featured-list">
                  {stationGallery && issPhotos.slice(0, telescopePhotoLimit).map(photo => (
                    <button key={photo.file} className="featured" onClick={() => startEarthPhoto(photo)}>
                      <img src={import.meta.env.BASE_URL + photo.thumb} alt="" loading="lazy" />
                      <span><strong>{photo.title}</strong><small>{photo.date.slice(0, 10)} UTC</small></span>
                    </button>
                  ))}
                  {!stationGallery && telescopePhotos.slice(0, telescopePhotoLimit).map((item) => (
                    <button
                      key={item.id}
                      className="featured"
                      onClick={() => startReplay(item)}
                    >
                      <img src={item.thumb ?? item.image} alt="" loading="lazy" />
                      <span>
                        <strong>{item.name}</strong>
                        {item.telescope !== "roman" && item.reference && (
                          <small>{item.instrument} · {formatVisit(item.reference)}</small>
                        )}
                        <small>{isSkyOnlyReplay(item) ? "Sky-only replay →" : "Replay observation →"}</small>
                      </span>
                    </button>
                  ))}
                </div>
                {releasePhotos.length > 0 && <>
                  <p className="muted">Release images</p>
                  <div className="featured-list">
                    {releasePhotos.slice(0, telescopePhotoLimit).map(photo => (
                      <button key={photo.id} type="button" className="featured" aria-haspopup="dialog"
                        onClick={() => setTelescopeImage(photo)}>
                        <img src={photo.thumb} alt="" loading="lazy" />
                        <span><strong>{photo.title}</strong><small>{photo.band}</small></span>
                      </button>
                    ))}
                  </div>
                </>}
                <GalleryMore remaining={hiddenPhotoCount}
                  onMore={count => setTelescopePhotoLimits(limits => ({
                    ...limits, [selectedTelescope]: limits[selectedTelescope] + count,
                  }))}
                  onAll={() => setTelescopePhotoLimits(limits => ({
                    ...limits,
                    [selectedTelescope]: stationGallery
                      ? issPhotos.length
                      : Math.max(telescopePhotos.length, releasePhotos.length),
                  }))} />
                {stationGallery && <>
                  <p className="muted">Crew and station photos</p>
                  <div className="featured-list">
                    {issCrewPhotos.slice(0, issCrewLimit).map(photo => (
                      <button key={photo.id} type="button" className="featured" aria-haspopup="dialog"
                        onClick={() => setIssCrewPhoto(photo)}>
                        <img src={import.meta.env.BASE_URL + photo.thumb} alt="" loading="lazy" />
                        <span><strong>{photo.title}</strong><small>{photo.date}</small></span>
                      </button>
                    ))}
                  </div>
                  <GalleryMore remaining={issCrewPhotos.length - issCrewLimit}
                    onMore={count => setIssCrewLimit(limit => limit + count)}
                    onAll={() => setIssCrewLimit(issCrewPhotos.length)} />
                </>}
              </>
            ) : (
              <>
                <DrawerBack>
                  <button className="quiet" onClick={() => selectTelescopeMission(observation.telescope)}>
                    Back to {observationTelescope.name} gallery
                  </button>
                </DrawerBack>
                <p className="eyebrow">{skyOnly ? "Sky-only replay" : "Observation replay"}</p>
                <h1 ref={heading} tabIndex={-1}>
                  {observation.name}
                </h1>
                {(observation.distanceLy || observation.variedDistance) && (
                  <p className="target-distance">
                    {observation.distanceLy
                      ? formatTargetDistance(observation.distanceLy) + " from Earth"
                      : "Objects in this field are at many distances from Earth."}
                  </p>
                )}
                <p>{observation.description}</p>
                {skyOnly && (
                  <p className="muted">This sky-only replay places the image on the sky from the verified pointing. The historical spacecraft position is unavailable.</p>
                )}
                <label className="overlay-opacity" htmlFor="overlay-opacity">
                  Overlay opacity
                  <input id="overlay-opacity" type="range" min="0.15" max="1" step="0.05" value={overlayOpacity}
                    aria-valuetext={Math.round(overlayOpacity * 100) + "%"}
                    onChange={event => setOverlayOpacity(Number(event.currentTarget.value))} />
                </label>
                <figure>
                  <MissionImage src={observation.image} title={observation.name}
                    alt={observationTelescope.name + " release image of " + observation.name}
                    caption={observation.credit} />
                  <figcaption>{observation.credit}</figcaption>
                </figure>
                <MissionMedia key={observation.id} clips={imageClips(observation.name)} label="Image sonification" />
                {observation.id === "roman-beta-carinae" && <BetaCarinaeMovie />}
                {comparisonImages.length > 1 && (
                  <button type="button" className="quiet" aria-haspopup="dialog"
                    onClick={() => setTelescopeImage(comparisonImages.find(photo => photo.id === observation.id) ?? comparisonImages[0])}>
                    Compare telescope views
                  </button>
                )}
                {observation.visits.length > 1 && (
                  <fieldset
                    className="visit-picker"
                    disabled={stage === "slew"}
                  >
                    <legend>
                      {observation.id === "carina"
                        ? "Explore archive visits"
                        : "Archive visits"}
                    </legend>
                    <div className="visit-actions" role="group" aria-label="Visit playback">
                      <button type="button" className="quiet playback-square" onClick={toggleVisitPlayback}
                        aria-label={visitsPlaying ? "Pause visits" : "Play visits"} title={visitsPlaying ? "Pause visits" : "Play visits"}>
                        <PlaybackIcon kind={visitsPlaying ? "pause" : "play"} />
                      </button>
                      <button type="button" className="quiet" disabled={visitIndex === null || visitIndex === 0}
                        onClick={() => updateVisit((visitIndex ?? 0) - 1)}>
                        Previous
                      </button>
                      <button type="button" className="quiet" disabled={visitIndex === lastVisitIndex}
                        onClick={() => updateVisit((visitIndex ?? -1) + 1)}>
                        Next
                      </button>
                      <button type="button" className="quiet" onClick={() => updateVisit(null)} disabled={visitIndex === null}>
                        Full mosaic
                      </button>
                    </div>
                    <label htmlFor="visit-slider">
                      Visit{" "}
                      {visitIndex === null
                        ? "overview (full mosaic)"
                        : visitIndex + 1 + " of " + observation.visits.length}
                    </label>
                    <input
                      id="visit-slider"
                      type="range"
                      min="-1"
                      max={observation.visits.length - 1}
                      value={visitIndex ?? -1}
                      aria-valuetext={
                        activeVisit ? formatVisit(activeVisit) : "Full mosaic"
                      }
                      onChange={(event) =>
                        updateVisit(
                          event.currentTarget.value === "-1"
                            ? null
                            : Number(event.currentTarget.value),
                        )
                      }
                    />
                    <label htmlFor="visit-list">Jump to a visit</label>
                    <select
                      id="visit-list"
                      value={visitIndex ?? ""}
                      onChange={(event) =>
                        updateVisit(
                          event.currentTarget.value === ""
                            ? null
                            : Number(event.currentTarget.value),
                        )
                      }
                    >
                      <option value="">Full mosaic</option>
                      {observation.visits.map((visit, index) => (
                        <option key={visit.id} value={index}>
                          {`${index + 1}. ${formatVisit(visit)} · ${visit.filters}`}
                        </option>
                      ))}
                    </select>
                    {activeVisit && (
                      <div className="visit-detail" aria-live={visitsPlaying ? "off" : "polite"}>
                        <p>{formatVisitSpan(activeVisit)}</p>
                        <p>{visitSummary(activeVisit)}</p>
                        <p className="muted">
                          Partial coverage: this visit is one filter's share of the program, and the published mosaic
                          combines all {observation.visits.length} visits.
                          {activeParts
                            ? " The bright outline is the first exposure's 18 detectors" + (activeParts.e.length > 1 ? "; faint outlines are the later dithered exposures." : ".")
                            : ""}
                        </p>
                        {activeParts?.release === false && (
                          <p className="muted">This filter is not among those listed for the release's color image.</p>
                        )}
                        {activeParts && (
                          <p className="muted">
                            {activeParts.preview
                              ? "Preview: detector " + activeParts.preview.detector + ", one of 18, from exposure " + activeParts.preview.exposure + ". Its orientation matched the published mosaic (correlation " + activeParts.preview.score.toFixed(2) + ")."
                              : "No detector preview is included for this visit, only the archive footprints."}
                          </p>
                        )}
                      </div>
                    )}
                    <small>
                      Select a visit to see its archive footprints against the full mosaic. Full mosaic returns to the published image.
                    </small>
                  </fieldset>
                )}
                <details ref={technical}>
                  <summary>Technical details</summary>
                  {observation.reference && <p className="muted">{skyOnly
                    ? "This sky-only replay uses the verified pointing and the recorded capture time. The historical spacecraft position is unavailable."
                    : observation.detectorPreview
                    ? "This is a single-detector archive preview. The camera starts at the spacecraft position for that exposure."
                    : observation.approximateFrame
                      ? "This still has no calibrated footprint. The frame uses the published star position and the coronagraph's narrow field stop. The camera uses a JPL position during the published observing window."
                      : "The replay uses a matching archive observation and the JPL spacecraft position at that time. A composite can combine data collected at several times."}</p>}
                  {observation.linearizedFrame && <p className="muted">The sky frame uses the calibrated pointing and linear pixel scale. The footprint is approximate near the edges where optical distortion is strongest.</p>}
                  <dl>
                    {(observation.distanceLy || observation.variedDistance) && (
                      <div>
                        <dt>Distance from Earth</dt>
                        <dd>
                          {observation.distanceLy
                            ? formatTargetDistance(observation.distanceLy)
                            : "Many distances"}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt>Capture interval</dt>
                      <dd>{formatCaptureInterval(observation, activeVisit)}</dd>
                    </div>
                    <div>
                      <dt>Observing window</dt>
                      <dd>{observation.window}</dd>
                    </div>
                    {observation.published && (
                      <div>
                        <dt>Published</dt>
                        <dd>{observation.published}</dd>
                      </div>
                    )}
                    <div>
                      <dt>Camera reference</dt>
                      <dd>
                        {activeVisit
                          ? (activeVisit.end ? "Selected visit midpoint" : "Selected visit start")
                          : observation.approximateFrame ? "Sampled during the published window"
                          : replayTimestamp(observation, activeVisit) !== (observation.reference?.start ?? originVisit.start)
                            ? "Exposure midpoint"
                          : observation.reference ? "Reference exposure start" : "First listed visit start"}
                        <br />
                        {formatStamp(replayTimestamp(observation, activeVisit) || originVisit.start)}
                      </dd>
                    </div>
                    {observation.reference && (
                      <div>
                        <dt>Reference timestamp</dt>
                        <dd>{formatVisit(observation.reference)}</dd>
                      </div>
                    )}
                    {replayPosition ? (
                    <div>
                      <dt>{observationTelescope.name} range from Earth</dt>
                      <dd>{formatDistance(replayPosition)}</dd>
                    </div>
                    ) : (
                    <div>
                      <dt>{observationTelescope.name} position</dt>
                      <dd>Historical spacecraft position unavailable</dd>
                    </div>
                    )}
                    <div>
                      <dt>
                        {activeVisit
                          ? "Visit pointing (J2000)"
                          : "Image center (J2000)"}
                      </dt>
                      <dd>
                        RA {pointing.ra.toFixed(4)}&deg; &middot; Dec{" "}
                        {pointing.dec >= 0 ? "+" : ""}
                        {pointing.dec.toFixed(4)}&deg;
                      </dd>
                    </div>
                    <div>
                      <dt>Instrument</dt>
                      <dd>{observation.instrument}</dd>
                    </div>
                    {(observation.telescope === "webb" || observation.telescope === "hubble" || observation.telescope === "spitzer") && (
                      <div>
                        <dt>Image field of view</dt>
                        <dd>{imageFieldArcminutes(observation.wcs).map(value => value.toFixed(2)).join(" × ")} arcmin</dd>
                      </div>
                    )}
                    <div>
                      <dt>Program</dt>
                      <dd>{observation.program}</dd>
                    </div>
                    {(activeVisit || observation.reference) && (
                      <div>
                        <dt>{observation.approximateFrame ? "Release media ID" : "Archive ID"}</dt>
                        <dd>{activeVisit?.id ?? observation.reference?.id}</dd>
                      </div>
                    )}
                    {observation.productVersion && (
                      <div>
                        <dt>Product ID</dt>
                        <dd>{observation.productVersion}</dd>
                      </div>
                    )}
                    {integrationTime(observation, activeVisit) !== null && (
                      <div>
                        <dt>Integration time</dt>
                        <dd>{formatDuration(integrationTime(observation, activeVisit)!)}</dd>
                      </div>
                    )}
                    {observation.exposures && observation.exposures.length > 0 && (
                      <div>
                        <dt>Archive exposures</dt>
                        <dd>
                          {observation.exposures.length === 1
                            ? "1 matching exposure"
                            : observation.exposures.length + " matching exposures"}
                          <br />
                          {observation.exposures.slice(0, 8).map(exposure => exposure.id).join(", ")}
                          {observation.exposures.length > 8 ? ", …" : ""}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt>Filters</dt>
                      <dd>{observation.filters}</dd>
                    </div>
                    {observation.color && (
                      <div>
                        <dt>Release colors</dt>
                        <dd>{observation.color}</dd>
                      </div>
                    )}
                  </dl>
                </details>
                <div className="sources">
                  <a href={observation.source}>Official image release ↗</a>
                  <a href={
                    observation.telescope === "roman" ? archiveSource
                    : observation.telescope === "chandra" ? "https://cxc.harvard.edu/cda/"
                    : observation.telescope === "euclid" ? "https://irsa.ipac.caltech.edu/Missions/euclid.html"
                    : observation.telescope === "tess" ? "https://archive.stsci.edu/tess/"
                    : observation.telescope === "spitzer" ? "https://irsa.ipac.caltech.edu/Missions/spitzer.html"
                    : observation.telescope === "kepler" ? "https://archive.stsci.edu/missions-and-data/kepler"
                    : "https://archive.stsci.edu/"
                  }>{
                    observation.telescope === "chandra" ? "Chandra archive ↗"
                    : observation.telescope === "euclid" ? "IRSA Euclid archive ↗"
                    : observation.telescope === "spitzer" ? "IRSA Spitzer archive ↗"
                    : observation.telescope === "kepler" ? "MAST Kepler archive ↗"
                    : "STScI archive ↗"
                  }</a>
                  {!skyOnly && <a href={trajectorySource}>JPL Horizons ↗</a>}
                </div>
              </>
            )}
          </div>
        </aside>
        </DrawerBackSlot.Provider>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SiteAudioProvider><App /></SiteAudioProvider>
  </StrictMode>,
);
