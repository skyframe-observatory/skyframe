# temp_progress — Venus galleries & missions

**Goal (BACKLOG):** Magellan georeferenced radar frames; Venera landing framed replays; Pioneer Multiprobe + Vega audit; descent/balloon paths where timed archives exist.

**Started:** 2026-12-14  
**Status:** Done for backlog Venus item (with Mercury). Ready for manual test before push.

---

## Done

### Magellan framed radar
- `venus-maat` (PIA00254) — published viewpoint 560 km N of Maat Mons at 1.7 km elevation
- `pia00107` Sapas Mons — published viewpoint 527 km NW at 4 km elevation
- Wired as Magellan `surfacePhotos` → SurfacePhotoFrame

### Venera framed panoramas
- Venera 9 / 10 / 13 / 14 at Magellan-frame landing sites (Abdrakhimov / Akim)
- Approximate ground observer (~2 m); camera azimuth not published
- Site pins updated to Magellan-frame lon/lat where they differed

### Pioneer Venus Multiprobe audit
- Parent mission + Large / North / Day / Night subcraft entries with impact sites (NSSDC)
- Vertical descent tracks from entry→impact times (documented model; no Horizons probe IDs)
- Bus milestones only (signal lost ~110 km)

### Vega 1 / 2
- Lander site pins (Magellan-frame)
- Balloon drift tracks from PDS VEGA1/VEGA2-V-2/3-VENUS-V1.0 VLBI Level-3
- Flyby-bus → Halley noted as milestones (no Venus-centered Horizons track)

### Venus Express
- Horizons `-248` mapping-orbit window on 2007-07-23 (UV image day)

### Wiring
- `src/missions/venus/` parallel to Mercury (photos, tracks, overlay, controls)
- Stages `venus` / `venus-flight`; catalog encounters + surfacePhotos
- Cache script: `scripts/cache-venus-tracks.py`

### Not available
- Magellan / Pioneer Venus Orbiter Venus-centered Horizons spacecraft IDs
- Redistributable Venus probe GLBs (catalog milestones only)

---

## Key files

| File | Role |
|------|------|
| `src/missions/venus/venus-photos.json` | Magellan + Venera framed replays |
| `src/missions/venus/venus-tracks.json` | Balloons, Pioneer descents, VEx orbit |
| `scripts/cache-venus-tracks.py` | Rebuild tracks |
| `src/missions/innerPlanetMissions.ts` | Venus encounters / sites / milestones |
