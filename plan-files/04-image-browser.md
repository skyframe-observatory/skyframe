# Story 04 — Browse a telescope's public images

As a visitor, I want to browse imagery by mission and select an observation without needing to understand archive product names.

## Plan

- On mission selection, show three manually featured images at launch for Roman, Hubble and Webb. Favor recent captures. Keep Browse public observations visible. It opens the full list of observations currently added to the site, sorted by capture time. Show publication dates separately when available and link to MAST for broader coverage.
- Start with target name, date range and instrument filters. Add filter or wavelength and product type when the data supports them. Use paged results and lightweight thumbnails. Group multiple products under their observation when appropriate.
- Give each card a recognizable target or designation, capture date or range, and preview status. Disclose whether an item is an exposure, combined image or mosaic when that changes the replay.
- Start with a small hand-maintained catalog. Show which observations the site includes, when the list was last updated, and metadata-only entries when previews are missing. The long-term goal is wider searchable public imaging coverage.
- Preserve filters and scroll position when returning from replay. Use stable observation links that can be shared directly.

## Implementation steps

1. Create a versioned catalog with three featured images per mission.
2. Build the featured gallery and full browse view.
3. Add search, filters, stable sorting and missing-preview states.
4. Test opening replay and restoring gallery navigation.

## Acceptance criteria

- Selecting any of the three missions opens its three featured images. Browse public observations shows every Roman entry added to the site, including entries outside the featured selection. A visitor can open a replay from either view, and a deep link opens the same observation.
- Pagination yields stable results without duplicate observations. Loading, empty, unavailable and missing-preview states have usable actions.
- Switching missions shows the proper observations and clears incompatible filters.
