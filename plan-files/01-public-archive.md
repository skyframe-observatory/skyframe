# Story 01 — Verify public observations and image products

As a visitor, I want the images and observation details to come from sources I can inspect.

## Plan

- Use the Mikulski Archive for Space Telescopes (MAST) for public observation records and science products. Use NASA and mission partner pages for credits, captions and curated previews where the image can be linked to the correct archive record.
- Define an observation separately from its exposures, downloadable products, browser previews and published composites. Use stable mission and archive identifiers. One public observation may have several filters, reductions and product versions.
- For each sample, document the public access status, start and end time with source time scale, pointing or footprint, instrument, filters, product identifiers, preview rights and credits. Capture archive links, release dates, and whether the footprint or time range belongs to an exposure or the combined product.
- Select a Roman Wide Field Instrument reference record first, and one straightforward imaging exposure each from Hubble and Webb. Assess a Roman mosaic and a record with missing metadata as edge cases.
- Set a coverage rule for public imaging products. Classify restricted, non-imaging and missing-preview entries explicitly behind the scenes. Avoid double-counting reprocessed products and retain their versions for provenance.

## Implementation steps

1. Define required fields for observations, exposures and previews.
2. Find public reference records in MAST and capture their IDs, times and products.
3. Check preview credits and footprint lineage.
4. Document the manual import workflow and test missing or combined products.

## Acceptance criteria

- One worksheet or checklist per mission demonstrates how to retrieve a reference record and match its preview, observation times and footprint to the intended product.
- The sample set includes a combined product whose contributing observations can be traced or whose incomplete lineage can be clearly shown.
- The build team can identify which archive interfaces and product metadata need mission-specific handling before committing to bulk ingestion.

## Sources

- [NASA Roman first images](https://science.nasa.gov/mission/roman-space-telescope/first-images/)
- [STScI Roman commissioning release, December 8, 2026](https://archive.stsci.edu/blog/2026/12-Dec/roman-release.html)
- [Roman archive documentation](https://roman-docs.stsci.edu/data-handbook/accessing-wfi-data/the-roman-archive-in-mast)
- [MAST download and API options](https://archive.stsci.edu/datadownloads.html)
- [STScI JWST data access](https://jwst-docs.stsci.edu/accessing-jwst-data)
