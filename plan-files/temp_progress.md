# temp_progress — Mars galleries & missions

**Goal (BACKLOG):** Verified rover pose / panorama + orbital framed replay; timed traverses + Ingenuity; earlier/attempted mission audit; Phobos/Deimos encounter links; flight images and videos.

**Started:** 2026-12-14  
**Status:** Core Mars backlog delivered. Smoke-tested Candor Mensa framed fly-to. Ready for broader manual check before push.

---

## Done

### Framed photo replays (`mars-photos.json` → `SurfacePhotoFrame`)
- Viking 1 first surface photo (landing-site overlook)
- Opportunity Eagle Crater panorama
- Perseverance Crocodile Bridge + dust-devil selfie (MMGIS waypoints)
- Curiosity Mont Mercou selfie
- MRO HiRISE Candor Mensa, Coprates landslides, Victoria Crater (sourced centers / altitudes)
- Stages `mars-photo-flight` → `mars-photo` (Earth/Mercury/Venus pattern)

### Ingenuity
- MMGIS flight waypoints → `ingenuity-flights.json` (72 flights + path)
- “Show Ingenuity flight path” on Mars globe
- Videos: Mastcam-Z takeoff/landing (~2.5 MB) + first full flight (~40 MB)

### Rover traverses
- Perseverance / Curiosity “Scrub traverse” slider along simplified route vertices

### Mission audit
- Added Schiaparelli, Mars Polar Lander, Deep Space 2, Mars Climate Orbiter, Nozomi, Mars 96

### Phobos / Deimos
- Milestone “Replay Mars encounter” → MRO / Hera flyby tracks
- Hera Deimos image on Deimos milestone

### Search
- Framed Mars photos indexed; selecting one starts the framed replay

---

## Gaps / next polish
- Sol-timed rover animation with per-vertex sols (scrubber is approximate)
- Per-flight Ingenuity animation (path is waypoint sequence, not dense MMGIS track)
- Extra stills for Hope / Mars Express / Mariner 4 & 9 (no local assets yet)
- Psyche time-lapse video not hosted (news page only)
- BACKLOG Mars checkbox: leave until you are happy with the smoke pass

---

## Key files

| File | Role |
|------|------|
| `src/missions/mars/mars-photos.json` | Framed surface / orbital replays |
| `src/missions/mars/ingenuity-flights.json` | 72-flight MMGIS waypoints |
| `public/mars/media/*.mp4` | Ingenuity clips |
| `src/missions/mars/MarsMissionCatalog.tsx` | Replay / scrub / video UI |
| `src/missions/MissionVideo.tsx` | Mission clip player |
