# Story 10 — Explore the exposures behind a mosaic

As a visitor, I want to see the whole image first, then explore the individual exposures that went into it when the public archive identifies them.

## Plan

- Open on the full mosaic with its combined sky footprint and documented capture date range. Keep a Full mosaic control visible in exposure mode so visitors can return in one action.
- Offer Explore exposures when the source links the mosaic to verified public component exposures. For the manual catalog, record those archive IDs alongside the mosaic. Show whether the site has the complete verified set or only the available subset.
- Use a discrete slider ordered by capture time, with previous and next buttons and a labeled exposure list. Show the selected capture time, filter when available, and position in the sequence. Label it as a sequence of exposures so equal slider steps do not imply equal elapsed time.
- Selecting an exposure updates its UTC capture interval, sky footprint, preview and technical details. Keep the wider mosaic in view as context where practical and highlight the selected footprint. Show historical telescope position when verified for that exposure time.
- If an exposure has metadata but lacks an aligned preview, show its verified footprint and details with an archive link. When no contributing exposures can be verified, keep the full mosaic and its documented date range available.
- Support mouse and keyboard in desktop Chrome. Load previews on selection so a mosaic with many exposures does not download them all up front. Make the selected exposure shareable using its stable archive ID.

## Implementation steps

1. Match the mosaic to its verified public exposures.
2. Open the full mosaic and capture range by default.
3. Add synchronized slider, previous and next controls, and exposure list.
4. Test updates to the footprint, preview and time, plus missing previews and return to the full mosaic.

## Acceptance criteria

- Opening a mosaic from the gallery displays the full image and its capture range before any exposure is selected.
- On a reference mosaic with independently verified public components, the slider, previous and next buttons, and list select the same records. Each selection updates the capture time and details, and keeps aligned imagery fixed to its verified sky coordinates.
- Full mosaic restores the combined image and capture range. A shared exposure link restores the selected component.
- Partial component coverage and missing previews are labeled in the interface, and a mosaic without verified component records remains explorable in its full view.
