import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BackSide, BufferGeometry, DoubleSide, LineBasicMaterial, LineLoop, MOUSE, TOUCH,
  MathUtils, Object3D, PerspectiveCamera, Quaternion, RepeatWrapping, SRGBColorSpace, Sphere, Spherical, TextureLoader, Vector2, Vector3,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import ConstellationOverlay from './ConstellationOverlay'
import { constellationFrame } from './constellations'
import type { Constellation } from './constellations'
import ExoplanetOverlay from './ExoplanetOverlay'
import { exoplanetFrame } from './exoplanets'
import type { ExoplanetGroup, ExoplanetSystem } from './exoplanets'
import SkyEventOverlay from './SkyEventOverlay'
import { skyEventFrame } from './skyEvents'
import type { SkyEvent, SkyEventGroup } from './skyEvents'
import { sceneColors } from './sceneColors'
import type { RefObject } from 'react'
import RomanOrbit, { romanOverview } from '../telescopes/RomanOrbit'
import L2Region from '../telescopes/L2Region'
import LunarFootprint, { lunarReplayGeometry } from '../missions/lunar/LunarFootprint'
import type { MoonPhoto } from '../missions/BodyMission'
import { photographDirection } from '../telescopes/issPhotos'
import type { IssCapture } from '../telescopes/issPhotos'
import { telescopes } from '../telescopes/observation'
import type { Observation, Visit } from '../telescopes/observation'
import VisitFootprints from '../telescopes/VisitFootprints'
import TelescopeOrbit, { additionalTelescopes } from '../telescopes/TelescopeOrbit'
import type { IssOrbit } from '../telescopes/useIssOrbit'
import type { AdditionalTelescope } from '../telescopes/TelescopeOrbit'
import { EARTH_RADIUS_KM, frameBodies, geocentricScenePosition, imageCenter, imagePlane, skyDirection } from './skyGeometry'
import SceneMarker, { MarkerFocusContext } from './SceneMarker'
import Roadster from './bodies/Roadster'
import EarthLaunchOverlay from './bodies/EarthLaunchOverlay'
import { earthLaunchCamera, earthLaunchPosition } from './bodies/earthLaunchPath'
import type { EarthLaunchReplay } from './bodies/earthLaunchPath'
import { roadsterMeter } from './bodies/roadsterTrajectory'
import VoyagerCraft from './bodies/VoyagerCraft'
import { voyagerAttitude, voyagerOffset, voyagerPath, voyagerPhoto, voyagerSceneLength } from './bodies/voyagerTrajectory'
import type { VoyagerId } from './bodies/voyagerTrajectory'
import SolarProbeCraft from './bodies/SolarProbeCraft'
import type { SolarProbeLayer } from './bodies/SolarProbeCraft'
import { solarProbeEvent, solarProbeOffset, solarProbePath, solarProbeSceneLength } from './bodies/solarProbeTrajectory'
import type { SolarProbeId } from './bodies/solarProbeTrajectory'
import JupiterCruiseCraft from './bodies/JupiterCruiseCraft'
import type { JupiterCruiseLayer } from './bodies/JupiterCruiseCraft'
import { jupiterCruiseEvent, jupiterCruiseOffset, jupiterCruisePath, jupiterCruiseSceneLength } from './bodies/jupiterCruiseTrajectory'
import type { JupiterCruiseId } from './bodies/jupiterCruiseTrajectory'
import SmallBodyLayer, { smallBodyCraftSize } from './bodies/SmallBodyLayer'
import type { SmallBodyLayerState } from './bodies/SmallBodyLayer'
import AsteroidBelt from './bodies/AsteroidBelt'
import GalaxyVoyage from './galaxy/GalaxyVoyage'
import { fadeBetween, galaxyFar, galaxyLookTarget, galaxyMinDistance, galaxyOverview, galaxyReach, LY_AU } from './galaxy/galaxyScale'
import DwarfOrbits from './bodies/DwarfOrbits'
import { smallBodyDwarfIds } from './bodies/smallBodyDwarfs'
import type { BeltData, BeltToggle } from './bodies/beltData'
import { craftPath, eventOffsets, targetPath, targetSceneRadius } from './bodies/smallBodyTrajectory'
import { smallBodyEvent } from './bodies/smallBodyMissions'
import { OverviewScaleLine } from './OverviewScale'
import type { overviewScale } from './OverviewScale'
import RomanModel, { romanCloseDistance, romanMinDistance } from '../telescopes/RomanModel'
import SolarBodies from './bodies/SolarBodies'
import CameraFlashlight, { FlashlightContext } from './CameraFlashlight'
import SceneAssetPending from './SceneAssetPending'
import type { ReportSceneLoading } from './SceneAssetPending'
import MarsObjects from './bodies/MarsObjects'
import type { MarsMoonMarkers, MarsOverlay } from './bodies/MarsObjects'
import PlutoObjects from './bodies/PlutoObjects'
import type { PlutoMoonMarkers } from './bodies/PlutoObjects'
import { charonRotation, isPlutoMoonId, plutoFrameDistance, plutoMoonExtent, plutoMoonOverviewDirection, plutoMoonRadius } from './bodies/plutoSystem'
import type { PlutoMoonId } from './bodies/plutoSystem'
import NeptuneObjects from './bodies/NeptuneObjects'
import type { NeptuneMoonMarkers } from './bodies/NeptuneObjects'
import { isNeptuneMoonId, neptuneFrameDistance, neptuneMoonRadius, neptuneMoonRotation } from './bodies/neptuneSystem'
import type { NeptuneMoonId } from './bodies/neptuneSystem'
import UranusObjects from './bodies/UranusObjects'
import type { UranusMoonMarkers } from './bodies/UranusObjects'
import { isUranusMoonId, uranusFrameDistance, uranusMoonRadius, uranusMoonRotation } from './bodies/uranusSystem'
import type { UranusMoonId } from './bodies/uranusSystem'
import SaturnObjects from './bodies/SaturnObjects'
import type { SaturnMoonMarkers } from './bodies/SaturnObjects'
import { huygensSiteOffset, isSaturnMoonId, saturnFrameDistance, saturnMoonRadius, saturnMoonRotation } from './bodies/saturnSystem'
import type { SaturnMoonId } from './bodies/saturnSystem'
import JupiterObjects, { jupiterMoonRotation } from './bodies/JupiterObjects'
import type { JupiterMoonMarkers } from './bodies/JupiterObjects'
import { isJupiterMoonId, jupiterFrameDistance, jupiterMoonRadius } from './bodies/jupiterSystem'
import type { JupiterMoonId } from './bodies/jupiterSystem'
import { isMarsMoonId, marsMoonRadius, marsSiteVector } from './bodies/marsSystem'
import type { MarsMoonId, MarsSite } from './bodies/marsSystem'
import PoleFieldOverlay from './PoleFieldOverlay'
import PlanetBodies from './bodies/PlanetBodies'
import type { PlanetMarkers } from './bodies/PlanetBodies'
import RingDetails from './bodies/RingDetails'
import { isRingPlanet, ringOuterRadiusKm } from './bodies/planetRings'
import type { RingPlanet } from './bodies/planetRings'
import { isPlanetId, planetExtent, planetRadius } from './bodies/planets'
import type { PlanetId } from './bodies/planets'
import { magneticField } from './bodies/magneticFields'
import NaturalOrbits from './bodies/NaturalOrbits'
import MarsFlightOverlay from '../missions/mars/MarsFlightOverlay'
import GiantPlanetFlightOverlay from '../missions/GiantPlanetFlightOverlay'
import { encounterCenter, encounterPosition, encounterTrackFrame, encounterTrackPosition, probeSceneLength } from '../missions/giantPlanetTracks'
import type { GiantPlanetReplay, GiantPlanetTrackId } from '../missions/giantPlanetTracks'
import { marsTrackFrame, marsTrackPosition } from '../missions/mars/marsTracks'
import type { MarsReplay, MarsTrackId } from '../missions/mars/marsTracks'
import MercuryFlightOverlay from '../missions/mercury/MercuryFlightOverlay'
import { mercuryTrackFrame, mercuryTrackPosition } from '../missions/mercury/mercuryTracks'
import type { MercuryReplay, MercuryTrackId } from '../missions/mercury/mercuryTracks'
import type { MercuryPhoto } from '../missions/mercury/mercuryPhotos'
import type { EarthObservationPhoto } from '../missions/earth/earthPhotos'
import VenusFlightOverlay from '../missions/venus/VenusFlightOverlay'
import { venusTrackFrame, venusTrackPosition } from '../missions/venus/venusTracks'
import type { VenusReplay, VenusTrackId } from '../missions/venus/venusTracks'
import type { VenusPhoto } from '../missions/venus/venusPhotos'
import type { MarsPhoto } from '../missions/mars/marsPhotos'
import { surfaceReplayGeometry } from '../missions/surfaceReplay'
import { galileoProbeEntry } from '../missions/jupiter/jupiterPhotos'
import type { JupiterPhoto } from '../missions/jupiter/jupiterPhotos'
import { cassiniFinaleEntry } from '../missions/saturn/saturnPhotos'
import type { SaturnPhoto } from '../missions/saturn/saturnPhotos'
import type { UranusPhoto } from '../missions/uranus/uranusPhotos'
import type { NeptunePhoto } from '../missions/neptune/neptunePhotos'
import type { PlutoPhoto } from '../missions/pluto/plutoPhotos'
import { LandingSiteProjection } from '../missions/LandingSites'
import { SurfaceFeatureProjection } from './SurfaceFeatureLabels'
import type { SurfaceLabelLayer } from './SurfaceFeatureLabels'
import { surfacePosition } from './surfaceGeometry'
import type { SurfacePoint } from './surfaceGeometry'
import { bodyScenePose } from './bodies/bodyPose'
import SurfacePhotoFrame from '../missions/SurfacePhotoFrame'
import LunarHistoryOverlay from '../missions/lunar/LunarHistoryOverlay'
import CraftInspectOverlay, { CRAFT_INSPECT_SIZE, craftInspectFrameDistance, craftInspectOffset } from '../missions/CraftInspectOverlay'
import { modelNearPlane } from '../missions/craftDepth'
import { modelGuides } from '../missions/modelParts'
import type { ModelPartLayer } from './ModelPartMarkers'
import SizeCompareOverlay from './SizeCompareOverlay'
import { sizeCompareCamera } from './sizeCompareCatalog'
import type { CraftId } from '../missions/craftModels'
import { MarsSiteProjection } from '../missions/mars/MarsExplore'
import { InnerPlanetSiteProjection, innerPlanetSiteOffset } from '../missions/InnerPlanetSites'
import type { InnerPlanetId, InnerPlanetSite } from '../missions/innerPlanetMissions'
import { LunarSiteProjection } from '../missions/lunar/LunarExplore'
import { isPlayable, spacecraftPosition, focusLunarHistory } from '../missions/lunar/LunarHistory'
import type { LunarHistory } from '../missions/lunar/LunarHistory'
import { au, moonRadius, sunRadius } from './bodies/solarSystem'
import type { SolarSystemState } from './bodies/solarSystem'

export type ViewAction = 'left' | 'right' | 'up' | 'down' | 'zoom-in' | 'zoom-out' | 'reset' | 'lunar-history' | 'wide' | 'moon' | 'solar' | 'inspect-roman' | `inspect-${AdditionalTelescope}` | 'inspect-roadster' | 'roadster-orbit' | 'roadster-earth-launch' | 'inspect-voyager-1' | 'inspect-voyager-2' | 'voyager-1-path' | 'voyager-2-path' | 'inspect-parker' | 'inspect-solar-orbiter' | 'parker-path' | 'solar-orbiter-path' | 'inspect-europa-clipper' | 'inspect-juice' | 'europa-clipper-path' | 'juice-path' | 'small-body' | 'inspect-moon' | 'inspect-sun' | 'inspect-craft' | 'size-compare' | 'system' | 'galaxy' | 'galaxy-distance' | `planet-${PlanetId | MarsMoonId | JupiterMoonId | SaturnMoonId | UranusMoonId | NeptuneMoonId | PlutoMoonId}`
export type CameraCommand = { action: ViewAction | 'constellation'; constellation?: Constellation; exoplanet?: ExoplanetSystem; skyEvent?: SkyEvent; frameRings?: boolean; closest?: boolean; frameBody?: boolean; framePoles?: boolean; modelParts?: 'preview' | 'full'; marsSite?: MarsSite; huygensSite?: boolean; surface?: SurfacePoint; showTraverse?: boolean; marsTrack?: MarsTrackId; mercuryTrack?: MercuryTrackId; venusTrack?: VenusTrackId; giantPlanetTrack?: GiantPlanetTrackId; voyagerPhoto?: string; solarProbeEvent?: string; jupiterCruiseEvent?: string; smallBody?: { event?: string; view?: 'path' | 'craft' | 'target'; target?: string }; craftId?: CraftId; innerPlanetSite?: { body: InnerPlanetId | 'jupiter' | 'saturn'; coordinates: InnerPlanetSite['coordinates'] }; voyageAu?: number }

