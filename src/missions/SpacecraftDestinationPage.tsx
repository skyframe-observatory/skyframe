import type { RefObject } from 'react'
import DrawerBack from '../ui/DrawerBack'
import MissionImage from './MissionImage'
import InnerPlanetMissionCatalog from './InnerPlanetMissionCatalog'
import JupiterMissionCatalog from './jupiter/JupiterMissionCatalog'
import SaturnMissionCatalog from './saturn/SaturnMissionCatalog'
import MarsMissionCatalog from './mars/MarsMissionCatalog'
import PlutoMissionCatalog from './pluto/PlutoMissionCatalog'
import { LunarMissionDetails } from './lunar/LunarMissionCatalog'
import { historicalMissionGroups } from './historicalMissionGroups'
import { destinationPageColor, lunarMissionById, spacecraftPage } from './spacecraftDestinations'
import type { BodyId } from './BodyMission'
import type { CraftId } from './craftModels'
import type { GiantPlanetFlight } from './giantPlanetTracks'
import type { InnerPlanetId, InnerPlanetSite } from './innerPlanetMissions'
import type { JupiterPhoto } from './jupiter/jupiterPhotos'
import type { SaturnPhoto } from './saturn/saturnPhotos'
import type { PlutoPhoto } from './pluto/plutoPhotos'
import type { MarsFlight } from './mars/marsTracks'
import type { MarsPhoto } from './mars/marsPhotos'
import type { MarsOverlay } from '../scene/bodies/MarsObjects'
import type { MercuryFlight } from './mercury/mercuryTracks'
import type { MercuryPhoto } from './mercury/mercuryPhotos'
import type { VenusFlight } from './venus/venusTracks'
import type { VenusPhoto } from './venus/venusPhotos'
import type { LunarHistory } from './lunar/LunarHistory'
import type { SmallBodyMissionId } from '../scene/bodies/smallBodyMissions'
import solarPhotos from './solar-photos.json'

const sectionTitle: Record<string, string> = {
  lunar: 'Moon',
  mars: 'Mars',
  jupiter: 'Jupiter',
  saturn: 'Saturn',
  pluto: 'Pluto',
  sun: 'The Sun',
}

