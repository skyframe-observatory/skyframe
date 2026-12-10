# Story 07 — Explain what the telescope saw

As a visitor, I want a right-hand panel that tells me what I am looking at and lets me open the original public record.

## Plan

- Lead with the image, target name, telescope, capture time and a plain-language description. Put technical fields one click away in a Technical details section.
- Include the verified historical telescope position in Technical details when available. Show the position timestamp, reference frame, coordinates and trajectory source, plus Earth-center distance when available. In sky-only replay, show that the historical telescope position is unavailable.

- Open a right-side panel on desktop when replay starts or when the visitor selects the sky frame. For a later mobile release, consider a collapsible panel that leaves room to explore the image.
- Show the target name, mission, instrument, capture time range and preview. Add coordinates, filters or wavelengths, exposure duration, program ID, product type, credits, and links when available.
- Include NASA or mission partner descriptions where licensing and attribution allow, or write a short sourced summary. Distinguish total integration time from elapsed time across exposures, capture date from publication date, and target distance or redshift from the telescope's current distance to Earth.
- Explain where colors come from when the source documents filter-to-color mapping. Use neutral unavailable states for unknown values and show the relevant source next to any derived values.

## Implementation steps

1. Map labels, metadata and credits to sources.
2. Build the right-hand image summary and expandable technical details.
3. Update the panel when the observation or exposure changes.
4. Test missing fields, focus and source links.

## Acceptance criteria

- Selecting the white frame opens the correct image details. Closing the panel keeps the user's sky view in place.
- A visitor can trace the preview, metadata and credits to the public archive or official release. Multi-date images show their time span and constituent records when available.
- The panel works by keyboard and reads in a sensible order with a screen reader.