type Props = {
  observation: Observation | null
  observationPosition: number[] | null
  observationOpacity: number
  otherTelescopes: Record<AdditionalTelescope, number[] | null>
  issPreview: boolean
  renderPaused: boolean
  modelParts?: ModelPartLayer
  issOrbit: IssOrbit | null
  telescopeMarkers: Record<AdditionalTelescope, RefObject<HTMLDivElement | null>>
  trackedTelescope: AdditionalTelescope | null
  earthPhotoPosition: number[] | null
  issCapture?: IssCapture
  showIssCaptureLocation: boolean
  lunarPhoto: MoonPhoto | null
  earthObservationPhoto: EarthObservationPhoto | null
  mercuryPhoto: MercuryPhoto | null
  venusPhoto: VenusPhoto | null
  marsPhoto: MarsPhoto | null
  jupiterPhoto: JupiterPhoto | null
  saturnPhoto: SaturnPhoto | null
  uranusPhoto: UranusPhoto | null
  neptunePhoto: NeptunePhoto | null
  plutoPhoto: PlutoPhoto | null
  galileoEntryAnchors: RefObject<(HTMLButtonElement | null)[]>
  cassiniEntryAnchors: RefObject<(HTMLButtonElement | null)[]>
  selectedVisit: Visit | null
  currentRoman: number[] | null
  trackRoman: boolean
  showTelescopeOrbits: boolean
  showIssOrbit: boolean
  showPlanetOrbits: boolean
  /** Draw the orbits of Ceres, Eris, Haumea, Makemake and Sedna. The open dwarf planet's own orbit always shows. */
  showDwarfOrbits: boolean
  dwarfMarkers: Record<string, RefObject<HTMLDivElement | null>>
  showConstellations: boolean
  highlightedConstellation?: string
  onSelectConstellation?: (figure: number) => void
  showExoplanets: boolean
  exoplanetGroups: readonly ExoplanetGroup[]
  highlightedExoplanet?: string
  onSelectExoplanet?: (system: ExoplanetSystem) => void
  showSkyEvents: boolean
  skyEventGroups: readonly SkyEventGroup[]
  skyEvent?: SkyEvent
  onSelectSkyEvent?: (event: SkyEvent) => void
  surfaceLabels?: SurfaceLabelLayer | null
  showL2Region: boolean
  poleFieldBody: string | null
  earthMoonActive: boolean
  hideMoonOrbits: boolean
  roadsterPosition: Vector3 | null
  roadsterMarker: RefObject<HTMLDivElement | null>
  showRoadsterOrbit: boolean
  inspectRoadster: boolean
  voyagerPositions: Record<VoyagerId, Vector3 | null>
  voyagerMarkers: Record<VoyagerId, RefObject<HTMLDivElement | null>>
  showVoyagerPath: Record<VoyagerId, boolean>
  inspectVoyager: VoyagerId | null
  solarProbes: SolarProbeLayer
  jupiterCruises: JupiterCruiseLayer
  /** The comet or asteroid mission whose page is open, or null. */
  smallBody: SmallBodyLayerState | null
  beltData: BeltData | null
  showBelt: Record<BeltToggle, boolean>
  inspectedCraft: CraftId | null
  sizeCompare: boolean
  sizeCompareLabels: Record<string, RefObject<HTMLDivElement | null>>
  voyagerPhotoAnchors: Record<string, RefObject<HTMLDivElement | null>>
  selectedVoyagerPhoto: string | null
  earthLaunch: EarthLaunchReplay | null
  romanMarker: RefObject<HTMLDivElement | null>
  l2Marker: RefObject<HTMLDivElement | null>
  bodyMarkers: { earth: RefObject<HTMLDivElement | null>; moon: RefObject<HTMLDivElement | null>; sun: RefObject<HTMLDivElement | null> }
  planetMarkers: PlanetMarkers
  date: Date
  bodies: SolarSystemState
  lunarHistory: LunarHistory | null
  moonMission: boolean
  marsOverlay: MarsOverlay | null
  marsActive: boolean
  jupiterActive: boolean
  ringPlanet: RingPlanet | null
  saturnRings: boolean
  showSaturnShepherds: boolean
  showUranusRingMoons: boolean
  showNeptuneArcs: boolean
  showAllJupiterMoons: boolean
  marsFlight: MarsReplay | null
  mercuryFlight: MercuryReplay | null
  venusFlight: VenusReplay | null
  giantPlanetFlight: GiantPlanetReplay | null
  reportSceneLoading: ReportSceneLoading
  flashlight: boolean
  /** Object whose marker stays visible while the camera is inspecting it. */
  focusMarker: string | null
  marsMoonMarkers: MarsMoonMarkers
  huygensSiteAnchors: RefObject<(HTMLButtonElement | null)[]>
  saturnMoonMarkers: SaturnMoonMarkers
  saturnActive: boolean
  saturnMoon: SaturnMoonId | null
  showAllSaturnMoons: boolean
  uranusMoonMarkers: UranusMoonMarkers
  uranusActive: boolean
  uranusMoon: UranusMoonId | null
  showAllUranusMoons: boolean
  plutoMoonMarkers: PlutoMoonMarkers
  plutoActive: boolean
  neptuneMoonMarkers: NeptuneMoonMarkers
  neptuneActive: boolean
  neptuneMoon: NeptuneMoonId | null
  showAllNeptuneMoons: boolean
  jupiterMoonMarkers: JupiterMoonMarkers
  overviewScale: ReturnType<typeof overviewScale>
  overviewAnchor: RefObject<HTMLDivElement | null>
  siteAnchors: RefObject<(HTMLButtonElement | null)[]>
  marsSiteAnchors: RefObject<(HTMLButtonElement | null)[]>
  innerPlanetSiteAnchors: RefObject<(HTMLButtonElement | null)[]>
  slewing: boolean
  command: CameraCommand | null
  onArrive: () => void
  onFrame: () => void
  galaxyVoyage: boolean
  onVoyageDistance: (distanceAu: number) => void
}
type CaptureLocation = { observer: Vector3; target: Vector3 }

type CameraProps = Pick<Props, 'slewing' | 'command' | 'onArrive' | 'roadsterPosition' | 'earthLaunch' | 'voyagerPositions' | 'solarProbes' | 'jupiterCruises' | 'smallBody' | 'inspectedCraft' | 'sizeCompare' | 'galaxyVoyage'> & { origin: Vector3 | null; aim: Vector3 | null; bodies: SolarSystemState; roman: Vector3 | null; other: Record<AdditionalTelescope, Vector3 | null>; initialFov: number; fitTelescopeFrame: boolean; orbitRadius: number; maxOrbitRadius?: number; lunarHistory: LunarHistory | null; marsFlight: MarsReplay | null; mercuryFlight: MercuryReplay | null; venusFlight: VenusReplay | null; giantPlanetFlight: GiantPlanetReplay | null; captureLocation: CaptureLocation | null; /** True while the Oort cloud, the scattered disc or the dwarf planet orbits are drawn: the camera may then pull back far enough to see all of it. */ extendedReach: boolean }

const earthCenter = new Vector3()

function earthHome(sun: Vector3) {
  return sun.clone().normalize().applyAxisAngle(new Vector3(0, 1, 0), -0.48).multiplyScalar(3.75)
}

function frameDistanceForExtent(extent: number, aspect: number, fov: number) {
  const verticalHalf = MathUtils.degToRad(fov / 2)
  const halfAngle = Math.min(verticalHalf, Math.atan(Math.tan(verticalHalf) * Math.max(aspect, 0.4)))
  return extent / Math.sin(halfAngle)
}

function inspectExtent(id: string, radius: number, poles: boolean, bodyExtent = radius) {
  const margin = bodyExtent > radius * 1.05 ? 2.55 : 1.38
  if (!poles) return bodyExtent * margin
  const overlay = radius * (magneticField(id).kind === 'none' ? 2.55 : 3.7)
  return Math.max(bodyExtent * margin, overlay)
}
const radius = 0.02
const skyFov = 3.8
const minReplayFov = 0.045
const maxReplayFov = 38
const maxEarthDistance = 85000
const maxSystemDistance = 9_500_000
/** How far the view can pull back with the Oort cloud drawn: its outer edge is about 2.3 billion scene units from the Sun, so allow a few times that. */
const oortReach = 7_000_000_000
/** The far clip plane: past the Oort cloud's outer edge. */
const sceneFar = 20_000_000_000

function systemOverview(sun: Vector3, aspect: number, fov: number) {
  const half = MathUtils.degToRad(fov / 2)
  const limit = Math.min(half, Math.atan(Math.tan(half) * aspect))
  return sun.clone().addScaledVector(skyDirection(270, 66.56), 1.13 * 50 * au / Math.sin(limit))
}
const earthDragSpeed = 0.24
// Replays look through the orbit pivot at a distant target, so the background moves
// opposite to a globe's near surface. Reverse orbit input to keep screen motion consistent.
const replayDragSpeed = (fov: number) => -fov / 420
const duration = 1.95

