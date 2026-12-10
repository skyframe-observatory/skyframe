# Story 14 — Build the first Roman replays

As a visitor, I want to explore Roman's first releases with as much verified observation information as the public sources provide.

See the [Fornax A replay reference](16-fornax-a-replay-reference.md) for verified program metadata and the remaining alignment checks.

## Plan

1. Start with Fornax A, NASA's single-field release. Verify what exposures contributed, the capture interval, the published image mapping and historical Roman trajectory coverage. If the release product cannot be matched promptly, prototype with one verified constituent or another public Roman Wide Field Instrument exposure while keeping Fornax A as a featured target.
2. Add Carina Nebula Complex as the first mosaic test. NASA describes three broad fields gathered over roughly nine hours. Verify the actual archive IDs and range, and use them to test the full mosaic and exposure selector.
3. Add Large Magellanic Cloud Core as the richer multi-filter case. Check the public observing products and credits, and verify the relationship between the released image and selectable components.
4. Review the rest of the First Images collection manually. Prioritize compatible Wide Field Instrument entries as additional browseable observations once credits, preview mapping, archive records and timings can be verified with modest effort. Scope Beta Carinae separately because NASA presents it as a coronagraph movie. Keep the three chosen images featured initially.
5. In Technical details, gather all available verified fields for each entry, including exposure and filter information, UTC timing, footprint, instrument, program and product IDs, processing and credit information, and sourced target context. Track missing values and keep the long-form archive record a click away.

## Implementation steps

1. Confirm the archive match and preview geometry for Fornax A.
2. Build a verified reference replay with the documented fallback.
3. Match Carina and its component exposures for the mosaic explorer.
4. Match the Large Magellanic Cloud and verify multi-filter details.
5. Review additional Roman releases for manual additions.

## Acceptance criteria

- Fornax A is the first published image investigated, with a documented fallback if the product mapping is blocked.
- Each featured Roman release has its own archive-to-preview mapping and checked replay. Combined products display a capture interval and verified component exposures when available.
- Additional releases follow the existing manual catalog workflow. Track which First Images entries are ready, pending archive evidence or require a new media format.

## Sources

- [NASA Fornax A](https://science.nasa.gov/missions/roman-space-telescope/in-single-new-image-nasas-roman-captures-galaxy-in-flux/)
- [NASA Carina Nebula Complex](https://science.nasa.gov/missions/roman-space-telescope/nasas-roman-sees-stellar-melting-pot-in-carina-nebula-complex/)
- [NASA Large Magellanic Cloud](https://science.nasa.gov/missions/roman-space-telescope/nasas-roman-captures-oddball-stars-blinking-in-large-magellanic-cloud/)
- [NASA Roman First Images collection](https://science.nasa.gov/mission/roman-space-telescope/first-images/)