export default function SpacecraftDestinationPage({ pageKey, heading, onBack, onOpenPlanet, onOpenSmallBody, onMarsFocus, onMarsFlight, onMarsPhoto, onJupiterFlight, onJupiterPhoto, onGalileoProbeEntry, onSaturnFlight, onSaturnPhoto, onHuygensSite, onCassiniFinaleEntry, onPlutoFlight, onPlutoPhoto, onInnerPlanetSite, onMercuryFlight, onMercuryPhoto, onVenusFlight, onVenusPhoto, onInspectCraft, lunarHistory, onLunarHistory, lunarPlaying, onToggleLunarPlayback }: {
  pageKey: string
  heading: RefObject<HTMLHeadingElement | null>
  onBack: () => void
  onOpenPlanet: (body: BodyId, selection: string) => void
  onOpenSmallBody: (id: SmallBodyMissionId) => void
  onMarsFocus: (overlay: MarsOverlay) => void
  onMarsFlight: (flight: MarsFlight) => void
  onMarsPhoto: (photo: MarsPhoto) => void
  onJupiterFlight: (flight: GiantPlanetFlight) => void
  onJupiterPhoto: (photo: JupiterPhoto) => void
  onGalileoProbeEntry: () => void
  onSaturnFlight: (flight: GiantPlanetFlight) => void
  onSaturnPhoto: (photo: SaturnPhoto) => void
  onHuygensSite: () => void
  onCassiniFinaleEntry: () => void
  onPlutoFlight: (flight: GiantPlanetFlight) => void
  onPlutoPhoto: (photo: PlutoPhoto) => void
  onInnerPlanetSite: (body: InnerPlanetId, site: InnerPlanetSite) => void
  onMercuryFlight: (flight: MercuryFlight) => void
  onMercuryPhoto: (photo: MercuryPhoto) => void
  onVenusFlight: (flight: VenusFlight) => void
  onVenusPhoto: (photo: VenusPhoto) => void
  onInspectCraft: (id: CraftId) => void
  lunarHistory: LunarHistory | null
  onLunarHistory: (view: LunarHistory, refit?: boolean, play?: boolean) => void
  lunarPlaying: boolean
  onToggleLunarPlayback: () => void
}) {
  const page = spacecraftPage(pageKey)
  if (!page) return null
  const lunar = page.sections[0]?.kind === 'lunar' ? lunarMissionById(page.sections[0].id) : null

  return (
    <>
      <DrawerBack>
        <button type="button" className="quiet" onClick={onBack}>← Missions</button>
      </DrawerBack>
      <p className="eyebrow">{page.eyebrow}</p>
      <h1 ref={heading} tabIndex={-1} style={{ color: destinationPageColor(pageKey) }}>{page.name}</h1>
      <p className="destination-links">
        {page.planetLinks.map(link => (
          <button key={link.body + link.selection} type="button" className="quiet" onClick={() => onOpenPlanet(link.body, link.selection)}>
            {link.label}
          </button>
        ))}
        {page.smallBody && (
          <button type="button" className="quiet" onClick={() => onOpenSmallBody(page.smallBody!)}>
            Open the comet and asteroid page
          </button>
        )}
      </p>
      {lunar && (
        <LunarMissionDetails
          mission={lunar}
          history={lunarHistory}
          onView={onLunarHistory}
          onBack={onBack}
          hideBack
          playing={lunarPlaying}
          onTogglePlayback={onToggleLunarPlayback}
          onInspectCraft={onInspectCraft}
        />
      )}
      {page.sections.map(section => {
        if (section.kind === 'lunar') return null
        const title = section.kind === 'inner'
          ? (section.body === 'venus' ? 'Venus' : 'Mercury')
          : section.kind === 'pluto' && section.id === 'arrokoth' ? 'Arrokoth' : sectionTitle[section.kind]
        return (
          <section key={section.kind + ('id' in section ? section.id : section.name) + ('body' in section ? section.body : '')} className="destination-section">
            {page.sections.length > 1 && <h2 className="mission-subheading">{title}</h2>}
            {section.kind === 'mars' && (
              <MarsMissionCatalog solo initialSelection={section.name} onFocus={onMarsFocus} onFlight={onMarsFlight} onMarsPhoto={onMarsPhoto} onInspectCraft={onInspectCraft} />
            )}
            {section.kind === 'jupiter' && (
              <JupiterMissionCatalog solo initialSelection={section.id} onFlight={onJupiterFlight} onPhoto={onJupiterPhoto} onEntry={onGalileoProbeEntry} onInspectCraft={onInspectCraft} />
            )}
            {section.kind === 'saturn' && (
              <SaturnMissionCatalog solo initialSelection={section.id} onFlight={onSaturnFlight} onHuygensSite={onHuygensSite} onPhoto={onSaturnPhoto} onEntry={onCassiniFinaleEntry} onInspectCraft={onInspectCraft} />
            )}
            {section.kind === 'pluto' && (
              <PlutoMissionCatalog solo initialSelection={section.id} onFlight={onPlutoFlight} onPhoto={onPlutoPhoto} onInspectCraft={onInspectCraft} />
            )}
            {section.kind === 'inner' && (
              <InnerPlanetMissionCatalog solo body={section.body} initialSelection={section.body + '-mission-' + section.id}
                onViewSite={onInnerPlanetSite} onMercuryFlight={onMercuryFlight} onMercuryPhoto={onMercuryPhoto}
                onVenusFlight={onVenusFlight} onVenusPhoto={onVenusPhoto} onInspectCraft={onInspectCraft} />
            )}
            {section.kind === 'sun' && <SunMissionDetails id={section.id} />}
          </section>
        )
      })}
    </>
  )
}

function SunMissionDetails({ id }: { id: string }) {
  const mission = historicalMissionGroups.sun?.entries.find(entry => entry.id === id)
  if (!mission) return null
  const photos = solarPhotos.sun.filter(photo => photo.missionId === mission.id)
  return (
    <div className="mission-entry-body">
      <p className="muted">{mission.agency} · {mission.milestone}</p>
      <p>{mission.description}</p>
      {mission.image && (
        <MissionImage src={import.meta.env.BASE_URL + 'mission-history/' + mission.image.file}
          title={mission.image.title} alt={mission.image.title}
          caption={<>{mission.image.credit} · <a href={mission.image.source}>Image source</a></>} />
      )}
      {photos.map(photo => (
        <figure className="encounter-photo" key={photo.file}>
          <MissionImage src={import.meta.env.BASE_URL + photo.file} title={photo.title} alt={photo.alt}
            caption={<>
              <p>{photo.caption}</p>
              <span>{photo.credit} · </span><a href={photo.source}>Official image</a>
            </>} />
          <figcaption>{photo.caption}</figcaption>
        </figure>
      ))}
      <p><a href={mission.source}>Mission source</a></p>
    </div>
  )
}