function CameraRig({ origin, aim, bodies, roman, other, roadsterPosition, voyagerPositions, solarProbes, jupiterCruises, smallBody, earthLaunch, inspectedCraft, sizeCompare, initialFov: frameFov, fitTelescopeFrame, orbitRadius, maxOrbitRadius, lunarHistory, marsFlight, mercuryFlight, venusFlight, giantPlanetFlight, captureLocation, extendedReach, galaxyVoyage, slewing, command, onArrive }: CameraProps) {
  const { camera, gl, size } = useThree()
  const aspect = size.width > 0 && size.height > 0 ? size.width / size.height : 1
  const initialFov = fitTelescopeFrame && aspect < 1
    ? MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(frameFov / 2)) / aspect))
    : frameFov
  const view = camera as PerspectiveCamera
  const controls = useMemo(() => new OrbitControls(view), [view])
  const elapsed = useRef(0)
  const fromPosition = useRef(new Vector3())
  const fromRotation = useRef(new Quaternion())
  const toRotation = useRef(new Quaternion())
  const arrived = useRef(false)
  const offset = useMemo(() => new Spherical(), [])
  const position = useMemo(() => new Vector3(), [])
  const zoomGoal = useRef(skyFov)
  const replayZoomLimit = Math.max(maxReplayFov, initialFov)
  // Surface photo frames: allow dollying out far enough to see the whole body.
  const surfaceDistanceZoom = maxOrbitRadius !== undefined && maxOrbitRadius > orbitRadius
  const system = useRef(bodies)
  const historicalView = useRef(lunarHistory)
  const historicalMarsFlight = useRef(marsFlight)
  const historicalMercuryFlight = useRef(mercuryFlight)
  const historicalVenusFlight = useRef(venusFlight)
  const historicalGiantPlanetFlight = useRef(giantPlanetFlight)
  const romanPosition = useRef(roman)
  const otherPositions = useRef(other)
  const roadsterTarget = useRef(roadsterPosition)
  const voyagerTargets = useRef(voyagerPositions)
  const solarProbeTargets = useRef(solarProbes.positions)
  const jupiterCruiseTargets = useRef(jupiterCruises.positions)
  const smallBodyLayer = useRef(smallBody)
  /** What the camera follows while a comet or asteroid milestone is framed: the spacecraft or one target. */
  const smallBodyFocus = useRef<string>('craft')
  const smallBodyReady = Boolean(smallBody?.data)
  const craftFrameReady = !command ? true
    : command.action === 'inspect-voyager-1' ? Boolean(voyagerPositions['voyager-1'])
    : command.action === 'inspect-voyager-2' ? Boolean(voyagerPositions['voyager-2'])
    : command.action === 'inspect-parker' ? Boolean(solarProbes.positions.parker)
    : command.action === 'inspect-solar-orbiter' ? Boolean(solarProbes.positions['solar-orbiter'])
    : command.action === 'inspect-europa-clipper' ? Boolean(jupiterCruises.positions['europa-clipper'])
    : command.action === 'inspect-juice' ? Boolean(jupiterCruises.positions.juice)
    : command.action === 'inspect-roadster' ? Boolean(roadsterPosition)
    : true
  const smallBodyFocusPosition = () => {
    const layer = smallBodyLayer.current
    const found = smallBodyFocus.current === 'craft' ? layer?.craft : layer?.targets.find(item => item.key === smallBodyFocus.current)?.position
    // Outside the trajectory data nothing moves, so the camera stays where it is.
    return found ?? controls.target.clone()
  }
  const launchReplay = useRef(earthLaunch)
  const launchFrame = useRef(-1)
  useLayoutEffect(() => { launchReplay.current = earthLaunch }, [earthLaunch])
  const launchControlsActive = earthLaunch !== null
  useEffect(() => {
    controls.screenSpacePanning = true
    if (sizeCompare) {
      controls.mouseButtons.LEFT = MOUSE.PAN
      controls.mouseButtons.RIGHT = MOUSE.ROTATE
      controls.touches.ONE = TOUCH.PAN
      controls.touches.TWO = TOUCH.DOLLY_ROTATE
      controls.panSpeed = 1.45
    } else {
      controls.mouseButtons.LEFT = MOUSE.ROTATE
      controls.mouseButtons.RIGHT = MOUSE.PAN
      controls.touches.ONE = TOUCH.ROTATE
      controls.touches.TWO = TOUCH.DOLLY_PAN
      controls.panSpeed = launchControlsActive ? 1.25 : 1.1
    }
  }, [controls, launchControlsActive, sizeCompare])
  const trackedBody = useRef<'roman' | AdditionalTelescope | 'roadster' | 'roadster-launch' | 'craft-inspect' | 'size-compare' | 'small-body' | 'moon' | 'sun' | VoyagerId | SolarProbeId | JupiterCruiseId | PlanetId | MarsMoonId | JupiterMoonId | SaturnMoonId | UranusMoonId | NeptuneMoonId | PlutoMoonId | null>(null)
  const craftInspectActive = useRef(false)
  const sizeCompareActive = useRef(false)
  const sizeComparePan = useRef({ minX: 0, maxX: 1, minY: -1, maxY: 1, minZ: -1, maxZ: 1 })
  useLayoutEffect(() => { craftInspectActive.current = inspectedCraft !== null }, [inspectedCraft])
  useLayoutEffect(() => { sizeCompareActive.current = sizeCompare }, [sizeCompare])
  const trackedHuygensSite = useRef(false)
  const trackedMarsSite = useRef<MarsSite | null>(null)
  const trackedInnerPlanetSite = useRef<CameraCommand['innerPlanetSite']>(undefined)
  const trackedSurface = useRef<SurfacePoint | null>(null)
  const surfaceFlight = useRef<{ from: Vector3; to: Vector3; start: number; end: number; lift: number; elapsed: number; minDistance: number } | null>(null)
  const trackingOffset = useMemo(() => new Vector3(), [])
  useLayoutEffect(() => { system.current = bodies; romanPosition.current = roman; otherPositions.current = other; historicalView.current = lunarHistory; historicalMarsFlight.current = marsFlight; historicalMercuryFlight.current = mercuryFlight; historicalVenusFlight.current = venusFlight; historicalGiantPlanetFlight.current = giantPlanetFlight; roadsterTarget.current = roadsterPosition; voyagerTargets.current = voyagerPositions; solarProbeTargets.current = solarProbes.positions; jupiterCruiseTargets.current = jupiterCruises.positions; smallBodyLayer.current = smallBody }, [smallBody, bodies, roman, other, lunarHistory, marsFlight, mercuryFlight, venusFlight, giantPlanetFlight, roadsterPosition, voyagerPositions, solarProbes.positions, jupiterCruises.positions])
  const destination = useMemo(() => origin && aim ? origin.clone().addScaledVector(aim, -orbitRadius) : null, [origin, aim, orbitRadius])
  const replay = origin !== null
  const skySurvey = useRef(false)
  const skyEventSurvey = useRef(false)

  useEffect(() => {
    const canvas = gl.domElement
    controls.enablePan = true
    controls.screenSpacePanning = true
    controls.enableDamping = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    controls.dampingFactor = 0.17
    controls.zoomSpeed = 1.6
    controls.connect(canvas)
    const stopFlight = () => {
      if (!surfaceFlight.current) return
      controls.minDistance = surfaceFlight.current.minDistance
      surfaceFlight.current = null
    }
    const zoomSky = (event: WheelEvent) => {
      stopFlight()
      if (controls.enableZoom || !controls.enabled) return
      event.preventDefault()
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1)
      const factor = Math.exp(MathUtils.clamp(pixels, -135, 135) * 0.00075)
      zoomGoal.current = MathUtils.clamp(zoomGoal.current * factor, skySurvey.current ? 1 : minReplayFov, skySurvey.current ? 125 : replayZoomLimit)
    }
    const touches = new Map<number, Vector2>()
    const startPointer = (event: PointerEvent) => {
      stopFlight()
      // Leave OrbitControls' two-finger dolly active without enabling touch pan.
      controls.enablePan = event.pointerType !== 'touch' || sizeCompareActive.current
      if (event.pointerType === 'touch') touches.set(event.pointerId, new Vector2(event.clientX, event.clientY))
    }
    const moveTouch = (event: PointerEvent) => {
      const point = touches.get(event.pointerId)
      if (!point) return
      const other = touches.size === 2 ? [...touches.values()].find(touch => touch !== point) : undefined
      const previousDistance = other?.distanceTo(point) ?? 0
      point.set(event.clientX, event.clientY)
      if (!other || !previousDistance || controls.enableZoom || !controls.enabled) return
      const distance = other.distanceTo(point)
      if (distance > 0) {
        zoomGoal.current = MathUtils.clamp(zoomGoal.current * previousDistance / distance,
          skySurvey.current ? 1 : minReplayFov, skySurvey.current ? 125 : replayZoomLimit)
      }
    }
    const endTouch = (event: PointerEvent) => { touches.delete(event.pointerId) }
    canvas.addEventListener('wheel', zoomSky, { passive: false })
    canvas.addEventListener('pointerdown', startPointer, true)
    canvas.addEventListener('pointermove', moveTouch)
    canvas.addEventListener('lostpointercapture', endTouch)
    window.addEventListener('pointerup', endTouch)
    window.addEventListener('pointercancel', endTouch)
    return () => {
      canvas.removeEventListener('wheel', zoomSky)
      canvas.removeEventListener('pointerdown', startPointer, true)
      canvas.removeEventListener('pointermove', moveTouch)
      canvas.removeEventListener('lostpointercapture', endTouch)
      window.removeEventListener('pointerup', endTouch)
      window.removeEventListener('pointercancel', endTouch)
      controls.dispose()
    }
  }, [controls, gl, replayZoomLimit, view])

  const clearInertia = useMemo(() => () => {
    if (skySurvey.current) {
      skySurvey.current = false
      controls.enableZoom = true
    }
    if (skyEventSurvey.current) {
      skyEventSurvey.current = false
      controls.rotateSpeed = earthDragSpeed
      controls.minDistance = 1.2
    }
    const damped = controls.enableDamping
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = damped
  }, [controls])

  useLayoutEffect(() => {
    clearInertia()
    trackedBody.current = null
    surfaceFlight.current = null
    controls.enableZoom = !replay || surfaceDistanceZoom
    controls.minDistance = replay ? orbitRadius : galaxyVoyage ? galaxyMinDistance : 1.2
    controls.maxDistance = replay ? (maxOrbitRadius ?? orbitRadius) : galaxyVoyage ? galaxyReach : maxEarthDistance
    // Surface photo pullbacks can be tens of km — keep near well below the look distance.
    view.near = replay ? Math.min(0.002, Math.max(orbitRadius * 0.06, 1e-7)) : 0.002
    controls.enabled = !slewing
    controls.target.copy(origin ?? new Vector3())
    if (slewing && destination) {
      fromPosition.current.copy(view.position)
      fromRotation.current.copy(view.quaternion)
      view.position.copy(destination)
      view.lookAt(controls.target)
      toRotation.current.copy(view.quaternion)
      view.position.copy(fromPosition.current)
      view.quaternion.copy(fromRotation.current)
      elapsed.current = 0
      arrived.current = false
    } else if (!replay && sizeCompare) {
      const frame = sizeCompareCamera(view.aspect, 39)
      trackedBody.current = 'size-compare'
      sizeComparePan.current = frame.pan
      controls.enablePan = true
      controls.screenSpacePanning = true
      controls.minDistance = frame.minDistance
      controls.maxDistance = frame.maxDistance
      controls.target.copy(frame.target)
      view.position.copy(frame.camera)
      view.near = Math.min(0.02, Math.max(frame.minDistance * 0.25, 1e-7))
      controls.update()
    } else if (!replay && inspectedCraft) {
      // Frame the floating Inspect craft here so later origin/destination resets can't leave the camera on Earth.
      const target = craftInspectOffset.clone()
      const distance = craftInspectFrameDistance(inspectedCraft)
      trackedBody.current = 'craft-inspect'
      controls.minDistance = CRAFT_INSPECT_SIZE * 0.04
      controls.maxDistance = Math.max(maxEarthDistance, CRAFT_INSPECT_SIZE * 40)
      controls.target.copy(target)
      view.position.copy(target).add(new Vector3(0.82, 0.36, 0.78).setLength(distance))
      view.near = Math.min(0.002, Math.max(distance * 0.05, 1e-6))
      controls.update()
    } else if (captureLocation) {
      const { observer, target } = captureLocation
      const radial = target.clone().normalize()
      const side = new Vector3(0, 1, 0).cross(radial).normalize()
      controls.target.copy(observer).lerp(target, 0.5)
      controls.minDistance = 0.025
      view.position.copy(controls.target).addScaledVector(radial, 0.29).addScaledVector(side, 0.32)
      controls.update()
    } else if (galaxyVoyage) {
      controls.target.copy(system.current.sun)
      controls.update()
    } else {
      view.position.copy(destination ?? earthHome(system.current.sun))
      controls.update()
    }
    view.fov = replay && !slewing ? initialFov : 39
    zoomGoal.current = view.fov
    controls.rotateSpeed = replay ? replayDragSpeed(view.fov) : earthDragSpeed
    view.updateProjectionMatrix()
  }, [view, controls, origin, destination, replay, slewing, clearInertia, initialFov, orbitRadius, maxOrbitRadius, surfaceDistanceZoom, captureLocation, inspectedCraft, sizeCompare, galaxyVoyage])

  useEffect(() => {
    if (!command || slewing) return
    const { action, closest = false, frameBody = false, framePoles = false } = command
    if (surfaceFlight.current) {
      controls.minDistance = surfaceFlight.current.minDistance
      surfaceFlight.current = null
    }
    const framedDistance = (id: string, radius: number, bodyExtent = radius) =>
      frameDistanceForExtent(inspectExtent(id, radius, framePoles, bodyExtent), view.aspect, view.fov)
    const candidate = action.startsWith('planet-') ? action.slice(7) : ''
    const planet = isPlanetId(candidate) ? candidate : null
    const marsMoon = isMarsMoonId(candidate) ? candidate : null
    const plutoMoon = isPlutoMoonId(candidate) ? candidate : null
    const neptuneMoon = isNeptuneMoonId(candidate) ? candidate : null
    const uranusMoon = isUranusMoonId(candidate) ? candidate : null
    const saturnMoon = isSaturnMoonId(candidate) ? candidate : null
    const jupiterMoon = isJupiterMoonId(candidate) ? candidate : null
    position.copy(view.position).sub(controls.target)
    if (action === 'constellation' && command.skyEvent) {
      clearInertia()
      skySurvey.current = true
      skyEventSurvey.current = true
      trackedBody.current = null
      controls.enableZoom = false
      controls.minDistance = 0.01
      controls.maxDistance = maxEarthDistance
      const { observer, direction, fov } = skyEventFrame(command.skyEvent, view.aspect)
      view.position.copy(observer)
      // A nearby pivot keeps the camera close to the observing point while looking around.
      controls.target.copy(observer).addScaledVector(direction, 0.05)
      view.fov = fov
      zoomGoal.current = fov
    } else if (action === 'constellation' && (command.constellation || command.exoplanet)) {
      clearInertia()
      skySurvey.current = true
      trackedBody.current = null
      controls.enableZoom = false
      controls.minDistance = 1.2
      controls.maxDistance = maxEarthDistance
      const { direction, fov } = command.exoplanet
        ? exoplanetFrame(command.exoplanet, view.aspect)
        : constellationFrame(command.constellation!, view.aspect)
      view.position.copy(direction).multiplyScalar(5)
      controls.target.copy(direction).multiplyScalar(8.75)
      view.fov = fov
      zoomGoal.current = fov
    } else if (action === 'lunar-history' && historicalView.current) {
      clearInertia()
      trackedBody.current = null
      const frame = focusLunarHistory(historicalView.current, system.current, view.aspect)
      controls.minDistance = frame.minDistance
      controls.maxDistance = maxSystemDistance
      controls.target.copy(frame.target)
      view.position.copy(frame.camera)
    } else if (!replay && action === 'roadster-earth-launch' && launchReplay.current) {
      clearInertia()
      trackedBody.current = 'roadster-launch'
      const { progress, follow } = launchReplay.current
      const frame = earthLaunchCamera(progress, view.aspect, follow)
      launchFrame.current = progress
      controls.minDistance = 0.02
      controls.maxDistance = maxEarthDistance
      controls.target.copy(frame.target)
      view.position.copy(frame.camera)
      view.fov = 39
    } else if (!replay && (action === 'inspect-roadster' || action === 'roadster-orbit')) {
      const target = action === 'inspect-roadster' ? roadsterTarget.current : system.current.sun
      if (!target) return
      clearInertia()
      const inspect = action === 'inspect-roadster'
      trackedBody.current = inspect ? 'roadster' : 'sun'
      controls.minDistance = inspect ? 2.8 * roadsterMeter : sunRadius * 1.08
      controls.maxDistance = maxSystemDistance
      controls.target.copy(target)
      const direction = inspect ? new Vector3(0.83, 0.58, 0.76) : new Vector3(0.24, 1, 0.4)
      const halfFov = Math.atan(Math.tan(MathUtils.degToRad(39 / 2)) * Math.min(1, view.aspect))
      const distance = inspect ? 6.3 * roadsterMeter : 1.85 * au / Math.sin(halfFov)
      view.position.copy(target).add(direction.setLength(distance))
      view.fov = 39
    } else if (!replay && action === 'inspect-craft' && command.craftId) {
      // Camera is framed from the inspectedCraft layout effect; keep tracking mode here.
      clearInertia()
      trackedBody.current = 'craft-inspect'
      const distance = craftInspectFrameDistance(command.craftId)
      controls.minDistance = CRAFT_INSPECT_SIZE * 0.04
      controls.maxDistance = Math.max(maxEarthDistance, CRAFT_INSPECT_SIZE * 40)
      controls.target.copy(craftInspectOffset)
      view.position.copy(craftInspectOffset).add(new Vector3(0.82, 0.36, 0.78).setLength(distance))
      view.near = Math.min(0.002, Math.max(distance * 0.05, 1e-6))
      view.fov = 39
    } else if (!replay && action === 'size-compare') {
      clearInertia()
      const frame = sizeCompareCamera(view.aspect, 39)
      trackedBody.current = 'size-compare'
      sizeComparePan.current = frame.pan
      controls.enablePan = true
      controls.screenSpacePanning = true
      controls.minDistance = frame.minDistance
      controls.maxDistance = frame.maxDistance
      controls.target.copy(frame.target)
      view.position.copy(frame.camera)
      view.near = Math.min(0.02, Math.max(frame.minDistance * 0.25, 1e-7))
      view.fov = 39
    } else if (!replay && (action === 'inspect-voyager-1' || action === 'inspect-voyager-2' || action === 'voyager-1-path' || action === 'voyager-2-path')) {
      const id: VoyagerId = action.includes('voyager-2') ? 'voyager-2' : 'voyager-1'
      clearInertia()
      const photo = command.voyagerPhoto ? voyagerPhoto(command.voyagerPhoto) : null
      const photoPlace = photo ? voyagerOffset(photo.craft, photo.epoch) : null
      const inspect = action.startsWith('inspect-')
      const target = photoPlace ? photoPlace.clone().add(system.current.sun) : inspect ? voyagerTargets.current[id] : null
      if (photo && photoPlace && target) {
        const subjects = photo.subjects.map(subject => subject === 'earth' ? earthCenter
          : subject === 'moon' ? system.current.moon
            : subject === 'triton' ? system.current.neptuneMoons.triton
            : subject === 'io' ? system.current.jupiterMoons.io
              : system.current.planets[subject].position)
        const frame = frameBodies([target, ...subjects], view.aspect, 39)
        trackedBody.current = null
        controls.minDistance = 0.05
        controls.maxDistance = 25_000_000
        controls.target.copy(frame.target)
        view.position.copy(frame.camera)
      } else if (inspect && target) {
        const parts = command.modelParts ? new Vector3(...modelGuides[id].camera) : null
        const direction = parts
          ? parts.applyQuaternion(voyagerAttitude(target)).normalize()
          : (() => {
            const toEarth = target.clone().normalize().negate()
            const side = new Vector3(0, 1, 0).cross(toEarth)
            if (side.lengthSq() < 1e-8) side.set(1, 0, 0)
            return side.normalize().addScaledVector(toEarth, 0.35).add(new Vector3(0, 0.45, 0)).normalize()
          })()
        trackedBody.current = id
        controls.minDistance = voyagerSceneLength * 1.4
        controls.maxDistance = 25_000_000
        controls.target.copy(target)
        view.position.copy(target).addScaledVector(direction, voyagerSceneLength * (parts ? 4.6 : 3.2))
        view.near = modelNearPlane(voyagerSceneLength * (parts ? 4.6 : 3.2), voyagerSceneLength * 0.6)
      } else if (!inspect && voyagerPath(id).length) {
        const frame = frameBodies(voyagerPath(id).map(offset => offset.clone().add(system.current.sun)), view.aspect, 39)
        trackedBody.current = null
        controls.minDistance = voyagerSceneLength * 1.4
        controls.maxDistance = 25_000_000
        controls.target.copy(frame.target)
        view.position.copy(frame.camera)
      } else return
      view.far = sceneFar
      view.fov = 39
    } else if (!replay && (action === 'inspect-parker' || action === 'inspect-solar-orbiter' || action === 'parker-path' || action === 'solar-orbiter-path')) {
      const id: SolarProbeId = action.includes('solar-orbiter') ? 'solar-orbiter' : 'parker'
      clearInertia()
      const event = command.solarProbeEvent ? solarProbeEvent(command.solarProbeEvent) : null
      const eventPlace = event ? solarProbeOffset(event.craft, event.epoch) : null
      const inspect = action.startsWith('inspect-')
      const sun = system.current.sun
      const length = solarProbeSceneLength(id)
      const target = eventPlace ? eventPlace.clone().add(sun) : inspect ? solarProbeTargets.current[id] : null
      if (event && eventPlace && target) {
        // Frame the craft with the body the milestone is about.
        const subject = event.kind === 'venus' ? system.current.planets.venus.position
          : event.kind === 'launch' || event.kind === 'earth' ? earthCenter : sun
        const frame = frameBodies([target, subject], view.aspect, 39)
        trackedBody.current = null
        controls.minDistance = length * 1.4
        controls.maxDistance = 25_000_000
        controls.target.copy(frame.target)
        view.position.copy(frame.camera)
      } else if (inspect && target) {
        // Look back along the sunward side so the heat shield and the lit hardware face the camera.
        const toSun = sun.clone().sub(target).normalize()
        const side = new Vector3(0, 1, 0).cross(toSun)
        if (side.lengthSq() < 1e-8) side.set(1, 0, 0)
        const direction = toSun.clone().addScaledVector(side.normalize(), 0.75).add(new Vector3(0, 0.3, 0)).normalize()
        trackedBody.current = id
        controls.minDistance = length * 1.4
        controls.maxDistance = 25_000_000
        controls.target.copy(target)
        view.position.copy(target).addScaledVector(direction, length * 3.2)
        view.near = modelNearPlane(length * 3.2, length * 0.6)
      } else if (!inspect && solarProbePath(id).length) {
        const frame = frameBodies([...solarProbePath(id).map(point => point.clone().add(sun)), sun], view.aspect, 39)
        trackedBody.current = null
        controls.minDistance = length * 1.4
        controls.maxDistance = 25_000_000
        controls.target.copy(frame.target)
        view.position.copy(frame.camera)
      } else return
      view.far = sceneFar
      view.fov = 39
    } else if (!replay && (action === 'inspect-europa-clipper' || action === 'inspect-juice' || action === 'europa-clipper-path' || action === 'juice-path')) {
      const id: JupiterCruiseId = action.includes('juice') ? 'juice' : 'europa-clipper'
      clearInertia()
      const event = command.jupiterCruiseEvent ? jupiterCruiseEvent(command.jupiterCruiseEvent) : null
      const eventPlace = event ? jupiterCruiseOffset(event.craft, event.epoch) : null
      const inspect = action.startsWith('inspect-')
      const sun = system.current.sun
      const length = jupiterCruiseSceneLength(id)
      const target = eventPlace ? eventPlace.clone().add(sun) : inspect ? jupiterCruiseTargets.current[id] : null
      if (event && eventPlace && target) {
        const subject = event.kind === 'venus' ? system.current.planets.venus.position
          : event.kind === 'mars' ? system.current.planets.mars.position
          : event.kind === 'jupiter' ? system.current.planets.jupiter.position
          : event.kind === 'moon' ? system.current.moon
          : event.kind === 'launch' || event.kind === 'earth' ? earthCenter : sun
        const frame = frameBodies([target, subject], view.aspect, 39)
        trackedBody.current = null
        controls.minDistance = length * 1.4
        controls.maxDistance = 25_000_000
        controls.target.copy(frame.target)
        view.position.copy(frame.camera)
      } else if (inspect && target) {
        const toSun = sun.clone().sub(target).normalize()
        const side = new Vector3(0, 1, 0).cross(toSun)
        if (side.lengthSq() < 1e-8) side.set(1, 0, 0)
        const direction = toSun.clone().addScaledVector(side.normalize(), 0.75).add(new Vector3(0, 0.3, 0)).normalize()
        trackedBody.current = id
        controls.minDistance = length * 1.4
        controls.maxDistance = 25_000_000
        controls.target.copy(target)
        view.position.copy(target).addScaledVector(direction, length * 2.4)
        view.near = modelNearPlane(length * 2.4, length * 0.6)
      } else if (!inspect && jupiterCruisePath(id).length) {
        const frame = frameBodies([...jupiterCruisePath(id).map(point => point.clone().add(sun)), sun], view.aspect, 39)
        trackedBody.current = null
        controls.minDistance = length * 1.4
        controls.maxDistance = 25_000_000
        controls.target.copy(frame.target)
        view.position.copy(frame.camera)
      } else return
      view.far = sceneFar
      view.fov = 39
    } else if (!replay && action === 'small-body' && command.smallBody) {
      const layer = smallBodyLayer.current
      const data = layer?.data
      if (!layer || !data) return
      clearInertia()
      const sun = system.current.sun
      const spec = command.smallBody
      const event = spec.event ? smallBodyEvent(spec.event) : null
      const craftNow = layer.craft
      const targetFor = (key: string | undefined) => layer.targets.find(item => item.key === key) ?? null
      let points: Vector3[] = []
      let focus: string | null = null
      let margin = 0.5
      let minimum = smallBodyCraftSize * 8
      if (event) {
        const places = eventOffsets(data, event)
        const craft = places.craft?.clone().add(sun) ?? null
        const target = places.target?.clone().add(sun) ?? null
        // A famous comet or asteroid has no spacecraft, so a planet or the Sun is framed with the target instead.
        const planet = event.frame === 'earth' ? earthCenter.clone()
          : event.frame === 'venus' || event.frame === 'mars' || event.frame === 'jupiter' ? system.current.planets[event.frame].position.clone()
          : event.frame === 'sun' ? sun.clone() : null
        points = (event.frame === 'both' ? [craft, target] : event.frame === 'craft' ? [craft] : event.frame === 'target' ? [target]
          : [craft ?? target, planet]).filter((point): point is Vector3 => Boolean(point))
        if (!points.length) points = [craft, target].filter((point): point is Vector3 => Boolean(point))
        // With no spacecraft the camera follows the target, so mirror the planet to keep both centered on it.
        if (planet && !craft && target) points.push(target.clone().multiplyScalar(2).sub(planet))
        const subject = targetFor(event.target)
        if (planet) margin = event.frame === 'jupiter' ? 12 : event.frame === 'sun' ? 120 : event.frame === 'earth' ? 1.2 : 0.7
        else if (subject && target) {
          const radius = targetSceneRadius(subject.physical)
          margin = Math.max(radius * 2.2, smallBodyCraftSize * 6)
          minimum = Math.max(radius * 1.25, smallBodyCraftSize * 8)
          if (subject.kind === 'dwarf') for (const moon of layer.targets) if (moon.kind === 'moon') points.push(moon.position.clone())
          if (event.id === 'haumea-the-ring' && target) {
            points = [target]
            margin = 2480 / EARTH_RADIUS_KM * 3.2
            minimum = Math.max(targetSceneRadius(subject.physical) * 1.25, smallBodyCraftSize * 8)
          }
        } else margin = smallBodyCraftSize * 40
        focus = (planet && craft) || !target || event.frame === 'craft' ? 'craft' : event.target ?? 'craft'
        if (!craft && target) focus = event.target ?? 'craft'
      } else if (spec.view === 'target' && targetFor(spec.target)) {
        const subject = targetFor(spec.target)!
        points = [subject.position.clone()]
        margin = Math.max(targetSceneRadius(subject.physical) * 3.2, smallBodyCraftSize * 6, subject.kind === 'comet' ? 4000 / EARTH_RADIUS_KM : 0)
        minimum = Math.max(targetSceneRadius(subject.physical) * 1.25, smallBodyCraftSize * 8)
        if (subject.kind === 'dwarf') for (const moon of layer.targets) if (moon.kind === 'moon') {
          points.push(moon.position.clone())
          margin = Math.max(margin, targetSceneRadius(moon.physical) * 3)
        }
        focus = subject.key
      } else if (spec.view === 'craft' && craftNow) {
        points = [craftNow.clone()]
        margin = smallBodyCraftSize * 40
        focus = 'craft'
      } else {
        // The whole route. The Sun joins the frame when the route is a good part of the way around it.
        const own = craftPath(data)
        const route = (own.length ? own : (layer.pathKeys ?? []).flatMap(key => targetPath(data, key))).map(point => point.clone().add(sun))
        if (!route.length) return
        const bounds = new Sphere().setFromPoints(route)
        points = bounds.center.distanceTo(sun) < bounds.radius * 4 ? [...route, sun] : route
        margin = 1
        minimum = 0.5
      }
      if (!points.length) return
      const frame = frameBodies(points, view.aspect, 39, margin)
      trackedBody.current = focus ? 'small-body' : null
      smallBodyFocus.current = focus ?? 'craft'
      controls.minDistance = minimum
      controls.maxDistance = 25_000_000
      controls.target.copy(frame.target)
      view.position.copy(frame.camera)
      view.far = sceneFar
      view.fov = 39
    } else if (!replay && command.surface && (planet || jupiterMoon || saturnMoon || uranusMoon || neptuneMoon || plutoMoon || action === 'inspect-moon')) {
      clearInertia()
      const point = command.surface
      const pose = bodyScenePose(point.body, system.current)!
      const target = surfacePosition(point, system.current)
      const normal = target.clone().sub(pose.position).normalize()
      const pole = new Vector3(0, 1, 0).applyQuaternion(pose.rotation)
      const south = pole.clone().multiplyScalar(-1).projectOnPlane(normal)
      const direction = normal.clone()
      if (south.lengthSq() > 1e-6) direction.addScaledVector(south.normalize(), 0.3).normalize()
      const span = (point.sizeKm ?? 0) / EARTH_RADIUS_KM
      const halfFov = Math.atan(Math.tan(MathUtils.degToRad(39 / 2)) * Math.min(1, view.aspect))
      const distance = MathUtils.clamp(span * 0.9 / Math.tan(halfFov), pose.radius * 0.35, pose.radius * 2.4)
      const minDistance = Math.min(distance * 0.3, pose.radius * 0.08)
      const from = view.position.clone().sub(target)
      const start = from.length()
      trackedHuygensSite.current = false
      trackedMarsSite.current = null
      trackedInnerPlanetSite.current = undefined
      trackedSurface.current = point
      trackedBody.current = point.body
      controls.maxDistance = maxSystemDistance
      controls.minDistance = minDistance
      controls.target.copy(target)
      view.fov = 39
      zoomGoal.current = 39
      if (controls.enableDamping && start > 0) {
        // Fly in from the current view, starting no farther than a few body radii away.
        const begin = Math.min(start, Math.max(distance * 3, pose.radius * 5))
        const lift = pose.radius * Math.min(1.2, from.angleTo(direction) * 0.6)
        surfaceFlight.current = { from: from.normalize(), to: direction, start: begin, end: distance, lift, elapsed: 0, minDistance }
        controls.minDistance = Math.min(minDistance, begin)
        view.position.copy(target).addScaledVector(surfaceFlight.current.from, begin)
      } else {
        view.position.copy(target).addScaledVector(direction, distance)
      }
    } else if (!replay && (action === 'wide' || action === 'moon' || action === 'solar' || action === 'system' || action === 'galaxy' || planet || marsMoon || jupiterMoon || saturnMoon || uranusMoon || neptuneMoon || plutoMoon || action.startsWith('inspect-'))) {
      const current = romanPosition.current
      const telescope = additionalTelescopes.find(id => action === `inspect-${id}`) ?? null
      const telescopePosition = telescope ? otherPositions.current[telescope] : null
      if (action === 'inspect-roman' && !current || telescope && !telescopePosition) return
      clearInertia()
      trackedSurface.current = null
      trackedHuygensSite.current = Boolean(command.huygensSite)
      trackedMarsSite.current = command.marsSite ?? null
      trackedInnerPlanetSite.current = command.innerPlanetSite
      trackedBody.current = telescope ?? planet ?? marsMoon ?? jupiterMoon ?? saturnMoon ?? uranusMoon ?? neptuneMoon ?? plutoMoon ?? (action === 'inspect-moon' ? 'moon' : action === 'inspect-sun' ? 'sun' :
        current && (action === 'wide' || action === 'inspect-roman') ? 'roman' : null)
      controls.maxDistance = action === 'galaxy' ? galaxyReach : action === 'system' || action === 'moon' || action === 'inspect-moon' ? maxSystemDistance : maxEarthDistance
      controls.minDistance = marsMoon ? marsMoonRadius(marsMoon) * 1.45 : plutoMoon ? plutoMoonExtent(plutoMoon) * 1.45 : neptuneMoon ? neptuneMoonRadius(neptuneMoon) * 1.45 : uranusMoon ? uranusMoonRadius(uranusMoon) * 1.45 : saturnMoon ? saturnMoonRadius(saturnMoon) * 1.45 : jupiterMoon ? jupiterMoonRadius(jupiterMoon) * 1.45 : planet ? planetExtent(planet) * 1.08 : trackedBody.current === 'roman' ? romanMinDistance :
        trackedBody.current === 'moon' ? moonRadius * 1.08 : trackedBody.current === 'sun' ? sunRadius * 1.08 : 1.2
      if (telescope && telescopePosition) {
        const length = telescopes[telescope].lengthKm / EARTH_RADIUS_KM
        const outward = telescopePosition.clone().normalize()
        const direction = command.modelParts
          ? new Vector3(...(telescope === 'iss' && command.modelParts === 'preview' ? [3.65, 1.4, 1.3] as const : modelGuides[telescope].camera)).normalize()
          : outward.clone().add(new Vector3(0, 0.25, 0)).normalize()
        if (telescope === 'iss' && command.modelParts) {
          if (direction.dot(outward) < 0) direction.negate()
          direction.addScaledVector(outward, 0.55).normalize()
        }
        controls.minDistance = length
        controls.target.copy(telescopePosition)
        view.position.copy(telescopePosition).addScaledVector(direction, closest ? length * 2.8 : length * 4.2)
      } else if (action === 'system' || action === 'galaxy') {
        controls.target.copy(system.current.sun)
        view.position.copy(systemOverview(system.current.sun, view.aspect, 39))
        if (action === 'galaxy') {
          controls.minDistance = galaxyMinDistance
          controls.maxDistance = galaxyReach
        }
      } else if (command.giantPlanetTrack) {
        const target = encounterPosition(command.giantPlanetTrack, system.current)
        const flight = historicalGiantPlanetFlight.current
        if (flight?.follow) {
          const location = encounterTrackPosition(flight.flight.id, flight.elapsed)
          const craft = probeSceneLength(flight.flight.id)
          const offset = location.clone()
          if (offset.lengthSq() === 0) offset.set(0, 1, 0)
          controls.minDistance = craft * 1.4
          controls.target.copy(target).add(location)
          view.position.copy(controls.target).addScaledVector(offset.normalize(), craft * 6)
        } else {
          controls.target.copy(target)
          view.position.copy(encounterTrackFrame(command.giantPlanetTrack, target, view.aspect, view.fov))
        }
      } else if (marsMoon) {
        const target = system.current.marsMoons[marsMoon]
        const direction = system.current.sun.clone().sub(target).normalize()
        controls.target.copy(target)
        view.position.copy(target).addScaledVector(direction, frameBody ? framedDistance(marsMoon, marsMoonRadius(marsMoon)) : marsMoonRadius(marsMoon) * (closest ? 3.2 : 6))
      } else if (uranusMoon) {
        const target = system.current.uranusMoons[uranusMoon]
        const direction = system.current.sun.clone().sub(target).normalize()
        const south = new Vector3(0, -1, 0).applyQuaternion(uranusMoonRotation(uranusMoon, system.current))
        direction.addScaledVector(south, 1.3).normalize()
        controls.target.copy(target)
        view.position.copy(target).addScaledVector(direction, frameBody ? framedDistance(uranusMoon, uranusMoonRadius(uranusMoon)) : uranusMoonRadius(uranusMoon) * (closest ? 3.2 : 6))
      } else if (plutoMoon) {
        const target = system.current.plutoMoons[plutoMoon]
        const direction = plutoMoonOverviewDirection(system.current)
        controls.target.copy(target)
        view.position.copy(target).addScaledVector(direction, frameBody ? framedDistance(plutoMoon, plutoMoonExtent(plutoMoon)) : plutoMoonExtent(plutoMoon) * (closest ? 3.2 : 6))
      } else if (neptuneMoon) {
        const target = system.current.neptuneMoons[neptuneMoon]
        const direction = system.current.sun.clone().sub(target).normalize()
        const south = new Vector3(0, -1, 0).applyQuaternion(neptuneMoonRotation(neptuneMoon, system.current))
        if (neptuneMoon === "triton") direction.addScaledVector(south, 1.1).normalize()
        controls.target.copy(target)
        view.position.copy(target).addScaledVector(direction, frameBody ? framedDistance(neptuneMoon, neptuneMoonRadius(neptuneMoon)) : neptuneMoonRadius(neptuneMoon) * (closest ? 3.2 : 6))
      } else if (saturnMoon) {
        const target = system.current.saturnMoons[saturnMoon]
        const direction = system.current.sun.clone().sub(target).normalize()
        const radius = saturnMoonRadius(saturnMoon)
        if (command.huygensSite && saturnMoon === "titan") {
          const offset = huygensSiteOffset(system.current)
          controls.minDistance = radius * 0.035
          controls.target.copy(target).add(offset)
          view.position.copy(controls.target).addScaledVector(offset.normalize(), radius * 0.5)
        } else {
          controls.target.copy(target)
          view.position.copy(target).addScaledVector(direction, frameBody ? framedDistance(saturnMoon, radius) : radius * (closest ? 3.2 : 6))
        }
      } else if (jupiterMoon) {
        const target = system.current.jupiterMoons[jupiterMoon]
        const direction = system.current.sun.clone().sub(target).normalize()
        controls.target.copy(target)
        view.position.copy(target).addScaledVector(direction, frameBody ? framedDistance(jupiterMoon, jupiterMoonRadius(jupiterMoon)) : jupiterMoonRadius(jupiterMoon) * (closest ? 3.2 : 6))
      } else if (planet === 'mars' && command.marsTrack) {
        const target = system.current.planets.mars.position
        const flight = historicalMarsFlight.current
        if (flight?.follow) {
          const location = marsTrackPosition(flight.flight.id, flight.elapsed)
          controls.minDistance = 0.005
          controls.target.copy(target).add(location)
          view.position.copy(controls.target).addScaledVector(location.normalize(), 0.45)
        } else {
          controls.target.copy(target)
          view.position.copy(marsTrackFrame(command.marsTrack, target, view.aspect, view.fov))
        }
      } else if (planet === 'mercury' && command.mercuryTrack) {
        const target = system.current.planets.mercury.position
        const flight = historicalMercuryFlight.current
        if (flight?.follow) {
          const location = mercuryTrackPosition(flight.flight.id, flight.elapsed)
          controls.minDistance = 0.005
          controls.target.copy(target).add(location)
          view.position.copy(controls.target).addScaledVector(location.normalize(), 0.45)
        } else {
          controls.target.copy(target)
          view.position.copy(mercuryTrackFrame(command.mercuryTrack, target, view.aspect, view.fov))
        }
      } else if (planet === 'venus' && command.venusTrack) {
        const target = system.current.planets.venus.position
        const flight = historicalVenusFlight.current
        if (flight?.follow) {
          const location = venusTrackPosition(flight.flight.id, flight.elapsed)
          controls.minDistance = 0.005
          controls.target.copy(target).add(location)
          view.position.copy(controls.target).addScaledVector(location.normalize(), 0.45)
        } else {
          controls.target.copy(target)
          view.position.copy(venusTrackFrame(command.venusTrack, target, view.aspect, view.fov))
        }
      } else if (planet === 'mars' && command.marsSite) {
        const target = marsSiteVector(command.marsSite, system.current)
        const normal = target.clone().sub(system.current.planets.mars.position).normalize()
        controls.minDistance = 0.001
        controls.target.copy(target)
        view.position.copy(target).addScaledVector(normal, command.showTraverse ? 0.023 : 0.04)
      } else if (command.innerPlanetSite && planet === command.innerPlanetSite.body) {
        const { body, coordinates } = command.innerPlanetSite
        const offset = innerPlanetSiteOffset(body, coordinates, system.current)
        controls.minDistance = 0.001
        controls.target.copy(system.current.planets[body].position).add(offset)
        view.position.copy(controls.target).addScaledVector(offset.normalize(), planetExtent(body) * 0.5)
      } else if (planet) {
        const target = system.current.planets[planet].position
        const direction = system.current.sun.clone().sub(target).normalize().applyAxisAngle(new Vector3(0, 1, 0), 0.5)
        direction.y += 0.15
        controls.target.copy(target)
        if (command.frameRings && (isRingPlanet(planet) || planet === 'saturn')) {
          const pole = new Vector3(0, 1, 0).applyQuaternion(system.current.planets[planet].rotation)
          const side = direction.dot(pole) < 0 ? -1 : 1
          direction.projectOnPlane(pole)
          if (direction.lengthSq() < 1e-8) direction.set(1, 0, 0).applyQuaternion(system.current.planets[planet].rotation)
          direction.normalize().addScaledVector(pole, side * 0.55).normalize()
          const verticalHalf = MathUtils.degToRad(view.fov / 2)
          const halfAngle = Math.min(verticalHalf, Math.atan(Math.tan(verticalHalf) * view.aspect))
          const outer = planet === 'saturn' ? planetExtent('saturn') : ringOuterRadiusKm(planet) / EARTH_RADIUS_KM
          const distance = outer * 1.12 / Math.sin(halfAngle)
          view.position.copy(target).addScaledVector(direction, distance)
        } else if (planet === 'pluto' && !closest) {
          const pole = new Vector3(0, 1, 0).applyQuaternion(system.current.planets.pluto.rotation)
          const side = direction.dot(pole) < 0 ? -1 : 1
          direction.normalize().addScaledVector(pole, side * 0.65).normalize()
          view.position.copy(target).addScaledVector(direction, plutoFrameDistance(view.aspect, view.fov))
        } else {
          const radius = planetRadius(planet)
          let extent = planetExtent(planet)
          if (command.frameRings && isRingPlanet(planet)) extent = Math.max(extent, ringOuterRadiusKm(planet) / EARTH_RADIUS_KM)
          const distance = frameBody ? framedDistance(planet, radius, extent)
            : closest ? controls.minDistance
            : planet === 'jupiter' ? jupiterFrameDistance()
            : planet === 'saturn' ? saturnFrameDistance()
            : planet === "uranus" ? uranusFrameDistance()
            : planet === "neptune" ? neptuneFrameDistance()
            : planetExtent(planet) * 4.15
          view.position.copy(target).add(direction.setLength(distance))
        }
      } else if (action === 'inspect-moon' || action === 'inspect-sun') {
        const isMoon = action === 'inspect-moon'
        const target = isMoon ? system.current.moon : system.current.sun
        const direction = isMoon ? system.current.sun.clone().sub(target) : target.clone().negate()
        direction.normalize().applyAxisAngle(new Vector3(0, 1, 0), 0.45)
        controls.target.copy(target)
        view.position.copy(target).add(direction.setLength(frameBody && isMoon ? framedDistance('moon', moonRadius) : closest ? controls.minDistance : (isMoon ? moonRadius : sunRadius) * 4.5))
      } else if (action === 'inspect-roman' && current) {
        const sunward = command.modelParts
          ? new Vector3(...modelGuides.roman.camera).applyAxisAngle(new Vector3(0, 0, 1), Math.PI / 2)
          : system.current.sun.clone().sub(current).normalize().applyAxisAngle(new Vector3(0, 1, 0), 0.65).add(new Vector3(0, 0.24, 0))
        controls.target.copy(current)
        view.position.copy(current).add(sunward.setLength(closest && !command.modelParts ? controls.minDistance : romanCloseDistance))
      } else {
        const overview = action === 'wide' ? romanOverview(view.aspect, 39, current) : frameBodies(
          [earthCenter, action === 'moon' ? system.current.moon : system.current.sun], view.aspect, 39, action === 'moon' ? 1 : sunRadius,
        )
        controls.target.copy(overview.target)
        view.position.copy(overview.camera)
      }
    } else if (action === 'reset') {
      clearInertia()
      if (!replay) {
        trackedBody.current = null
        controls.minDistance = 1.2
        controls.maxDistance = maxEarthDistance
        controls.target.set(0, 0, 0)
      } else {
        controls.target.copy(origin ?? earthCenter)
      }
      view.position.copy(destination ?? earthHome(system.current.sun))
      if (frameBody && !replay) view.position.setLength(framedDistance('earth', 1))
      else if (closest && !replay) view.position.setLength(controls.minDistance)
      view.fov = replay ? initialFov : 39
      zoomGoal.current = view.fov
    } else if (action === 'galaxy-distance' && galaxyVoyage && command.voyageAu != null) {
      const distance = MathUtils.clamp(command.voyageAu * au, controls.minDistance, controls.maxDistance)
      if (command.voyageAu > 20_000 * LY_AU) {
        controls.target.copy(galaxyLookTarget(system.current.sun))
        view.position.copy(galaxyOverview(system.current.sun, distance))
      } else {
        controls.target.copy(system.current.sun)
        view.position.copy(position.setLength(distance)).add(controls.target)
      }
    } else if (action === 'zoom-in' || action === 'zoom-out') {
      if (skySurvey.current || (replay && !surfaceDistanceZoom)) {
        const factor = action === 'zoom-in' ? 1 / 1.12 : 1.12
        zoomGoal.current = MathUtils.clamp(zoomGoal.current * factor, skySurvey.current ? 1 : minReplayFov, skySurvey.current ? 125 : replayZoomLimit)
      } else {
        const farVoyage = galaxyVoyage && position.length() > 2e7
        const factor = action === 'zoom-in' ? (farVoyage ? 0.48 : 0.77) : (farVoyage ? 2.15 : 1.3)
        view.position.copy(position.setLength(MathUtils.clamp(position.length() * factor, controls.minDistance, controls.maxDistance))).add(controls.target)
      }
    } else if (sizeCompareActive.current && (action === 'left' || action === 'right' || action === 'up' || action === 'down')) {
      const pan = sizeComparePan.current
      const step = Math.max(0.05, view.position.distanceTo(controls.target) * 0.12)
      const dx = action === 'left' ? -step : action === 'right' ? step : 0
      const dy = action === 'up' ? step : action === 'down' ? -step : 0
      const nextX = MathUtils.clamp(controls.target.x + dx, pan.minX, pan.maxX)
      const nextY = MathUtils.clamp(controls.target.y + dy, pan.minY, pan.maxY)
      view.position.x += nextX - controls.target.x
      view.position.y += nextY - controls.target.y
      controls.target.x = nextX
      controls.target.y = nextY
    } else {
      offset.setFromVector3(position)
      const step = MathUtils.degToRad(view.fov / (replay ? -14 : 9))
      if (action === 'left' || action === 'right') offset.theta += action === 'left' ? step : -step
      if (action === 'up' || action === 'down') offset.phi += action === 'up' ? step : -step
      offset.makeSafe()
      view.position.setFromSpherical(offset).add(controls.target)
    }
    view.updateProjectionMatrix()
    controls.update()
  }, [command, controls, destination, offset, origin, position, replay, surfaceDistanceZoom, slewing, view, clearInertia, initialFov, replayZoomLimit, smallBodyReady, craftFrameReady])

  // The Oort cloud reaches about 100,000 AU. While it is drawn, let the view pull back that far (and zoom faster out there),
  // then go back to the limit the current view set. The galaxy voyage goes farther still, out to the Milky Way.
  const reach = useRef<number | null>(null)
  useEffect(() => {
    if ((!extendedReach && !galaxyVoyage) || replay) return
    return () => {
      if (reach.current !== null && (controls.maxDistance === oortReach || controls.maxDistance === galaxyReach)) {
        controls.maxDistance = reach.current
      }
      reach.current = null
      controls.zoomSpeed = 1
      view.far = sceneFar
      view.updateProjectionMatrix()
    }
  }, [controls, extendedReach, galaxyVoyage, replay, view])

  useFrame((_, dt) => {
    if (galaxyVoyage && !replay) {
      if (controls.maxDistance < galaxyReach) {
        reach.current = controls.maxDistance
        controls.maxDistance = galaxyReach
      }
      controls.minDistance = Math.min(controls.minDistance, galaxyMinDistance)
      const distance = view.position.distanceTo(controls.target)
      controls.zoomSpeed = distance > 2e11 ? 8 : distance > 2e7 ? 4 : 1
      const far = galaxyFar
      const near = Math.max(0.002, distance * 0.00008)
      if (view.far !== far || view.near !== near) {
        view.far = far
        view.near = near
        view.updateProjectionMatrix()
      }
    } else if (extendedReach && !replay) {
      if (controls.maxDistance < oortReach) {
        reach.current = controls.maxDistance
        controls.maxDistance = oortReach
      }
      controls.zoomSpeed = view.position.distanceTo(controls.target) > 2e7 ? 4 : 1
    }
    if (!slewing) {
      if (skySurvey.current) {
        view.fov = controls.enableDamping ? MathUtils.damp(view.fov, zoomGoal.current, 18, dt) : zoomGoal.current
        view.updateProjectionMatrix()
        if (skyEventSurvey.current) controls.rotateSpeed = earthDragSpeed * Math.min(1, view.fov / 24)
      }
      if (replay) {
        if (!surfaceDistanceZoom) {
          view.fov = controls.enableDamping ? MathUtils.damp(view.fov, zoomGoal.current, 18, dt) : zoomGoal.current
        }
        controls.rotateSpeed = replayDragSpeed(view.fov)
        const distance = view.position.distanceTo(controls.target)
        const replayNear = Math.min(0.002, Math.max(Math.min(orbitRadius, distance) * 0.06, 1e-7))
        if (view.near !== replayNear) view.near = replayNear
        view.updateProjectionMatrix()
      }
      const tracked = trackedBody.current
      const launch = launchReplay.current
      if (tracked === 'roadster-launch' && launch) {
        if (launch.follow && launch.progress !== launchFrame.current) {
          // Move with the rocket without replacing the viewer's angle, zoom or pan.
          trackingOffset.copy(earthLaunchPosition(launch.progress)).sub(earthLaunchPosition(launchFrame.current))
          controls.target.add(trackingOffset)
          view.position.add(trackingOffset)
          launchFrame.current = launch.progress
        }
        controls.zoomSpeed = 1.6
        if (view.near !== 0.001) {
          view.near = 0.001
          view.updateProjectionMatrix()
        }
        controls.update(dt)
        return
      }
      const history = historicalView.current
      const following = !replay && isPlayable(history) && history.follow
      const trackedTelescope = additionalTelescopes.find(id => id === tracked)
      const telescopeTracked = tracked === 'roadster' || tracked === 'roman' || trackedTelescope !== undefined
      const marsReplay = historicalMarsFlight.current
      const marsTracking = tracked === 'mars' && marsReplay?.follow
      const mercuryReplay = historicalMercuryFlight.current
      const mercuryTracking = tracked === 'mercury' && mercuryReplay?.follow
      const venusReplay = historicalVenusFlight.current
      const venusTracking = tracked === 'venus' && venusReplay?.follow
      const giantPlanetReplay = historicalGiantPlanetFlight.current
      const giantPlanetTracking = giantPlanetReplay?.follow && tracked === encounterCenter(giantPlanetReplay.flight.id)
      const voyagerTracking = tracked === 'voyager-1' || tracked === 'voyager-2' || tracked === 'parker' || tracked === 'solar-orbiter' || tracked === 'europa-clipper' || tracked === 'juice' || tracked === 'small-body'
      const surfaceSite = trackedInnerPlanetSite.current
      const feature = trackedSurface.current && tracked === trackedSurface.current.body ? trackedSurface.current : null
      const surfaceTarget = feature ? surfacePosition(feature, system.current)
        : surfaceSite && tracked === surfaceSite.body
        ? innerPlanetSiteOffset(surfaceSite.body, surfaceSite.coordinates, system.current).add(system.current.planets[surfaceSite.body].position)
        : null
      const target = feature ? surfaceTarget : marsTracking ? marsTrackPosition(marsReplay.flight.id, marsReplay.elapsed).add(system.current.planets.mars.position)
        : mercuryTracking ? mercuryTrackPosition(mercuryReplay.flight.id, mercuryReplay.elapsed).add(system.current.planets.mercury.position)
        : venusTracking ? venusTrackPosition(venusReplay.flight.id, venusReplay.elapsed).add(system.current.planets.venus.position)
        : giantPlanetTracking ? encounterTrackPosition(giantPlanetReplay.flight.id, giantPlanetReplay.elapsed).add(encounterPosition(giantPlanetReplay.flight.id, system.current))
        : following ? spacecraftPosition(history, system.current) : tracked === 'roman' ? romanPosition.current :
        tracked === 'roadster' ? roadsterTarget.current : tracked === 'voyager-1' || tracked === 'voyager-2' ? voyagerTargets.current[tracked] : tracked === 'parker' || tracked === 'solar-orbiter' ? solarProbeTargets.current[tracked] : tracked === 'europa-clipper' || tracked === 'juice' ? jupiterCruiseTargets.current[tracked] : tracked === 'small-body' ? smallBodyFocusPosition() : trackedTelescope ? otherPositions.current[trackedTelescope] : tracked === 'moon' || tracked === 'sun'
          ? system.current[tracked] : tracked && isMarsMoonId(tracked) ? system.current.marsMoons[tracked]
            : tracked === "titan" && trackedHuygensSite.current ? huygensSiteOffset(system.current).add(system.current.saturnMoons.titan)
            : tracked && isPlutoMoonId(tracked) ? system.current.plutoMoons[tracked]
            : tracked && isNeptuneMoonId(tracked) ? system.current.neptuneMoons[tracked]
            : tracked && isUranusMoonId(tracked) ? system.current.uranusMoons[tracked]
            : tracked && isSaturnMoonId(tracked) ? system.current.saturnMoons[tracked]
            : tracked && isJupiterMoonId(tracked) ? system.current.jupiterMoons[tracked]
            : tracked === 'mars' && trackedMarsSite.current ? marsSiteVector(trackedMarsSite.current, system.current)
              : surfaceTarget ?? (tracked && isPlanetId(tracked) ? system.current.planets[tracked].position : null)
      if (target) {
        trackingOffset.copy(target).sub(controls.target)
        view.position.add(trackingOffset)
        controls.target.copy(target)
      } else if (craftInspectActive.current) {
        // Keep the floating Inspect pivot fixed — do not fall through to Earth home.
        trackedBody.current = 'craft-inspect'
        if (controls.target.distanceToSquared(craftInspectOffset) > 1e-6) {
          const shift = craftInspectOffset.clone().sub(controls.target)
          controls.target.copy(craftInspectOffset)
          view.position.add(shift)
        }
        controls.minDistance = Math.min(controls.minDistance, CRAFT_INSPECT_SIZE * 0.04)
        controls.maxDistance = Math.max(controls.maxDistance, CRAFT_INSPECT_SIZE * 40)
      } else if (sizeCompareActive.current) {
        trackedBody.current = 'size-compare'
      } else if (trackedBody.current === 'craft-inspect' || trackedBody.current === 'size-compare') {
        trackedBody.current = null
      } else if (trackedBody.current) {
        trackedBody.current = null
        controls.minDistance = 1.2
        controls.target.copy(earthCenter)
        view.position.copy(earthHome(system.current.sun))
      }
      const flight = surfaceFlight.current
      if (flight && feature) {
        flight.elapsed += Math.min(dt, 0.05)
        const progress = Math.min(flight.elapsed / 1.4, 1)
        const ease = progress * progress * (3 - 2 * progress)
        const turn = new Quaternion().setFromUnitVectors(flight.from, flight.to)
        const heading = flight.from.clone().applyQuaternion(new Quaternion().slerp(turn, ease))
        const reach = MathUtils.lerp(flight.start, flight.end, ease) + flight.lift * Math.sin(Math.PI * ease)
        view.position.copy(controls.target).addScaledVector(heading, reach)
        // Keep the camera above the ground while it swings around the body.
        const pose = bodyScenePose(feature.body, system.current)!
        const radial = view.position.clone().sub(pose.position)
        const floor = pose.radius * 1.05
        if (radial.length() < floor) view.position.copy(pose.position).add(radial.setLength(floor))
        if (progress === 1) {
          controls.minDistance = flight.minDistance
          surfaceFlight.current = null
        }
      } else if (flight) {
        surfaceFlight.current = null
      }
      const distance = view.position.distanceTo(controls.target)
      const craftInspecting = tracked === 'craft-inspect' || craftInspectActive.current
      const comparingSizes = tracked === 'size-compare' || sizeCompareActive.current
      controls.zoomSpeed = craftInspecting ? (distance > CRAFT_INSPECT_SIZE * 1.2 ? 2.4 : 1.15)
        : comparingSizes ? (distance > 20 ? 3.2 : distance > 1 ? 2.2 : 1.35)
        : telescopeTracked || giantPlanetTracking || voyagerTracking ? (distance > 0.02 ? 5 : 1.75) : 1.6
      const craftRadius = craftInspecting ? CRAFT_INSPECT_SIZE * 0.6
        : tracked === 'voyager-1' || tracked === 'voyager-2' ? voyagerSceneLength * 0.6
        : tracked === 'parker' || tracked === 'solar-orbiter' ? solarProbeSceneLength(tracked) * 0.6
        : tracked === 'europa-clipper' || tracked === 'juice' ? jupiterCruiseSceneLength(tracked) * 0.6
        : 0
      const closeModel = craftRadius > 0 || telescopeTracked
      const near = galaxyVoyage
        ? Math.max(0.002, distance * 0.00008)
        : closeModel
        ? modelNearPlane(distance, craftRadius || distance * 0.35)
        : following || surfaceTarget || giantPlanetTracking || voyagerTracking || comparingSizes || tracked && (isMarsMoonId(tracked) || isJupiterMoonId(tracked) || isSaturnMoonId(tracked) || isUranusMoonId(tracked) || isNeptuneMoonId(tracked) || isPlutoMoonId(tracked)) || tracked === 'mars' && trackedMarsSite.current
          ? Math.min(0.002, Math.max(distance * (comparingSizes ? 0.08 : 0.08), comparingSizes ? 1e-8 : 1e-7))
          : 0.002
      if (view.near !== near) {
        view.near = near
        view.updateProjectionMatrix()
      }
      controls.update(dt)
      // Soft-clamp the size-compare look target inside a roomy box around the lineup.
      if (sizeCompareActive.current) {
        const pan = sizeComparePan.current
        const nextX = MathUtils.clamp(controls.target.x, pan.minX, pan.maxX)
        const nextY = MathUtils.clamp(controls.target.y, pan.minY, pan.maxY)
        const nextZ = MathUtils.clamp(controls.target.z, pan.minZ, pan.maxZ)
        const shiftX = nextX - controls.target.x
        const shiftY = nextY - controls.target.y
        const shiftZ = nextZ - controls.target.z
        if (shiftX !== 0 || shiftY !== 0 || shiftZ !== 0) {
          controls.target.x = nextX
          controls.target.y = nextY
          controls.target.z = nextZ
          view.position.x += shiftX
          view.position.y += shiftY
          view.position.z += shiftZ
        }
      }
      return
    }
    if (arrived.current || !destination) return
    elapsed.current += Math.min(dt, 0.05)
    const progress = Math.min(elapsed.current / duration, 1)
    const ease = progress * progress * (3 - 2 * progress)
    view.position.copy(fromPosition.current).lerp(destination, ease)
    view.quaternion.copy(fromRotation.current).slerp(toRotation.current, ease)
    view.fov = MathUtils.lerp(39, initialFov, ease)
    view.updateProjectionMatrix()
    if (progress === 1) {
      arrived.current = true
      onArrive()
    }
  }, -1)

  return null
}

