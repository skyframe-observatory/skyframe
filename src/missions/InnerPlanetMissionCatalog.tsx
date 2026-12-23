import { useEffect, useRef } from 'react'
import MissionImage from './MissionImage'
import { closeupDirectory } from './PlanetCloseups'
import closeups from './planet-closeups.json'
import InspectCraftButton from './InspectCraftButton'
import { craftForMission } from './craftModels'
import type { CraftId } from './craftModels'
import { innerMissionGroups, innerMissionKey, innerPlanetMissions } from './innerPlanetMissions'
import type { InnerPlanetId, InnerPlanetSite, MercuryEncounter, VenusEncounter } from './innerPlanetMissions'
import { missionGroupTone } from './missionGroupTone'
import type { MercuryFlight } from './mercury/mercuryTracks'
import type { MercuryPhoto } from './mercury/mercuryPhotos'
import { mercuryTracksReady, trackDuration as mercuryDuration, trackFor as mercuryTrack, useMercuryTracks } from './mercury/mercuryTracks'
import type { VenusFlight } from './venus/venusTracks'
import type { VenusPhoto } from './venus/venusPhotos'
import { trackDuration as venusDuration, trackFor as venusTrack } from './venus/venusTracks'
import { numberDuplicateLabels, replayLabel } from './replayLabels'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC',
})
const distance = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

function durationLabel(ms: number) {
  const hours = ms / 3_600_000
  if (hours >= 48) return (hours / 24).toFixed(1) + ' days'
  if (hours >= 1) return hours.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' hours'
  return Math.round(ms / 60_000) + ' min'
}

function MercuryEncounterEntry({ encounter, missionName, label, onFlight }: {
  encounter: MercuryEncounter
  missionName: string
  label: string
  onFlight: (flight: MercuryFlight) => void
}) {
  useMercuryTracks()
  const track = mercuryTrack(encounter.id)
  if (!mercuryTracksReady() || track.samples.length < 2) {
    return (
      <div className="mars-flight-entry">
        <h3>{encounter.label}</h3>
        <p className="muted">Loading archived Mercury positions…</p>
        <p>
          <button type="button" className="quiet" onClick={() => onFlight({ ...encounter, name: missionName })}>
            {label}
          </button>
        </p>
      </div>
    )
  }
  const nearestKm = Math.hypot(...track.samples[track.nearest].slice(0, 3))
  const nearestDate = track.start + track.stepMs * track.nearest
  const source = encounter.id.startsWith('mariner-')
    ? 'https://naif.jpl.nasa.gov/pub/naif/M10/kernels/spk/'
    : 'https://ssd.jpl.nasa.gov/horizons/'
  const sourceLabel = encounter.id.startsWith('mariner-') ? 'NAIF SPK' : 'JPL Horizons'
  return (
    <div className="mars-flight-entry">
      <h3>{encounter.label}</h3>
      <p className="muted">Closest archived sample · {dateFormat.format(nearestDate)} UTC · {distance.format(nearestKm)} km from Mercury’s center</p>
      <p>
        <button type="button" className="quiet" onClick={() => onFlight({ ...encounter, name: missionName })}>
          {label}
        </button>
      </p>
      <p className="muted">{dateFormat.format(track.start)} UTC · {durationLabel(mercuryDuration(encounter.id))} · Mercury-centered ICRF</p>
      <p className="sources">
        <a href={source}>{sourceLabel}</a> <small>{track.solution}</small>
        {encounter.source && <a href={encounter.source}>Encounter source</a>}
      </p>
    </div>
  )
}

function VenusEncounterEntry({ encounter, missionName, label, onFlight }: {
  encounter: VenusEncounter
  missionName: string
  label: string
  onFlight: (flight: VenusFlight) => void
}) {
  const track = venusTrack(encounter.id)
  const nearestKm = Math.hypot(...track.samples[track.nearest].slice(0, 3))
  const nearestDate = track.start + track.stepMs * track.nearest
  const horizons = encounter.id.includes('express')
  return (
    <div className="mars-flight-entry">
      <h3>{encounter.label}</h3>
      <p className="muted">Closest archived sample · {dateFormat.format(nearestDate)} UTC · {distance.format(nearestKm)} km from Venus’s center</p>
      <p>
        <button type="button" className="quiet" onClick={() => onFlight({ ...encounter, name: missionName })}>
          {label}
        </button>
      </p>
      <p className="muted">{dateFormat.format(track.start)} UTC · {durationLabel(venusDuration(encounter.id))} · Venus-centered ICRF</p>
      <p className="sources">
        {horizons
          ? <a href="https://ssd.jpl.nasa.gov/horizons/">JPL Horizons</a>
          : encounter.id.includes('vega')
            ? <a href="https://pds.nasa.gov/ds-view/pds/viewDataset.jsp?dsid=VEGA1%2FVEGA2-V-2%2F3-VENUS-V1.0">NASA PDS</a>
            : <a href="https://nssdc.gsfc.nasa.gov/planetary/pvprobes.html">NSSDC</a>}
        {' '}<small>{track.solution}</small>
        {encounter.source && <a href={encounter.source}>Encounter source</a>}
      </p>
    </div>
  )
}

