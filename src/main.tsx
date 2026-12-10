import {
  Component,
  createRef,
  StrictMode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import SpaceView from "./SpaceView";
import type { CameraCommand, ViewAction } from "./SpaceView";
import {
  archiveSource,
  currentCoverage,
  currentRomanPosition,
  formatDistance,
  formatVisit,
  observations,
  trajectorySource,
} from "./observation";
import type { Observation } from "./observation";
import { sceneColors } from "./sceneColors";
import BodyMission, { bodyName, EpicPhoto, LunarPhoto } from "./BodyMission";
import type { BodyId, EarthPhoto, MoonPhoto } from "./BodyMission";
import { isPlanetId, planetIds, planetOrder, planets } from "./planets";
import type { PlanetId } from "./planets";
import type { PlanetMarkers } from "./PlanetBodies";
import ObjectPopover from "./ObjectPopover";
import { imageCenter, skyCoordinates } from "./skyGeometry";
import { solarSystemAt } from "./solarSystem";
import ViewReadout from "./ViewReadout";
import SceneClock from "./SceneClock";
import { historyEpoch, historyViewLabel } from "./LunarHistory";
import type { LunarHistory } from "./LunarHistory";
import "./style.css";

type Stage =
  | "earth"
  | "roman"
  | "slew"
  | "replay"
  | "epic-flight"
  | "epic"
  | "lunar-flight"
  | "lunar";
type CameraPreset =
  | "earth"
  | "moon"
  | "solar"
  | "wide"
  | "inspect-roman"
  | "inspect-moon"
  | "inspect-sun"
  | "system"
  | `planet-${PlanetId}`;

const nearBodyPresets = {
  earth: "earth",
  moon: "inspect-moon",
  sun: "inspect-sun",
} as const;
const bodyPreset = (body: BodyId): CameraPreset =>
  isPlanetId(body) ? `planet-${body}` : nearBodyPresets[body];

const cameraShortcuts = [
  { id: "earth", label: "Earth", color: sceneColors.earth },
  { id: "inspect-roman", label: "Roman", color: sceneColors.roman },
] as const;

const sunMoonViews = [
  { id: "inspect-sun", label: "Sun", color: sceneColors.sun },
  { id: "inspect-moon", label: "Moon", color: sceneColors.moon },
] as const;

const overviewViews = [
  { id: "system", label: "Solar system" },
  { id: "solar", label: "Earth & Sun" },
  { id: "moon", label: "Earth & Moon" },
  { id: "wide", label: "Roman orbit" },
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
        3D is unavailable. Roman observations are still available in the side
        panel.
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
  const [stage, setStage] = useState<Stage>("earth");
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [showViewHelp, setShowViewHelp] = useState(true);
  const [showViewLabel, setShowViewLabel] = useState(true);
  const [bodyMission, setBodyMission] = useState<BodyId | null>(null);
  const [earthPhoto, setEarthPhoto] = useState<EarthPhoto | null>(null);
  const [moonPhoto, setMoonPhoto] = useState<MoonPhoto | null>(null);
  const [lunarHistory, setLunarHistory] = useState<LunarHistory | null>(null);
  const [time, setTime] = useState(() => new Date());
  const [preset, setPreset] = useState<CameraPreset>("earth");
  const [command, setCommand] = useState<CameraCommand | null>(null);
  const [inspected, setInspected] = useState<CameraPreset | null>(null);
  const [viewAvailable, setViewAvailable] = useState(true);
  const [observation, setObservation] = useState<Observation>(observations[0]);
  const [showRomanPath, setShowRomanPath] = useState(true);
  const [showNaturalPaths, setShowNaturalPaths] = useState(false);
  const romanMarker = useRef<HTMLDivElement>(null);
  const earthMarker = useRef<HTMLDivElement>(null);
  const moonMarker = useRef<HTMLDivElement>(null);
  const sunMarker = useRef<HTMLDivElement>(null);
  const planetMarkers = useMemo(
    () =>
      Object.fromEntries(
        planetIds.map((id) => [id, createRef<HTMLDivElement>()]),
      ) as PlanetMarkers,
    [],
  );
  const [visitIndex, setVisitIndex] = useState<number | null>(null);
  const viewport = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const missionsToggle = useRef<HTMLButtonElement>(null);
  const technical = useRef<HTMLDetailsElement>(null);
  const focusNext = useRef(false);
  const earthReplay = stage === "epic-flight" || stage === "epic";
  const lunarReplay = stage === "lunar-flight" || stage === "lunar";
  const surfaceReplay = earthReplay || lunarReplay;
  const slewing =
    stage === "slew" || stage === "epic-flight" || stage === "lunar-flight";
  const replay = surfaceReplay || stage === "slew" || stage === "replay";
  const activeVisit =
    visitIndex === null ? null : observation.visits[visitIndex];
  const pointing = useMemo(
    () => activeVisit ?? skyCoordinates(imageCenter(observation.wcs)),
    [activeVisit, observation],
  );
  const originVisit = activeVisit ?? observation.visits[0];
  const replayStamp =
    earthReplay && earthPhoto
      ? earthPhoto.date
      : lunarReplay && moonPhoto
        ? moonPhoto.date
        : originVisit.start;
  const replayDate = useMemo(() => new Date(replayStamp), [replayStamp]);
  const missionEpoch = lunarHistory ? historyEpoch(lunarHistory) : null;
  const missionDate = useMemo(
    () => (missionEpoch === null ? null : new Date(missionEpoch)),
    [missionEpoch],
  );
  const sceneDate = replay ? replayDate : (missionDate ?? time);
  const bodies = useMemo(() => solarSystemAt(sceneDate), [sceneDate]);
  const currentPosition = useMemo(
    () => (replay ? null : currentRomanPosition(time.getTime())),
    [replay, time],
  );
  const viewedId = preset.startsWith("planet-") ? preset.slice(7) : "";
  const viewedPlanet = isPlanetId(viewedId) ? planets[viewedId] : null;
  const bodyView =
    viewedPlanet?.name ??
    (preset === "inspect-moon"
      ? "Moon"
      : preset === "inspect-sun"
        ? "Sun"
        : null);
  const trackRoman =
    !replay &&
    !lunarHistory &&
    (preset === "wide" || preset === "inspect-roman") &&
    currentPosition !== null;
  const viewFocus = (() => {
    if (lunarHistory)
      return { kind: "lunar-history", history: lunarHistory } as const;
    if (lunarReplay && moonPhoto)
      return { kind: "moon-photo", photo: moonPhoto } as const;
    if (earthReplay && earthPhoto)
      return { kind: "earth-photo", photo: earthPhoto } as const;
    if (replay)
      return {
        kind: "sky",
        label: observation.name,
        pointing,
        visit: activeVisit !== null,
        position: originVisit.position,
      } as const;
    if (preset === "system") return { kind: "system" } as const;
    if (preset === "wide" || preset === "inspect-roman") {
      return {
        kind: "roman",
        position: currentPosition,
        label: preset === "wide" ? "Roman orbit" : "Roman",
      } as const;
    }
    if (isPlanetId(viewedId)) return { kind: "body", id: viewedId } as const;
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
  const arrive = useCallback(() => {
    if (document.activeElement?.id === "skip") focusNext.current = true;
    setStage((current) =>
      current === "epic-flight" || current === "epic"
        ? "epic"
        : current === "lunar-flight" || current === "lunar"
          ? "lunar"
          : "replay",
    );
  }, []);

  const changeStage = (next: Stage) => {
    setLunarHistory(null);
    focusNext.current = true;
    if (next === "earth") setPreset("earth");
    setInspected(null);
    setCommand(next === "earth" ? { action: "reset" } : null);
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
      if (missionsOpen) heading.current?.focus();
      focusNext.current = false;
    }
  }, [stage, bodyMission, missionsOpen]);

  const startReplay = (item: Observation) => {
    setEarthPhoto(null);
    setObservation(item);
    setPreset("earth");
    setVisitIndex(null);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    changeStage(reduced || !viewAvailable ? "replay" : "slew");
  };

  useEffect(() => {
    if (!replay && !currentPosition && preset === "inspect-roman") {
      setPreset("earth");
      setCommand({ action: "reset" });
    }
  }, [currentPosition, preset, replay]);

  const choosePreset = (requested: CameraPreset, closest = false) => {
    if (replay) {
      if (requested === "earth") changeStage("earth");
      return;
    }
    setLunarHistory(null);
    const next =
      requested === "inspect-roman" && !currentPosition ? "wide" : requested;
    setPreset(next);
    setInspected(closest ? next : null);
    setCommand({ action: next === "earth" ? "reset" : next, closest });
  };

  const jumpToBody = (body: BodyId) => {
    choosePreset(bodyPreset(body), false);
    viewport.current?.focus();
  };

  const openBodyMission = (body: BodyId | null) => {
    if (lunarHistory && body !== "moon") {
      setLunarHistory(null);
      setPreset("earth");
      setCommand({ action: "reset" });
    }
    setMissionsOpen(true);
    focusNext.current = true;
    if (body === bodyMission && stage === "earth") heading.current?.focus();
    setBodyMission(body);
    if (replay) {
      changeStage("earth");
      if (body) {
        const next = bodyPreset(body);
        setPreset(next);
        setCommand({ action: next === "earth" ? "reset" : next });
      }
    } else setStage("earth");
  };

  const selectMission = (body: BodyId) => {
    openBodyMission(body);
    choosePreset(bodyPreset(body));
  };

  const selectRomanMission = () => {
    setMissionsOpen(true);
    changeStage("roman");
    choosePreset("inspect-roman");
  };

  const openCurrentViewMission = () => {
    if (viewFocus.kind === "lunar-history") {
      openBodyMission("moon");
      return;
    }
    if (viewFocus.kind === "body" || viewFocus.kind === "system") {
      openBodyMission(viewFocus.kind === "body" ? viewFocus.id : null);
      return;
    }
    if (missionsOpen && (replay || stage === "roman")) {
      heading.current?.focus();
      return;
    }
    focusNext.current = true;
    setMissionsOpen(true);
    if (viewFocus.kind === "roman") setStage("roman");
  };

  const showLunarHistory = (view: LunarHistory, refit = true) => {
    setLunarHistory(view);
    if (refit) setCommand({ action: "lunar-history" });
  };

  const startEarthPhoto = (photo: EarthPhoto) => {
    setEarthPhoto(photo);
    setPreset("earth");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    changeStage(reduced || !viewAvailable ? "epic" : "epic-flight");
  };

  const startMoonPhoto = (photo: MoonPhoto) => {
    setMoonPhoto(photo);
    setPreset("earth");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    changeStage(reduced || !viewAvailable ? "lunar" : "lunar-flight");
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
    setCommand(null);
    setVisitIndex(index);
  };

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">
          <span aria-hidden="true" className="brand-mark" />
          SkyFrame
        </span>
        <ViewReadout view={viewFocus} system={bodies} />
        <SceneClock
          date={sceneDate}
          replay={replay || lunarHistory !== null}
          reference={
            lunarHistory
              ? lunarHistory.kind !== "track"
              : replay && !surfaceReplay && !activeVisit
          }
        />
        {(replay || lunarHistory) && (
          <button
            className="quiet"
            onClick={() => {
              if (!lunarHistory) setBodyMission(null);
              changeStage("earth");
            }}
          >
            Return to Now
          </button>
        )}
      </header>
      <main
        className="workspace"
        onKeyDown={(event) => {
          if (
            event.key === "Escape" &&
            missionsOpen &&
            !event.defaultPrevented
          ) {
            event.preventDefault();
            setMissionsOpen(false);
            missionsToggle.current?.focus();
          }
        }}
      >
        <section
          ref={viewport}
          className="viewport"
          aria-label={
            lunarHistory
              ? lunarHistory.mission.name + " " + historyViewLabel(lunarHistory)
              : lunarReplay
                ? "Moon from LRO"
                : earthReplay
                  ? "Earth from DSCOVR"
                  : replay
                    ? observation.name + " sky view"
                    : trackRoman
                      ? "Roman spacecraft view"
                      : (preset === "system"
                          ? "Solar system"
                          : (bodyView ?? "Earth")) + " view"
          }
          aria-describedby="view-help"
          tabIndex={0}
          onKeyDown={onViewKey}
        >
          <ViewBoundary
            onUnavailable={() => {
              setViewAvailable(false);
              if (replay) arrive();
            }}
          >
            <SpaceView
              observation={replay && !surfaceReplay ? observation : null}
              originVisit={replay && !surfaceReplay ? originVisit : null}
              earthPhotoPosition={
                earthReplay ? (earthPhoto?.position ?? null) : null
              }
              lunarPhoto={lunarReplay ? moonPhoto : null}
              selectedVisit={replay && !surfaceReplay ? activeVisit : null}
              currentRoman={currentPosition}
              trackRoman={trackRoman}
              showRomanPath={showRomanPath}
              showNaturalPaths={showNaturalPaths}
              romanMarker={romanMarker}
              bodyMarkers={{
                earth: earthMarker,
                moon: moonMarker,
                sun: sunMarker,
              }}
              planetMarkers={planetMarkers}
              date={sceneDate}
              bodies={bodies}
              lunarHistory={lunarHistory}
              slewing={slewing}
              command={command}
              onArrive={arrive}
              onFrame={() => {
                if (technical.current) {
                  technical.current.open = true;
                  technical.current.querySelector("summary")?.focus();
                }
              }}
            />
          </ViewBoundary>
          {!replay && (
            <>
              {inspected !== "inspect-roman" && (
                <ObjectPopover
                  anchor={romanMarker}
                  name="Roman"
                  kind="Telescope"
                  color={sceneColors.roman}
                  locator
                  onView={selectRomanMission}
                  onMission={selectRomanMission}
                />
              )}
              {inspected !== "earth" && (
                <ObjectPopover
                  anchor={earthMarker}
                  name="Earth"
                  kind="Planet"
                  color={sceneColors.earth}
                  onView={() => jumpToBody("earth")}
                  onMission={() => selectMission("earth")}
                />
              )}
              {inspected !== "inspect-moon" && (
                <ObjectPopover
                  anchor={moonMarker}
                  name="Moon"
                  kind="Natural satellite"
                  color={sceneColors.moon}
                  onView={() => jumpToBody("moon")}
                  onMission={() => selectMission("moon")}
                />
              )}
              {inspected !== "inspect-sun" && (
                <ObjectPopover
                  anchor={sunMarker}
                  name="Sun"
                  kind="Our Star"
                  color={sceneColors.sun}
                  onView={() => jumpToBody("sun")}
                  onMission={() => selectMission("sun")}
                />
              )}
              {planetIds
                .filter((id) => inspected !== bodyPreset(id))
                .map((id) => (
                  <ObjectPopover
                    key={id}
                    anchor={planetMarkers[id]}
                    name={planets[id].name}
                    kind={planets[id].kind}
                    color={planets[id].color}
                    onView={() => jumpToBody(id)}
                    onMission={() => selectMission(id)}
                  />
                ))}
            </>
          )}
          <div className="view-label" data-collapsed={!showViewLabel}>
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
                {lunarHistory
                  ? lunarHistory.mission.name +
                    " · " +
                    historyViewLabel(lunarHistory)
                  : lunarReplay
                    ? slewing
                      ? "Flying to LRO"
                      : "Lunar Reconnaissance Orbiter viewpoint"
                    : earthReplay
                      ? slewing
                        ? "Flying to DSCOVR"
                        : "DSCOVR viewpoint"
                      : stage === "slew"
                        ? "Flying to Roman"
                        : replay
                          ? "Roman viewpoint · ICRS"
                          : trackRoman
                            ? "Roman telescope"
                            : viewedPlanet
                              ? viewedPlanet.name +
                                " (" +
                                viewedPlanet.kind.toLowerCase() +
                                ")"
                              : preset === "system"
                                ? "Solar system"
                                : bodyView === "Moon"
                                  ? "Moon (natural satellite)"
                                  : bodyView === "Sun"
                                    ? "Sun (our star)"
                                    : "Earth (planet)"}
              </button>
              {preset === "wide" && trackRoman && (
                <small>Scroll in to inspect the telescope</small>
              )}
              {trackRoman && (
                <small>
                  Predicted position · model orientation illustrative
                </small>
              )}
              <small>
                <a
                  className="sky-credit"
                  href="https://svs.gsfc.nasa.gov/4851/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Sky map: NASA Goddard SVS and ESA/Gaia/DPAC
                </a>
              </small>
              {!replay && (
                <small>
                  Earth: NASA Earth Observatory &middot; Moon: NASA/GSFC/LROC
                </small>
              )}
            </div>
          </div>
          {slewing && (
            <button id="skip" className="skip" onClick={arrive}>
              Skip camera move
            </button>
          )}
          {lunarHistory && (
            <p className="frame-note">{historyViewLabel(lunarHistory)}</p>
          )}
          {stage === "lunar" && (
            <p className="frame-note">LROC observation footprint</p>
          )}
          {stage === "epic" && (
            <p className="frame-note">
              3D view from the recorded spacecraft position
            </p>
          )}
          {stage === "replay" && (
            <p className="frame-note">
              {activeVisit
                ? "Marker shows the visit pointing center"
                : "Release image aligned from embedded sky coordinates"}
            </p>
          )}
          <div className="view-footer">
            <div className="view-navigation">
              <button
                type="button"
                className="view-help-toggle"
                aria-controls="view-help"
                aria-expanded={showViewHelp}
                aria-label={showViewHelp ? undefined : "Show navigation tip"}
                title={
                  showViewHelp ? "Hide navigation tip" : "Show navigation tip"
                }
                onClick={() => setShowViewHelp((visible) => !visible)}
              >
                <span id="view-help" hidden={!showViewHelp}>
                  Drag or use arrow keys &middot; Scroll or use + / &minus; to
                  zoom
                </span>
              </button>
              <div
                className="view-buttons"
                role="group"
                aria-label="Zoom controls"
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
              </div>
            </div>
            <div className="view-options">
              {!replay && (
                <details className="orbit-dropdown">
                  <summary className="quiet">Orbit paths</summary>
                  <div className="orbit-dropdown-panel">
                    <label style={{ color: sceneColors.roman }}>
                      <input
                        type="checkbox"
                        checked={showRomanPath}
                        disabled={!viewAvailable}
                        onChange={(event) =>
                          setShowRomanPath(event.currentTarget.checked)
                        }
                      />{" "}
                      Telescope paths
                    </label>
                    <label style={{ color: sceneColors.earth }}>
                      <input
                        type="checkbox"
                        checked={showNaturalPaths}
                        disabled={!viewAvailable}
                        onChange={(event) =>
                          setShowNaturalPaths(event.currentTarget.checked)
                        }
                      />{" "}
                      Planet &amp; Moon paths
                    </label>
                    {showNaturalPaths && (
                      <div
                        className="orbit-legend"
                        aria-label="Orbit path colors"
                      >
                        {planetOrder.map((id) => (
                          <span
                            key={id}
                            style={{
                              color:
                                id === "earth"
                                  ? sceneColors.earth
                                  : planets[id].color,
                            }}
                          >
                            {bodyName(id)}
                          </span>
                        ))}
                        <span style={{ color: sceneColors.moon }}>Moon</span>
                      </div>
                    )}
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
                        aria-pressed={active}
                        disabled={!viewAvailable && !replay}
                        style={{ color: view.color }}
                        onClick={() =>
                          choosePreset(
                            active && view.id !== "earth" ? "earth" : view.id,
                          )
                        }
                      >
                        {view.label}
                      </button>
                    );
                  })}
                {!replay && (
                  <>
                    <select
                      aria-label="Planets and Pluto"
                      className="camera-select quiet"
                      value={viewedPlanet ? viewedId : ""}
                      disabled={!viewAvailable}
                      style={{ color: viewedPlanet?.color }}
                      onChange={(event) => {
                        const body = event.currentTarget.value;
                        if (body === "earth" || isPlanetId(body))
                          choosePreset(bodyPreset(body));
                      }}
                    >
                      <option value="" disabled hidden>
                        Planets
                      </option>
                      {planetOrder.map((id) => (
                        <option
                          key={id}
                          value={id}
                          style={{
                            color:
                              id === "earth"
                                ? sceneColors.earth
                                : planets[id].color,
                          }}
                        >
                          {bodyName(id)}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Sun and Moon"
                      className="camera-select quiet"
                      value={
                        sunMoonViews.some((view) => view.id === preset)
                          ? preset
                          : ""
                      }
                      disabled={!viewAvailable}
                      style={{
                        color: sunMoonViews.find((view) => view.id === preset)
                          ?.color,
                      }}
                      onChange={(event) => {
                        const view = sunMoonViews.find(
                          (item) => item.id === event.currentTarget.value,
                        );
                        if (view) choosePreset(view.id);
                      }}
                    >
                      <option value="" disabled hidden>
                        Sun &amp; Moon
                      </option>
                      {sunMoonViews.map((view) => (
                        <option
                          key={view.id}
                          value={view.id}
                          style={{ color: view.color }}
                        >
                          {view.label}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Overview camera views"
                      className="camera-select quiet"
                      value={
                        overviewViews.some((view) => view.id === preset)
                          ? preset
                          : ""
                      }
                      disabled={!viewAvailable}
                      onChange={(event) => {
                        const view = overviewViews.find(
                          (item) => item.id === event.currentTarget.value,
                        );
                        if (view) choosePreset(view.id);
                      }}
                    >
                      <option value="" disabled hidden>
                        Overview
                      </option>
                      {overviewViews.map((view) => (
                        <option key={view.id} value={view.id}>
                          {view.label}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </div>
              {replay && (
                <button
                  className="quiet"
                  onClick={() => setCommand({ action: "reset" })}
                  disabled={!viewAvailable || slewing}
                >
                  Reset image view
                </button>
              )}
            </div>
          </div>
        </section>
        <button
          ref={missionsToggle}
          className="quiet missions-toggle"
          type="button"
          aria-controls="missions-drawer"
          aria-expanded={missionsOpen}
          onClick={() => setMissionsOpen((open) => !open)}
        >
          <span className="missions-icon" aria-hidden="true">
            <span />
          </span>
          Missions
        </button>
        <aside
          id="missions-drawer"
          className="panel"
          aria-label="Missions"
          hidden={!missionsOpen}
        >
          <div className="mission-content">
            {lunarReplay && moonPhoto ? (
              <>
                <button
                  className="quiet back"
                  onClick={() => openBodyMission("moon")}
                >
                  Back to Moon mission
                </button>
                <p className="eyebrow">Moon photo replay</p>
                <h1 ref={heading} tabIndex={-1}>
                  {moonPhoto.title}
                </h1>
                <LunarPhoto photo={moonPhoto} />
              </>
            ) : earthReplay && earthPhoto ? (
              <>
                <button
                  className="quiet back"
                  onClick={() => openBodyMission("earth")}
                >
                  Back to Earth mission
                </button>
                <p className="eyebrow">Earth photo replay</p>
                <h1 ref={heading} tabIndex={-1}>
                  {earthPhoto.title}
                </h1>
                <EpicPhoto photo={earthPhoto} />
              </>
            ) : stage === "earth" && bodyMission ? (
              <BodyMission
                key={bodyMission}
                body={bodyMission}
                heading={heading}
                onBack={() => openBodyMission(null)}
                onInspect={() => choosePreset(bodyPreset(bodyMission), true)}
                onEarthPhoto={startEarthPhoto}
                onMoonPhoto={startMoonPhoto}
                lunarHistory={lunarHistory}
                onLunarHistory={showLunarHistory}
              />
            ) : stage === "earth" ? (
              <>
                <h1 ref={heading} tabIndex={-1}>
                  Missions
                </h1>
                <details open className="mission-menu">
                  <summary>Telescopes</summary>
                  <button
                    className="mission"
                    style={{ color: sceneColors.roman }}
                    onClick={selectRomanMission}
                  >
                    <span className="mission-dot" aria-hidden="true" />
                    <span>
                      <strong>Roman</strong>
                      <small>Nancy Grace Roman Space Telescope</small>
                    </span>
                  </button>
                </details>
                <details open className="mission-menu">
                  <summary>Planets &amp; Pluto</summary>
                  {planetOrder.map((body) => (
                    <button
                      key={body}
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
                  ))}
                </details>
                <details className="mission-menu">
                  <summary>Sun &amp; Moon</summary>
                  {(["sun", "moon"] as const).map((body) => (
                    <button
                      key={body}
                      className="mission"
                      style={{ color: sceneColors[body] }}
                      onClick={() => selectMission(body)}
                    >
                      <span className="mission-dot" aria-hidden="true" />
                      <span>
                        <strong>{bodyName(body)}</strong>
                        <small>
                          {body === "moon" ? "Natural satellite" : "Our Star"}
                        </small>
                      </span>
                    </button>
                  ))}
                </details>
              </>
            ) : stage === "roman" ? (
              <>
                <button
                  className="quiet back"
                  onClick={() => changeStage("earth")}
                >
                  ← Missions
                </button>
                <h1
                  ref={heading}
                  tabIndex={-1}
                  style={{ color: sceneColors.roman }}
                >
                  Roman
                </h1>
                <p className="muted">
                  {currentPosition
                    ? formatDistance(currentPosition) +
                      " from Earth’s center · predicted"
                    : "Current position outside the published sample window."}
                  <br />
                  <small>JPL trajectory samples · {currentCoverage}</small>
                </p>
                <button
                  className="quiet"
                  disabled={!viewAvailable || !currentPosition}
                  onClick={() => choosePreset("inspect-roman", true)}
                >
                  Inspect telescope
                </button>
                <small className="model-credit">
                  <a href="https://science.nasa.gov/mission/roman-space-telescope/roman-observatory/">
                    3D model · NASA Goddard / Conceptual Image Lab
                  </a>
                </small>
                <p className="muted">Featured observations</p>
                <div className="featured-list">
                  {observations.map((item) => (
                    <button
                      key={item.id}
                      className="featured"
                      onClick={() => startReplay(item)}
                    >
                      <img src={item.image} alt="" loading="lazy" />
                      <span>
                        <strong>{item.name}</strong>
                        <small>Replay observation →</small>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <button
                  className="quiet back"
                  onClick={() => changeStage("roman")}
                >
                  ← Roman gallery
                </button>
                <p className="eyebrow">Observation replay</p>
                <h1 ref={heading} tabIndex={-1}>
                  {observation.name}
                </h1>
                <p>{observation.description}</p>
                <figure>
                  <img
                    src={observation.image}
                    alt={"Roman release image of " + observation.name}
                  />
                  <figcaption>
                    NASA, STScI, Caltech/IPAC · processing credits in the
                    official release
                  </figcaption>
                </figure>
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
                    <button
                      className="quiet"
                      onClick={() => updateVisit(null)}
                      disabled={visitIndex === null}
                    >
                      {observation.id === "carina"
                        ? "Full mosaic"
                        : "Full image"}
                    </button>
                    <label htmlFor="visit-slider">
                      Visit{" "}
                      {visitIndex === null
                        ? "overview"
                        : visitIndex + 1 + " of " + observation.visits.length}
                    </label>
                    <input
                      id="visit-slider"
                      type="range"
                      min="-1"
                      max={observation.visits.length - 1}
                      value={visitIndex ?? -1}
                      aria-valuetext={
                        activeVisit ? formatVisit(activeVisit) : "Full image"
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
                      <option value="">Full image</option>
                      {observation.visits.map((visit, index) => (
                        <option key={visit.id} value={index}>
                          {formatVisit(visit)} · {visit.filters}
                        </option>
                      ))}
                    </select>
                    {activeVisit && (
                      <p role="status">
                        {formatVisit(activeVisit)} · {activeVisit.filters}
                      </p>
                    )}
                    <small>
                      Visit pointings are shown against the full release image.
                      Each visit may contain multiple exposures.
                    </small>
                  </fieldset>
                )}
                <details ref={technical}>
                  <summary>Technical details</summary>
                  <dl>
                    <div>
                      <dt>Observing window</dt>
                      <dd>{observation.window}</dd>
                    </div>
                    <div>
                      <dt>Camera reference</dt>
                      <dd>
                        {activeVisit
                          ? "Selected visit start"
                          : "First listed visit start"}
                        <br />
                        {formatVisit(originVisit)}
                      </dd>
                    </div>
                    <div>
                      <dt>Roman from Earth’s center</dt>
                      <dd>{formatDistance(originVisit.position)}</dd>
                    </div>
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
                      <dd>Wide Field Instrument</dd>
                    </div>
                    <div>
                      <dt>Program</dt>
                      <dd>{observation.program}</dd>
                    </div>
                    {activeVisit && (
                      <div>
                        <dt>Visit ID</dt>
                        <dd>{activeVisit.id}</dd>
                      </div>
                    )}
                    <div>
                      <dt>Filters</dt>
                      <dd>{observation.filters}</dd>
                    </div>
                    {"color" in observation && (
                      <div>
                        <dt>Release colors</dt>
                        <dd>{observation.color}</dd>
                      </div>
                    )}
                  </dl>
                </details>
                <div className="sources">
                  <a href={observation.source}>Official image release ↗</a>
                  <a href={archiveSource}>STScI archive ↗</a>
                  <a href={trajectorySource}>JPL Horizons ↗</a>
                </div>
              </>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