function MilkyWay({ opacity = 1 }: { opacity?: number }) {
  const map = useLoader(TextureLoader, import.meta.env.BASE_URL + 'milky-way-4k.webp')
  const uniforms = useMemo(() => ({ skyMap: { value: map }, skyOpacity: { value: 1 } }), [map])
  const fading = opacity < 0.999

  useLayoutEffect(() => {
    map.wrapS = RepeatWrapping
    map.colorSpace = SRGBColorSpace
    map.needsUpdate = true
  }, [map])
  useLayoutEffect(() => {
    uniforms.skyOpacity.value = opacity
  }, [opacity, uniforms])

  return (
    <mesh frustumCulled={false} renderOrder={-10} visible={opacity > 0.02}>
      <sphereGeometry args={[800, 32, 16]} />
      <shaderMaterial
        key={fading ? 'sky-fade' : 'sky-solid'}
        uniforms={uniforms} side={BackSide} toneMapped={false} depthTest={false} depthWrite={false} transparent={fading}
        vertexShader={`
          varying vec3 skyDirection;
          void main() {
            skyDirection = position;
            // Use the camera's rotation only. The sky has no scene-scale parallax.
            gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
          }
        `}
        fragmentShader={`
          uniform sampler2D skyMap;
          uniform float skyOpacity;
          varying vec3 skyDirection;
          void main() {
            vec3 direction = normalize(skyDirection);
            // Invert the scene's equatorial basis. NASA centers RA 0 and RA increases left.
            float ra = atan(-direction.z, direction.x);
            float dec = atan(direction.y, length(direction.xz));
            vec2 uv = vec2(0.5 - ra / 6.28318530718, 0.5 + dec / 3.14159265359);
            // Keep mipmap derivatives continuous across the RA 180-degree seam.
            vec2 dx = dFdx(uv);
            vec2 dy = dFdy(uv);
            dx.x -= round(dx.x);
            dy.x -= round(dy.x);
            gl_FragColor = textureGrad(skyMap, uv, dx, dy);
            gl_FragColor.a *= skyOpacity;
            #include <colorspace_fragment>
          }
        `}
      />
    </mesh>
  )
}
function ObservationImage({ observation, origin, geometry, selectedVisit, opacity, onFrame }: {
  observation: Observation; origin: Vector3; geometry: ReturnType<typeof imagePlane>; selectedVisit: Visit | null; opacity: number; onFrame: () => void
}) {
  const map = useLoader(TextureLoader, observation.image)
  map.colorSpace = SRGBColorSpace
  const outline = useMemo(() => new LineLoop(
    new BufferGeometry().setFromPoints(geometry.corners),
    new LineBasicMaterial({ color: '#ffffff', toneMapped: false }),
  ), [geometry])
  useEffect(() => () => {
    outline.geometry.dispose()
    outline.material.dispose()
  }, [outline])
  const center = selectedVisit ? skyDirection(selectedVisit.ra, selectedVisit.dec).multiplyScalar(28) : null
  return (
    <group position={origin}>
      <primitive object={outline} scale={0.9998} />
      <mesh geometry={geometry.plane} onClick={onFrame}>
        <meshBasicMaterial map={map} side={DoubleSide} toneMapped={false} transparent={opacity < 0.999} opacity={opacity} depthWrite={opacity >= 0.999} />
      </mesh>
      {selectedVisit && observation.telescope === 'roman' && <VisitFootprints observationId={observation.id} visit={selectedVisit} />}
      {center && (
        <mesh position={center} quaternion={new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), center.clone().normalize().negate())} renderOrder={1}>
          <ringGeometry args={[0.018, 0.026, 32]} />
          <meshBasicMaterial color="#ecbcff" side={DoubleSide} depthTest={false} />
        </mesh>
      )}
    </group>
  )
}