export default function InnerPlanetMissionCatalog({ body, initialSelection, solo, onViewSite, onMercuryFlight, onMercuryPhoto, onVenusFlight, onVenusPhoto, onInspectCraft }: {
  body: InnerPlanetId
  initialSelection?: string
  solo?: boolean
  onViewSite: (body: InnerPlanetId, site: InnerPlanetSite) => void
  onMercuryFlight?: (flight: MercuryFlight) => void
  onMercuryPhoto?: (photo: MercuryPhoto) => void
  onVenusFlight?: (flight: VenusFlight) => void
  onVenusPhoto?: (photo: VenusPhoto) => void
  onInspectCraft?: (id: CraftId) => void
}) {
  const selectedSummary = useRef<HTMLElement>(null)
  const missions = innerPlanetMissions[body]
  const selected = missions.find(mission => innerMissionKey(body, mission.id) === initialSelection)

  useEffect(() => {
    selectedSummary.current?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  return <>
    {!solo && <h2 className="mission-subheading">{body === 'mercury' ? 'Mercury' : 'Venus'} missions</h2>}
    {innerMissionGroups.map(group => {
      const entries = missions.filter(mission => mission.group === group && (!solo || mission === selected))
        .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
      if (entries.length === 0) return null

      const list = <div className={solo ? undefined : "mission-group-list"}>
          {entries.map(mission => {
            const { site } = mission
            const encounters = mission.encounters ?? (mission.flight ? [mission.flight] : [])
            const entry = (
              <div className="mission-entry-body">
                <p>{mission.description}</p>
                {mission.milestones?.map(note => <p key={note} className="muted">{note}</p>)}
                {site && <>
                  <button type="button" className="quiet" onClick={() => onViewSite(body, site)}>
                    View {site.label.toLowerCase()}
                  </button>
                  <p className="muted"><a href={site.source}>Site coordinates source</a></p>
                </>}
                {body === 'mercury' && onMercuryFlight && (() => {
                  const labels = numberDuplicateLabels(encounters.map(item => replayLabel(item.kind)))
                  return encounters.map((encounter, index) => (
                    <MercuryEncounterEntry key={encounter.id} encounter={encounter as MercuryEncounter}
                      missionName={mission.name} label={labels[index]!} onFlight={onMercuryFlight} />
                  ))
                })()}
                {body === 'venus' && onVenusFlight && (() => {
                  const labels = numberDuplicateLabels(encounters.map(item => replayLabel(item.kind)))
                  return encounters.map((encounter, index) => (
                    <VenusEncounterEntry key={encounter.id} encounter={encounter as VenusEncounter}
                      missionName={mission.name} label={labels[index]!} onFlight={onVenusFlight} />
                  ))
                })()}
                {onInspectCraft && craftForMission({ missionId: mission.id, missionName: mission.name }) && (
                  <InspectCraftButton
                    craftId={craftForMission({ missionId: mission.id, missionName: mission.name })!}
                    onInspect={onInspectCraft} />
                )}
                {mission.surfacePhotos?.map(photo => (
                  <div key={photo.id}>
                    {body === 'mercury' && onMercuryPhoto && (
                      <button type="button" className="quiet" onClick={() => onMercuryPhoto(photo as MercuryPhoto)}>
                        Replay spacecraft viewpoint
                      </button>
                    )}
                    {body === 'venus' && onVenusPhoto && (
                      <button type="button" className="quiet" onClick={() => onVenusPhoto(photo as VenusPhoto)}>
                        Replay spacecraft viewpoint
                      </button>
                    )}
                    <figure>
                      <MissionImage src={import.meta.env.BASE_URL + photo.file} alt={photo.alt} title={photo.title} caption={photo.credit} />
                      <figcaption>{photo.caption} <a href={photo.source}>Image source</a></figcaption>
                    </figure>
                  </div>
                ))}
                {closeups[body].filter(photo => mission.photos?.includes(photo.id) && !mission.surfacePhotos?.some(item => item.id === photo.id)).map(photo => (
                  <figure key={photo.id}>
                    <MissionImage src={closeupDirectory + photo.id + '.webp'} alt={photo.alt} title={photo.title} caption={photo.credit} />
                    <figcaption>{photo.caption} <a href={photo.source}>Image source</a></figcaption>
                  </figure>
                ))}
                <p className="sources">
                  <a href={mission.source}>Mission source</a>
                  {mission.model && <a href={mission.model.url}>{mission.model.label}</a>}
                  <small className="muted">&middot; {mission.agency}</small>
                </p>
              </div>
            )
            if (solo) return <div key={mission.id}>{entry}</div>
            return (
            <details key={mission.id} className="mission-entry" open={selected === mission || undefined}>
              <summary ref={selected === mission ? selectedSummary : undefined}>
                <strong>{mission.name}</strong>{mission.year !== null && <> <small>{mission.year}</small></>}
              </summary>
              {entry}
            </details>
            )
          })}
        </div>
      if (solo) return <div key={group}>{list}</div>
      return <details key={group} className="mission-group" data-tone={missionGroupTone(group)}
        open={selected?.group === group || undefined}>
        <summary>{group === 'Mission attempts' ? group : group + ' missions'}</summary>
        {list}
      </details>
    })}
  </>
}