function IssPhotoFrame({ capture, observer, target, onFrame }: {
  capture: IssCapture; observer: Vector3; target: Vector3; onFrame: () => void
}) {
  const image = useLoader(TextureLoader, import.meta.env.BASE_URL + capture.file)
  image.colorSpace = SRGBColorSpace
  const frame = useMemo(() => {
    // Camera roll and the exact footprint are unavailable. Place the photo in a
    // viewing frame along the published sightline, clear of the textured globe.
    const object = new Object3D()
    object.position.copy(observer).lerp(target, 0.47)
    object.lookAt(observer)
    const width = observer.distanceTo(object.position) * 0.72
    const height = width / capture.aspect
    const geometry = new BufferGeometry().setFromPoints([
      new Vector3(-width / 2, -height / 2, 0), new Vector3(width / 2, -height / 2, 0),
      new Vector3(width / 2, height / 2, 0), new Vector3(-width / 2, height / 2, 0),
    ])
    return { object, width, height, geometry }
  }, [observer, target, capture.aspect])
  useEffect(() => () => frame.geometry.dispose(), [frame])
  return <group position={frame.object.position} quaternion={frame.object.quaternion}>
    <mesh onClick={onFrame}>
      <planeGeometry args={[frame.width, frame.height]} />
      <meshBasicMaterial map={image} side={DoubleSide} toneMapped={false} />
    </mesh>
    <lineLoop geometry={frame.geometry}>
      <lineBasicMaterial color="white" depthWrite={false} />
    </lineLoop>
  </group>
}

function IssCaptureLocation({ observer, target }: CaptureLocation) {
  const geometry = useMemo(() => new BufferGeometry().setFromPoints([observer, target]), [observer, target])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <>
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={sceneColors.iss} transparent opacity={0.85} />
    </lineSegments>
    <mesh position={observer}>
      <sphereGeometry args={[0.0025, 12, 12]} />
      <meshBasicMaterial color={sceneColors.iss} />
    </mesh>
    <mesh position={target}>
      <sphereGeometry args={[0.0025, 12, 12]} />
      <meshBasicMaterial color="white" />
    </mesh>
  </>
}

export default function SpaceView({ observation, observationPosition, observationOpacity, otherTelescopes, issOrbit, issPreview, renderPaused, modelParts, telescopeMarkers, trackedTelescope, earthPhotoPosition, issCapture, showIssCaptureLocation, lunarPhoto, earthObservationPhoto, mercuryPhoto, venusPhoto, marsPhoto, jupiterPhoto, saturnPhoto, uranusPhoto, neptunePhoto, plutoPhoto, galileoEntryAnchors, cassiniEntryAnchors, selectedVisit, currentRoman, trackRoman, showTelescopeOrbits, showIssOrbit, showPlanetOrbits, showDwarfOrbits, dwarfMarkers, showConstellations, highlightedConstellation, onSelectConstellation, showExoplanets, exoplanetGroups, highlightedExoplanet, onSelectExoplanet, showSkyEvents, skyEventGroups, skyEvent, onSelectSkyEvent, surfaceLabels, showL2Region, poleFieldBody, earthMoonActive, hideMoonOrbits, roadsterPosition, roadsterMarker, showRoadsterOrbit, inspectRoadster, voyagerPositions, voyagerMarkers, showVoyagerPath, inspectVoyager, solarProbes, jupiterCruises, smallBody, beltData, showBelt, inspectedCraft, sizeCompare, sizeCompareLabels, voyagerPhotoAnchors, selectedVoyagerPhoto, earthLaunch, romanMarker, l2Marker, bodyMarkers, planetMarkers, date, bodies, lunarHistory, moonMission, marsOverlay, marsActive, jupiterActive, ringPlanet, saturnRings, showSaturnShepherds, showUranusRingMoons, showNeptuneArcs, showAllJupiterMoons, marsFlight, mercuryFlight, venusFlight, giantPlanetFlight, reportSceneLoading, flashlight, focusMarker, marsMoonMarkers, huygensSiteAnchors, saturnMoonMarkers, saturnActive, saturnMoon, showAllSaturnMoons, uranusMoonMarkers, uranusActive, uranusMoon, showAllUranusMoons, neptuneMoonMarkers, neptuneActive, neptuneMoon, showAllNeptuneMoons, plutoMoonMarkers, plutoActive, jupiterMoonMarkers, overviewScale, overviewAnchor, siteAnchors, marsSiteAnchors, innerPlanetSiteAnchors, slewing, command, onArrive, onFrame, galaxyVoyage, onVoyageDistance }: Props) {
  const flashlightUniform = useMemo(() => ({ value: 0 }), [])
  useLayoutEffect(() => { flashlightUniform.value = Number(flashlight) }, [flashlight, flashlightUniform])
  const [voyageAu, setVoyageAu] = useState(50)
  const reportVoyageDistance = useMemo(() => (distanceAu: number) => {
    setVoyageAu(distanceAu)
    onVoyageDistance(distanceAu)
  }, [onVoyageDistance])
  const skyOpacity = galaxyVoyage ? 1 - fadeBetween(voyageAu, 1.8 * LY_AU, 18 * LY_AU) : 1
  const [romanModelReady, setRomanModelReady] = useState(false)
  const [modelReady, updateModelReady] = useState<Partial<Record<AdditionalTelescope, boolean>>>({})
  const setModelReady = useMemo(() => Object.fromEntries(additionalTelescopes.map(id => [
    id, (ready: boolean) => updateModelReady(previous => previous[id] === ready ? previous : { ...previous, [id]: ready }),
  ])) as Record<AdditionalTelescope, (ready: boolean) => void>, [])
  const other = useMemo(() => Object.fromEntries(additionalTelescopes.map(id => {
    const position = otherTelescopes[id]
    return [id, position ? geocentricScenePosition(position) : null]
  })) as Record<AdditionalTelescope, Vector3 | null>, [otherTelescopes])
  const telescopeModel = trackedTelescope ? other[trackedTelescope] : null
  const roman = useMemo(() => currentRoman ? geocentricScenePosition(currentRoman) : null, [currentRoman])
  const geometry = useMemo(() => observation ? imagePlane(observation.wcs, 30) : null, [observation])
  useEffect(() => () => geometry?.plane.dispose(), [geometry])
  const skyOnly = Boolean(observation && !observationPosition)
  const origin = useMemo(() => {
    if (!observation) return null
    if (observationPosition) return geocentricScenePosition(observationPosition)
    const aim = selectedVisit ? skyDirection(selectedVisit.ra, selectedVisit.dec) : imageCenter(observation.wcs)
    return aim.multiplyScalar(2.5)
  }, [observation, observationPosition, selectedVisit])
  const imageFov = observation && geometry
    ? Math.max(0.0002, MathUtils.radToDeg(Math.max(...geometry.corners.map(corner => geometry.aim.angleTo(corner)))) * 2.5)
    : skyFov
  const epic = useMemo(() => earthPhotoPosition ? geocentricScenePosition(earthPhotoPosition) : null, [earthPhotoPosition])
  const lunar = useMemo(() => lunarPhoto ? lunarReplayGeometry(lunarPhoto, bodies) : null, [lunarPhoto, bodies])
  const earthObservation = useMemo(() => earthObservationPhoto ? surfaceReplayGeometry(
    earthObservationPhoto,
    earthCenter,
    bodies.earthRotation,
    1,
  ) : null, [earthObservationPhoto, bodies])
  const mercury = useMemo(() => mercuryPhoto ? surfaceReplayGeometry(
    mercuryPhoto,
    bodies.planets.mercury.position,
    bodies.planets.mercury.rotation,
    planetRadius('mercury'),
  ) : null, [mercuryPhoto, bodies])
  const venus = useMemo(() => venusPhoto ? surfaceReplayGeometry(
    venusPhoto,
    bodies.planets.venus.position,
    bodies.planets.venus.rotation,
    planetRadius('venus'),
  ) : null, [venusPhoto, bodies])
  const mars = useMemo(() => marsPhoto ? surfaceReplayGeometry(
    marsPhoto,
    bodies.planets.mars.position,
    bodies.planets.mars.rotation,
    planetRadius('mars'),
  ) : null, [marsPhoto, bodies])
  const jupiterFrame = useMemo(() => {
    if (!jupiterPhoto) return null
    const body = jupiterPhoto.body
    return body === 'europa'
      ? surfaceReplayGeometry(jupiterPhoto, bodies.jupiterMoons.europa, jupiterMoonRotation('europa', bodies), jupiterMoonRadius('europa'))
      : surfaceReplayGeometry(jupiterPhoto, bodies.planets.jupiter.position, bodies.planets.jupiter.rotation, planetRadius('jupiter'))
  }, [jupiterPhoto, bodies])
  const saturnFrame = useMemo(() => {
    if (!saturnPhoto) return null
    const body = saturnPhoto.body
    if (body === 'enceladus' || body === 'titan') {
      return surfaceReplayGeometry(saturnPhoto, bodies.saturnMoons[body], saturnMoonRotation(body, bodies), saturnMoonRadius(body))
    }
    return surfaceReplayGeometry(saturnPhoto, bodies.planets.saturn.position, bodies.planets.saturn.rotation, planetRadius('saturn'))
  }, [saturnPhoto, bodies])
  const uranusFrame = useMemo(() => {
    if (!uranusPhoto) return null
    const body = uranusPhoto.body
    if (body === 'miranda') {
      return surfaceReplayGeometry(uranusPhoto, bodies.uranusMoons.miranda, uranusMoonRotation('miranda', bodies), uranusMoonRadius('miranda'))
    }
    return surfaceReplayGeometry(uranusPhoto, bodies.planets.uranus.position, bodies.planets.uranus.rotation, planetRadius('uranus'))
  }, [uranusPhoto, bodies])
  const neptuneFrame = useMemo(() => {
    if (!neptunePhoto) return null
    const body = neptunePhoto.body
    if (body === 'triton') {
      return surfaceReplayGeometry(neptunePhoto, bodies.neptuneMoons.triton, neptuneMoonRotation('triton', bodies), neptuneMoonRadius('triton'))
    }
    return surfaceReplayGeometry(neptunePhoto, bodies.planets.neptune.position, bodies.planets.neptune.rotation, planetRadius('neptune'))
  }, [neptunePhoto, bodies])
  const plutoFrame = useMemo(() => {
    if (!plutoPhoto) return null
    const body = plutoPhoto.body
    if (body === 'charon') {
      return surfaceReplayGeometry(plutoPhoto, bodies.plutoMoons.charon, charonRotation(bodies), plutoMoonRadius('charon'))
    }
    return surfaceReplayGeometry(plutoPhoto, bodies.planets.pluto.position, bodies.planets.pluto.rotation, planetRadius('pluto'))
  }, [plutoPhoto, bodies])
  const galileoEntryOffset = useMemo(() => [
    innerPlanetSiteOffset('jupiter', galileoProbeEntry.coordinates, bodies),
  ], [bodies])
  const cassiniEntryOffset = useMemo(() => [
    innerPlanetSiteOffset('saturn', cassiniFinaleEntry.coordinates, bodies),
  ], [bodies])
  const surface = lunar ?? earthObservation ?? mercury ?? venus ?? mars ?? jupiterFrame ?? saturnFrame ?? uranusFrame ?? neptuneFrame ?? plutoFrame
  const archiveObserver = observation && (observation.reference || skyOnly) ? origin : null
  // Surface photos: Earth ISS pattern — fly to a pulled-back camera, look at the frame, then show it.
  const orbitRadius = surface
    ? surface.cameraPullback
    : archiveObserver ? 0.00002 : radius
  // Let surface-frame viewers dolly out far enough to see the whole planet/moon.
  const maxOrbitRadius = surface
    ? Math.max(surface.cameraPullback * 90, surface.surfaceRadius * 22, 0.45)
    : undefined
  const issTarget = useMemo(() => issCapture ? photographDirection(issCapture, bodies.earthRotation) : null, [issCapture, bodies.earthRotation])
  const captureLocation = useMemo(() => showIssCaptureLocation && epic && issTarget ? { observer: epic, target: issTarget } : null,
    [showIssCaptureLocation, epic, issTarget])
  const aim = useMemo(() => surface?.aim ?? (epic ? issTarget ? issTarget.clone().sub(epic).normalize() : epic.clone().normalize().negate() : selectedVisit ? skyDirection(selectedVisit.ra, selectedVisit.dec) : geometry?.aim ?? null), [surface, epic, issTarget, geometry, selectedVisit])
  // CameraRig target is origin; destination = origin - aim * orbitRadius. For surface, origin is the frame.
  const observer = surface?.observer ?? epic
  const cameraObserver = observer ?? archiveObserver
  const dwarfFocus = smallBody && (smallBodyDwarfIds as readonly string[]).includes(smallBody.mission) ? smallBody.mission : null
  const cameraOrigin = useMemo(() => cameraObserver && aim ? cameraObserver.clone().addScaledVector(aim, orbitRadius) : origin,
    [cameraObserver, aim, orbitRadius, origin])
  const compact = window.matchMedia('(pointer: coarse) and (max-width: 950px)').matches
  return (
    <Canvas
      camera={{ position: [0, 0, 3.75], far: sceneFar, fov: 39 }}
      frameloop={renderPaused ? 'never' : 'always'}
      gl={{ logarithmicDepthBuffer: true }}
      dpr={[1, compact ? 1.25 : 1.65]}
      onCreated={({ gl }) => gl.domElement.setAttribute('aria-hidden', 'true')}
      fallback={<p className="canvas-fallback">3D is unavailable. You can still explore the observation.</p>}
    >
      <FlashlightContext.Provider value={flashlightUniform}>
      <MarkerFocusContext.Provider value={focusMarker}>
      <color attach="background" args={['#070b15']} />
      <Suspense fallback={null}><MilkyWay opacity={skyOpacity} /></Suspense>
      {showConstellations && !sizeCompare && !(galaxyVoyage && voyageAu > 80) && (
        <ConstellationOverlay bodies={bodies} selectedId={highlightedConstellation} onSelect={onSelectConstellation} />
      )}
      {showExoplanets && !sizeCompare && !(galaxyVoyage && voyageAu > 80) && (
        <ExoplanetOverlay bodies={bodies} groups={exoplanetGroups} selectedId={highlightedExoplanet} onSelect={onSelectExoplanet} />
      )}
      {(showSkyEvents || skyEvent) && !sizeCompare && !(galaxyVoyage && voyageAu > 80) && (
        <SkyEventOverlay bodies={bodies} groups={skyEventGroups} showUpcoming={showSkyEvents} selected={skyEvent} onSelect={onSelectSkyEvent} />
      )}
      {sizeCompare ? (
        <SizeCompareOverlay labelAnchors={sizeCompareLabels} reportSceneLoading={reportSceneLoading} />
      ) : (
      <>
      <SolarBodies system={bodies} reportSceneLoading={reportSceneLoading} compact={compact} />
      {overviewScale && <OverviewScaleLine scale={overviewScale} anchor={overviewAnchor} />}
      <MarsObjects system={bodies} overlay={marsOverlay} markers={cameraOrigin ? null : marsMoonMarkers} marsActive={marsActive}
        hideMoonOrbits={hideMoonOrbits} reportSceneLoading={reportSceneLoading} />
      <PlutoObjects system={bodies} markers={cameraOrigin ? null : plutoMoonMarkers} activeSystem={plutoActive}
        hideMoonOrbits={hideMoonOrbits} reportSceneLoading={reportSceneLoading} />
      <NeptuneObjects system={bodies} markers={cameraOrigin ? null : neptuneMoonMarkers} neptuneActive={neptuneActive}
        showAllMoons={showAllNeptuneMoons} showRingMoons={showNeptuneArcs} hideMoonOrbits={hideMoonOrbits} date={date} selected={neptuneMoon} reportSceneLoading={reportSceneLoading} />
      <UranusObjects system={bodies} markers={cameraOrigin ? null : uranusMoonMarkers} uranusActive={uranusActive}
        showAllMoons={showAllUranusMoons} showRingMoons={showUranusRingMoons} hideMoonOrbits={hideMoonOrbits} date={date} selected={uranusMoon} reportSceneLoading={reportSceneLoading} />
      <SaturnObjects system={bodies} markers={cameraOrigin ? null : saturnMoonMarkers} saturnActive={saturnActive}
        showAllMoons={showAllSaturnMoons} showShepherds={showSaturnShepherds} hideMoonOrbits={hideMoonOrbits} date={date} selected={saturnMoon}
        landingAnchors={huygensSiteAnchors} reportSceneLoading={reportSceneLoading} />
      <RingDetails system={bodies} date={date} hideMoonOrbits={hideMoonOrbits} showSaturnShepherds={showSaturnShepherds}
        showUranusRingMoons={showUranusRingMoons} showNeptuneArcs={showNeptuneArcs} />
      {jupiterActive && !cameraOrigin && <LandingSiteProjection anchors={galileoEntryAnchors}
        center={bodies.planets.jupiter.position} radius={planetRadius('jupiter')} sites={galileoEntryOffset} />}
      {saturnActive && !cameraOrigin && <LandingSiteProjection anchors={cassiniEntryAnchors}
        center={bodies.planets.saturn.position} radius={planetRadius('saturn')} sites={cassiniEntryOffset} />}
      <JupiterObjects system={bodies} markers={cameraOrigin ? null : jupiterMoonMarkers} showAllMoons={showAllJupiterMoons}
        hideMoonOrbits={hideMoonOrbits} date={date} jupiterActive={jupiterActive} reportSceneLoading={reportSceneLoading} />
      <PlanetBodies system={bodies} markers={planetMarkers} showMarkers={!cameraOrigin} marsActive={marsActive} compact={compact}
        forceDetailedPlanet={marsPhoto ? 'mars' : venusPhoto ? 'venus' : mercuryPhoto ? 'mercury' : saturnPhoto?.body === 'saturn' ? 'saturn' : uranusPhoto?.body === 'uranus' ? 'uranus' : neptunePhoto?.body === 'neptune' ? 'neptune' : plutoPhoto?.body === 'pluto' ? 'pluto' : null}
        ringPlanet={ringPlanet} saturnRings={saturnRings} reportSceneLoading={reportSceneLoading} />
      {!lunarHistory && !cameraOrigin && (
        <>
          <LunarSiteProjection system={bodies} anchors={siteAnchors} />
          <MarsSiteProjection system={bodies} anchors={marsSiteAnchors} />
          <InnerPlanetSiteProjection body="mercury" system={bodies} anchors={innerPlanetSiteAnchors} />
          <InnerPlanetSiteProjection body="venus" system={bodies} anchors={innerPlanetSiteAnchors} />
          {surfaceLabels && <SurfaceFeatureProjection layer={surfaceLabels} system={bodies} />}
        </>
      )}
      {marsFlight && <MarsFlightOverlay replay={marsFlight} center={bodies.planets.mars.position} />}
      {mercuryFlight && <MercuryFlightOverlay replay={mercuryFlight} center={bodies.planets.mercury.position} />}
      {venusFlight && <VenusFlightOverlay replay={venusFlight} center={bodies.planets.venus.position} />}
      {giantPlanetFlight && <GiantPlanetFlightOverlay replay={giantPlanetFlight} center={encounterPosition(giantPlanetFlight.flight.id, bodies)} />}
      {lunarHistory && <LunarHistoryOverlay view={lunarHistory} system={bodies} />}
      {inspectedCraft && <CraftInspectOverlay craftId={inspectedCraft} />}
      {(showPlanetOrbits || (earthMoonActive && !hideMoonOrbits)) && <NaturalOrbits date={date} system={bodies}
        showPlanets={showPlanetOrbits} showMoon={earthMoonActive && !hideMoonOrbits} />}
      {earthLaunch && <EarthLaunchOverlay progress={earthLaunch.progress} system={bodies} />}
      {!cameraOrigin && !earthLaunch && <Roadster position={roadsterPosition} sun={bodies.sun} epoch={date.getTime()}
        showPath={showRoadsterOrbit} inspect={inspectRoadster} anchor={roadsterMarker} />}
      {!cameraOrigin && !earthLaunch && <VoyagerCraft sun={bodies.sun} positions={voyagerPositions}
        showPath={showVoyagerPath} showModel={inspectVoyager} markers={voyagerMarkers} modelParts={modelParts}
        photoAnchors={voyagerPhotoAnchors} selectedPhoto={selectedVoyagerPhoto} />}
      {!cameraOrigin && !earthLaunch && <SolarProbeCraft sun={bodies.sun} layer={solarProbes} />}
      {!cameraOrigin && !earthLaunch && <JupiterCruiseCraft sun={bodies.sun} layer={jupiterCruises} />}
      {!cameraOrigin && !earthLaunch && smallBody && <SmallBodyLayer sun={bodies.sun} layer={smallBody} />}
      {!cameraOrigin && !earthLaunch && (showDwarfOrbits || dwarfFocus) && <DwarfOrbits sun={bodies.sun} date={date.getTime()} showAll={showDwarfOrbits} focus={dwarfFocus} markers={dwarfMarkers} />}
      {!cameraOrigin && !earthLaunch && (beltData || showBelt.oort) && <AsteroidBelt sun={bodies.sun} date={date.getTime()} data={beltData} show={showBelt} />}
      {galaxyVoyage && !cameraOrigin && !earthLaunch && <GalaxyVoyage bodies={bodies} onDistanceAu={reportVoyageDistance} />}
      <SceneMarker id="earth" position={earthCenter} anchor={bodyMarkers.earth} minDistance={12} fadeWorldSize={1.75} />
      <SceneMarker id="moon" position={bodies.moon} anchor={bodyMarkers.moon} maxDistance={moonMission ? Infinity : 950} fadeWorldSize={moonRadius * 2} />
      <SceneMarker id="sun" position={bodies.sun} anchor={bodyMarkers.sun} fadeWorldSize={sunRadius * 2} />
      {!observation && !observer && showL2Region && !lunarHistory && (
        <L2Region sun={bodies.sun} marker={l2Marker} />
      )}
      {poleFieldBody && !sizeCompare && !galaxyVoyage && (
        <PoleFieldOverlay body={poleFieldBody} system={bodies} date={date} />
      )}
      {!observation && !observer && <RomanOrbit position={currentRoman} showPath={showTelescopeOrbits && !lunarHistory}
        marker={romanMarker} modelReady={romanModelReady} wideLocator={moonMission} />}
      {!observation && !observer && additionalTelescopes.map(id => (
        <TelescopeOrbit key={id} id={id} position={otherTelescopes[id]} date={date}
          showPath={(id === 'iss' ? showIssOrbit : showTelescopeOrbits) && !lunarHistory} issOrbit={issOrbit} modelReady={Boolean(modelReady[id])} marker={telescopeMarkers[id]} />
      ))}
      {trackedTelescope && telescopeModel && <Suspense key={trackedTelescope} fallback={<SceneAssetPending asset={trackedTelescope} report={reportSceneLoading} />}>
        <RomanModel key={trackedTelescope} id={trackedTelescope} issPreview={issPreview} position={telescopeModel}
          onReady={setModelReady[trackedTelescope]} modelParts={modelParts} />
      </Suspense>}
      {trackRoman && roman && <Suspense fallback={<SceneAssetPending asset="roman" report={reportSceneLoading} />}><RomanModel position={roman} onReady={setRomanModelReady} modelParts={modelParts} /></Suspense>}
      {observation && origin && geometry && !slewing && (
        <Suspense fallback={null}>
          <ObservationImage observation={observation} origin={origin} geometry={geometry} selectedVisit={selectedVisit} opacity={observationOpacity} onFrame={onFrame} />
        </Suspense>
      )}
      {lunar && !slewing && <LunarFootprint corners={lunar.corners} center={bodies.moon} />}
      {earthObservation && earthObservationPhoto && !slewing && <Suspense fallback={null}>
        <SurfacePhotoFrame
          file={earthObservationPhoto.file}
          observer={earthObservation.observer}
          target={earthObservation.target}
          framePosition={earthObservation.framePosition}
          frameWidth={earthObservation.frameWidth}
          onFrame={onFrame}
        />
      </Suspense>}
      {mercury && mercuryPhoto && !slewing && <Suspense fallback={null}>
        <SurfacePhotoFrame
          file={mercuryPhoto.file}
          observer={mercury.observer}
          target={mercury.target}
          framePosition={mercury.framePosition}
          frameWidth={mercury.frameWidth}
          onFrame={onFrame}
        />
      </Suspense>}
      {venus && venusPhoto && !slewing && <Suspense fallback={null}>
        <SurfacePhotoFrame
          file={venusPhoto.file}
          observer={venus.observer}
          target={venus.target}
          framePosition={venus.framePosition}
          frameWidth={venus.frameWidth}
          onFrame={onFrame}
        />
      </Suspense>}
      {mars && marsPhoto && !slewing && <Suspense fallback={null}>
        <SurfacePhotoFrame
          file={marsPhoto.file}
          observer={mars.observer}
          target={mars.target}
          framePosition={mars.framePosition}
          frameWidth={mars.frameWidth}
          onFrame={onFrame}
        />
      </Suspense>}
      {jupiterFrame && jupiterPhoto && !slewing && <Suspense fallback={null}>
        <SurfacePhotoFrame file={jupiterPhoto.file} observer={jupiterFrame.craft} target={jupiterFrame.target}
          framePosition={jupiterFrame.framePosition} frameWidth={jupiterFrame.frameWidth} onFrame={onFrame} />
      </Suspense>}
      {saturnFrame && saturnPhoto && !slewing && <Suspense fallback={null}>
        <SurfacePhotoFrame file={saturnPhoto.file} observer={saturnFrame.craft} target={saturnFrame.target}
          framePosition={saturnFrame.framePosition} frameWidth={saturnFrame.frameWidth} onFrame={onFrame} />
      </Suspense>}
      {uranusFrame && uranusPhoto && !slewing && <Suspense fallback={null}>
        <SurfacePhotoFrame file={uranusPhoto.file} observer={uranusFrame.craft} target={uranusFrame.target}
          framePosition={uranusFrame.framePosition} frameWidth={uranusFrame.frameWidth} onFrame={onFrame} />
      </Suspense>}
      {neptuneFrame && neptunePhoto && !slewing && <Suspense fallback={null}>
        <SurfacePhotoFrame file={neptunePhoto.file} observer={neptuneFrame.craft} target={neptuneFrame.target}
          framePosition={neptuneFrame.framePosition} frameWidth={neptuneFrame.frameWidth} onFrame={onFrame} />
      </Suspense>}
      {plutoFrame && plutoPhoto && !slewing && <Suspense fallback={null}>
        <SurfacePhotoFrame file={plutoPhoto.file} observer={plutoFrame.craft} target={plutoFrame.target}
          framePosition={plutoFrame.framePosition} frameWidth={plutoFrame.frameWidth} onFrame={onFrame} />
      </Suspense>}
      {captureLocation && <IssCaptureLocation {...captureLocation} />}
      {issCapture && epic && issTarget && !slewing && !captureLocation && <Suspense fallback={null}>
        <IssPhotoFrame capture={issCapture} observer={epic} target={issTarget} onFrame={onFrame} />
      </Suspense>}
      </>
      )}
      <CameraRig origin={captureLocation ? null : cameraOrigin} aim={aim} captureLocation={captureLocation} bodies={bodies} roman={roman} other={other} roadsterPosition={roadsterPosition} voyagerPositions={voyagerPositions} solarProbes={solarProbes} jupiterCruises={jupiterCruises} smallBody={smallBody} earthLaunch={earthLaunch} inspectedCraft={inspectedCraft} sizeCompare={sizeCompare} fitTelescopeFrame={Boolean(observation && observation.telescope !== 'roman' && (observation.reference || skyOnly))} initialFov={surface?.fov ?? (issCapture ? 52 : epic ? 0.92 : imageFov)} orbitRadius={orbitRadius} maxOrbitRadius={maxOrbitRadius} lunarHistory={lunarHistory} marsFlight={marsFlight} mercuryFlight={mercuryFlight} venusFlight={venusFlight} giantPlanetFlight={giantPlanetFlight} extendedReach={(showBelt.oort || showBelt.scattered || showDwarfOrbits || dwarfFocus === 'sedna') && !cameraOrigin && !earthLaunch} galaxyVoyage={galaxyVoyage && !cameraOrigin && !earthLaunch} slewing={slewing} command={command} onArrive={onArrive} />
      {flashlight && <CameraFlashlight />}
      </MarkerFocusContext.Provider>
      </FlashlightContext.Provider>
    </Canvas>
  )
}


