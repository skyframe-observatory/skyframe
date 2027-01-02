# Archive workflow

How an image gets into the telescope gallery, what has to be recorded for it, and what to do when the archive does not give a clean answer. Follow this by hand for any mission without an importer, and use it to review what the importers propose.

The catalog is `src/telescopes/telescope-observations.json`. Previews are in `public/telescopes/<id>.webp` and `<id>-thumb.webp`. Roman's three mosaic releases also have exposure-level records in `src/telescopes/roman-data.json` and `src/telescopes/roman-components.json`.

## What every entry must have

| Field | What it holds | Rule |
| --- | --- | --- |
| `id` | Stable slug | Never reused. Derived from the release or product ID, listed per mission below. |
| `source` | The release page, or the archive product for archive-only images | Official host only. The importers refuse a redirect to another host. |
| `credit` | Credit line | Copied from the release or product, never composed. No credit, no entry. |
| `program` | Observing program or observation number | One program. If a release mixes programs, hold it for review. |
| `instrument`, `filters` | What took the data | From the release's own metadata. If it has none, use the archive band and say so (`(archive reference band)`). |
| `wcs` | TAN projection: `dimension`, `pixel`, `sky`, `cd` | Must pass the checks in [Registration](#registration). |
| `window` | When the data were taken, in UTC | The archive's exposure start and end, not the release date. Entries from the Roman, Webb, and Hubble importers only have a date (Roman, Webb) or a month (Hubble); `reference.start` has the exact UTC start. Chandra, Euclid, and TESS importer entries have both ends. |
| `reference.id`, `reference.start`, `reference.position` | The archive observation the replay is anchored to, its UTC start, and the spacecraft position from JPL Horizons | `reference.id` must be a real public archive ID. Record `reference.end` when the archive gives an exposure end. If Horizons has no usable position, omit `reference.position`. The app then opens a labeled sky-only replay from the verified pointing. |
| `published` | Release date | The official publication date, kept apart from the capture interval. |
| `productVersion` | Processing or calibration version of the archive product | From the product name or MAST calibration level. |
| `exposures` | The matching archive exposures behind the image | Each item has `id` and UTC `start`. Record `end` and `duration` when the archive gives them. Composite releases keep the full matching list, not only the reference exposure. |
| `distanceLy` | Distance to the object | Only when the release states one. Omit it otherwise. |
| `detectorPreview`, `linearizedFrame` | Hand-built archive previews | Set for TESS, Euclid and Roman detector previews. See the mission sections. |

Full-resolution science products stay at the agency archives. The catalog keeps a 2200 px preview and a 420 px thumbnail and links `source` for the full product. Do not mirror FITS or full-size images.

## Registration

Every image is checked before it ships.

1. **Page against file.** Compare the embedded alignment with the release page: field of view, orientation of north, parity. `scripts/add-hubble-gallery.py` now does this and holds the release if they disagree. For other missions, do it by eye.
2. **Stars.** Run `python scripts/validate-sky-registration.py --report`. It checks the projection against an independent implementation, parity, and orientation against Gaia DR3 stars and DSS or WISE cutouts. See [SKY-REGISTRATION.md](SKY-REGISTRATION.md).
3. **By eye, when the tests cannot decide.** Record the verdict and the evidence in `scripts/sky-registration-manual.json`. The report lists these under Manual review. An entry only stands in for an inconclusive result.

The embedded WCS has been wrong once: for `heic0707a` the file claimed a field twice the published size and a north rotated by about 94 degrees. The page said 24.60 × 11.92 arcminutes with north 50.3° right of vertical. Eta Carinae and HD 93129A then landed on the right stars, and the Gaia check went from inconclusive to z = 37.9. When the page and the file disagree, trust the page and confirm with stars.

## Mission by mission

### Roman

- **Sources.** NASA Science [Roman images](https://science.nasa.gov/mission/roman-space-telescope/images/) and [first images](https://science.nasa.gov/mission/roman-space-telescope/first-images/), STScI media pages, and the MAST Roman archive.
- **IDs.** Catalog `id` is `roman-<NASA asset slug>`. An exposure is a MAST `fileSetName` such as `r0106201001001001001_0001_wfi01_f062`: visit (19 digits), exposure, detector (`wfi01` to `wfi18`), filter. The visit ID is the 19 digits after `r`.
- **Public access.** The anonymous MAST search returns only public records. Use `dataset_category: detector` and `productLevel: 2`, program by program. If a program returns 800 rows or more, the importer stops and asks for a manual split.
- **Preview rights and credit.** The release image's own `Credit` tag. NASA images are free to use with credit and no implied endorsement; keep the credit line verbatim.
- **WCS.** Release images: the AVM in the image file. Detector previews: the archive product's own header, kept only if it correlates with the published mosaic at 0.30 or better with a 0.15 margin over the next orientation. Exposure footprints come from the archive `s_region` polygons, and the build refuses any exposure more than 10 arcsec off the fitted 18-detector template.
- **UTC start and end.** `exposure_start_time` and `exposure_time` for exposures. A visit runs from its first start to its last end.
- **Filters.** `optical_element` per exposure (`F062` to `F213`). A mosaic release lists the filters its colour image used, kept apart from the filters observed in the program. Carina’s NASA release color image uses F062, F087, F106, F129, F158, F184, and F213. The program also observed F146, and those three visits are flagged as unused in the color image.
- **Product versions.** Stored as `productVersion` (`MAST product level 2`).
- **Composite lineage.** A mosaic release is built from many visits. `roman-data.json` lists the visits that cover it and `roman-components.json` the exposures. Other Roman releases keep the matching exposure list in `exposures`.
- **Tooling.** `scripts/refresh-telescope-gallery.py` (monthly, with Webb) for releases, `scripts/refresh-roman-components.py` for the mosaics' visits, footprints and previews.

### Hubble

- **Sources.** The [ESA/Hubble](https://esahubble.org/images/) image page (`heic`, `opo`) or the STScI release page, and the MAST archive.
- **IDs.** Catalog `id` is the release ID (`heic0707a`). The archive observation is `reference.id` (for example `j9dka0010`).
- **Public access.** The MAST CAOM TAP service (`dbo.ObsPointing`) for a pinned program, or a box search around the release center. Only public science images at calibration level 2 or higher count, and parallel exposures are skipped. Exposures up to 30 days after the release date are allowed, because some mosaics publish before the last frame.
- **Program match.** The importer picks the program whose instruments and filters cover the release's AVM central wavelengths, and holds the release when no program covers at least three quarters of them. Only `Observation` releases taken by Hubble alone are imported.
- **Preview rights and credit.** ESA/Hubble images are published under Creative Commons Attribution 4.0; keep the credit line exactly as given. Check the page for the licence of any STScI-only release.
- **WCS.** AVM in the publication JPEG, plus the page's Coordinates table (see Registration).
- **UTC start and end.** The reference exposure's start in `reference.start`. `window` is only the month. The reference exposure is the footprint match in the primary program, among its latest exposures (within 40 days of the last).
- **Filters.** The AVM `Spectral.Bandpass`, else the archive band.
- **Product versions.** Stored as `productVersion`.
- **Composite lineage.** The importer stores every matching exposure from the primary program in `exposures`, and still anchors the replay to one reference exposure. A multi-program mosaic such as `heic0707a` is pinned to one program in `KNOWN_PROGRAMS`.
- **Tooling.** `scripts/add-hubble-gallery.py` for a curated list, and on the monthly schedule with `--discover-recent`. Add `--new-objects` to skip releases whose field overlaps an image already in the catalog.
- **Not on ESA/Hubble.** `2009-25f` and `2013-13a` come from STScI pages, so there is no page table to compare against. `2009-25f` also has no clear star match; see the manual review notes.

### Webb

- **Sources.** NASA Science [Webb images](https://science.nasa.gov/mission/webb/multimedia/images/), [ESA/Webb images](https://esawebb.org/images/), and the MAST archive.
- **IDs.** Catalog `id` is `webb-<NASA asset slug>`, or the release ID (`weic2605c`, `2023-505b`) for older entries. The archive observation is the MAST `obs_id`.
- **Public access.** `Mast.Caom.Filtered` with `proposal_id` and `obs_collection = JWST`. Keep only imaging rows (`instrument_name` ends in `/IMAGE`, so spectroscopy is excluded) and ignore `detection` bands.
- **Preview rights and credit.** The image's `Credit` tag, from the official `assets.science.nasa.gov` host.
- **WCS.** AVM in the image file. It must be TAN, ICRS or FK5/J2000, and agree with the image shape.
- **UTC start and end.** `t_min` (MJD) of the reference exposure. When the page states one exposure date, only exposures on that date count.
- **Filters.** AVM `Spectral.Bandpass`, else the archive filter.
- **Product versions.** Stored as `productVersion`.
- **Composite lineage.** A Webb release combines many filters, often from two instruments. The entry keeps the matching exposure list, one reference exposure (the footprint match nearest the center), and the release's filter list. If the matches span several dates or several instruments with no image tag, the importer holds the release.
- **Tooling.** `scripts/refresh-telescope-gallery.py`, monthly. `scripts/add-webb-gallery.py` imports curated ESA/Webb releases through the MAST CAOM TAP service, matching the program whose filters cover the release's AVM central wavelengths. It accepts only `Observation` releases taken by Webb alone, and `--new-objects` skips fields already in the catalog.

### Chandra

- **Source.** The Chandra Data Archive, `cxc.cfa.harvard.edu/cdaftp/byobsid/<last digit>/<ObsID>/primary/`.
- **IDs.** `chandra-<target>-obs-<ObsID>`. The product is `reference.id` (`acisf00114N006_cntr_img2`).
- **Public access.** Observations are public after their proprietary period. Use only released ObsIDs.
- **Preview rights and credit.** NASA / Chandra X-ray Center / Smithsonian Astrophysical Observatory.
- **WCS.** The FITS header of the counts image: round-number pixel size, north up. There is no stellar field to check, so confirm the orientation from a known feature (Cassiopeia A's north-east jet) and write it in `scripts/sky-registration-manual.json`.
- **UTC start and end.** From the event file or image header, both ends.
- **Filters.** Broadband X-ray counts.
- **Product versions.** The `N006`-style suffix in the product name is the processing version. Keep it in `reference.id` and `productVersion`.
- **Tooling.** `scripts/add-archive-gallery.py`.

### Euclid

- **Source.** Euclid Quick Release Q1 through IRSA, DOI 10.26131/IRSA599.
- **IDs.** `euclid-q1-vis-<observation>-<exposure>`. The detector product, which carries the processing timestamp, is `reference.id`.
- **Public access.** Q1 is a public release. Do not use Euclid data that has not been released.
- **Preview rights and credit.** ESA / Euclid / Euclid Consortium / NASA/IPAC IRSA, with the Q1 DOI, as in the catalog. Confirm the licence on the release page when adding anything new.
- **WCS.** The FITS header of the detector product, rendered as `linearizedFrame` previews with `detectorPreview` set.
- **UTC start and end.** Both from the header.
- **Filters.** VIS broad optical band.
- **Product versions.** The processing timestamp in the product ID, stored as `productVersion`.
- **Tooling.** `scripts/add-archive-gallery.py`. The VIS detector files are large, so run Euclid imports locally.

### Spitzer

- **Source.** The Spitzer Space Telescope image gallery at [spitzer.caltech.edu/images](https://www.spitzer.caltech.edu/images), and the IRSA Spitzer Heritage Archive / SEIP holdings.
- **IDs.** Catalog `id` is the release ID (`ssc2019-15b`). The archive product file name is `reference.id`.
- **Public access.** The mission ended on January 30, 2020. Use public SHA or SEIP imaging products only.
- **Preview rights and credit.** Keep the Caltech page credit line verbatim. Most releases use `NASA/JPL-Caltech`.
- **WCS.** Built from the release page astrometrics: J2000 position, field of view, and orientation of north. The publication JPEGs do not carry AVM. Compare the constructed field with the page values.
- **UTC start and end.** SHA `t_min` and `t_max` (MJD) of a public science exposure whose footprint covers the release center.
- **Filters.** Wavelengths listed in the page Color Mapping table.
- **Product versions.** The archive file name, stored as `productVersion`.
- **Tooling.** `scripts/add-spitzer-gallery.py`.

### TESS

- **Source.** MAST full-frame images (`..._ffic.fits`).
- **IDs.** `tess-sector-<n>-ccd-<n>`. The file name is `reference.id`.
- **Public access.** MAST public data.
- **Preview rights and credit.** NASA / MIT / TESS Science Office / STScI MAST.
- **WCS.** The FITS header, rendered as a detector preview. The 5 entries validate against thousands of Gaia stars, and all have a mirrored (positive-determinant) WCS, which the report lists.
- **UTC start and end.** From the header (a 30 minute frame).
- **Filters.** TESS band, 600 to 1000 nm.
- **Product versions.** The data release is in the file name, stored as `productVersion`.
- **Tooling.** `scripts/add-archive-gallery.py`.

### Gaia

- **Source.** ESA Science & Technology Gaia multimedia gallery at [sci.esa.int/web/gaia/multimedia-gallery](https://sci.esa.int/web/gaia/multimedia-gallery), plus ESA media pages for Data Release 4.
- **IDs.** Gallery `id` is `gaia-` plus the ESA page slug, including the numeric ID when the page has one.
- **Public access.** Use published ESA science stills only. Hardware, launch, artist impressions, and videos stay out of the gallery.
- **Preview rights and credit.** Copy the page credit verbatim. Most maps use `ESA/Gaia/DPAC` and CC BY-SA 3.0 IGO.
- **WCS.** Gaia science images are all-sky maps and other release graphics without a single pointing, so they stay gallery stills. Do not invent a WCS.
- **UTC start and end.** Gallery stills keep the publication date. They are not frame replays.
- **Tooling.** `scripts/add-gaia-gallery.py`. The ESA SciFleet model is fetched with `python scripts/fetch-gaia-model.py`.

### Kepler

- **Source.** MAST calibrated full-frame images for Kepler (`archive.stsci.edu/pub/kepler/ffi/`) and K2 (`archive.stsci.edu/missions/k2/ffi/`). Each file holds 84 CCD channels, and the importer reads only the channel that covers a target with HTTP range requests.
- **IDs.** The system name, such as `kepler-186`, `kepler-k2-18`, or `kepler-ngc-6791`. `reference.id` is the file name plus the module and output, such as `kplr2009231194831_ffi-cal:10.1`.
- **Public access.** MAST public data.
- **Preview rights and credit.** NASA Ames / Kepler Science Office / STScI MAST.
- **WCS.** The channel header, cropped to the science pixels and rendered as a detector preview.
- **UTC start and end.** From the header (a 30 minute frame).
- **Filters.** Kepler broadband, 420 to 900 nm.
- **Product versions.** The data release from the header, stored as `productVersion`.
- **Release stills.** NASA Image and Video Library images and diagrams go to the telescope gallery with IDs such as `kepler-pia11984`.
- **Exoplanets.** `scripts/fetch-exoplanets.py` refreshes `src/scene/exoplanets.json` and `src/scene/exoplanets-featured.json` from the NASA Exoplanet Archive `pscomppars` table. Featured systems and their notes are listed in that script. An observation whose name matches a featured system is linked from that system’s details.
- **Tooling.** `scripts/add-kepler-gallery.py` (`--dry-run` previews the import without writing), `scripts/add-kepler-releases.py`, and `scripts/make-kepler-sonifications.py`.

### Sky events

- **Source.** `node scripts/build-sky-events.mjs` writes `src/scene/sky-events.json` for 2001 through 2099, with Mercury and Venus transits through 2125.
- **Calculated events.** Eclipses, transits, conjunctions, oppositions, elongations, Venus peak brightness, Saturn ring-plane crossings, full Moons, seasons, and Earth’s perihelion and aphelion come from astronomy-engine, the model the scene uses.
- **Conjunctions.** Planet pairs within 3° and Moon–planet pairs within 2°, at least 12° from the Sun, timed at closest approach.
- **Meteor showers.** The IMO 2026 working list. Peak times use each shower’s J2000 solar longitude.
- **Asteroid flybys.** JPL close approaches within 0.05 AU with H ≤ 18, or within 0.01 AU with H ≤ 21. Sky positions come from JPL Horizons.

### Planetary atlas

- **Source.** `python scripts/fetch-surface-features.py` writes `src/scene/surface-features.json` from the IAU Gazetteer of Planetary Nomenclature center-point files. Lettered satellite craters are left out. Wikidata sitelinks rank how well known each feature is.
- **Photos.** NASA Photojournal images from the NASA Image and Video Library go to `public/surface-features/`. A photo is matched when its title names the feature and its keywords name the world. `PINNED` and `SITE_PHOTOS` in the script choose specific images.
- **Descriptions and landing sites.** Short descriptions are in `src/scene/surfaceFeatureNotes.ts`. `src/scene/surfaceFeatureCatalog.ts` adds landing sites from the mission catalogs and reuses matching gallery photos.
- **Alignment.** `mapTurn` in `src/scene/bodies/JupiterMoonModel.tsx` turns moon models so their maps match gazetteer longitudes.

## Duplicates, restricted records, missing previews

- **Duplicates.** The importers skip a release whose ID, source URL, or reference observation ID already exists, or whose normalized title matches an existing entry within 0.02 degrees. By hand: keep one entry per object release. If a later reduction replaces an earlier one, update the existing entry in place and keep its `id`, so shared links still work. Two entries may not share `reference.id`.
- **Restricted or non-imaging records.** Never add an entry anchored to a proprietary exposure. Spectra, calibration frames, and anything without a footprint are not images and are skipped. A release image that is annotated, a compass, an artist's illustration, a context or comparison image, an animation, or a video goes to manual review, because it has no clean footprint.
- **Missing previews.** With no official still image, no entry is created. The release is listed as needing review. If only an oversized file exists (above 24 megapixels), use an official rendition. For archive-only products (Chandra, Euclid, TESS), render a preview from the FITS and note the product in `reference.id`. Never take an image from a third-party site.
- **Missing credit, WCS or archive match.** All three hold the release back. A manual entry needs all three too.
- **Missing historical spacecraft position.** If pointing is verified and Horizons has no usable position, keep the catalog entry and omit `reference.position`. The app shows a labeled sky-only replay. If pointing is missing, keep the image as a gallery still with its notes.

## Adding an image by hand

1. Read the release page. Write down the credit, release date, program, field of view and orientation.
2. Find the archive observation: public, imaging, footprint covers the release center, taken before release. Note its ID and UTC start and end.
3. Get the sky alignment. Prefer the product header over a release image's AVM. Compare it with the page.
4. Fetch the preview, check its size, and write the two WebP files with the same quality settings as the importers (2200 px at 88, 420 px at 81).
5. Get the spacecraft position from JPL Horizons at the reference start and check it against the expected distance. If Horizons has no usable position, omit `reference.position` so the app opens a sky-only replay.
6. Add the catalog entry, run `python scripts/validate-sky-registration.py --report`, and look at anything that is not validated.
7. Run `npm run typecheck`, build, and open the image in the app.
8. Refresh the coverage table below.

## When to extend the importer

Extend it when a step above is being repeated by hand for more than a handful of images a month. The monthly telescope gallery workflow now discovers recent ESA/Hubble releases and runs `add-hubble-gallery.py` alongside Roman and Webb. It also runs `add-archive-gallery.py` for curated Chandra and TESS archive images. Euclid imports stay local because the VIS detector files are large. The weekly observatory release workflow proposes qualifying NASA Photojournal stills and queues other official release links in `RELEASE-REVIEW.md`. Each workflow opens or updates a pull request for review.

## Catalog coverage

Generated by `python scripts/catalog-coverage.py --write`. Run it after any catalog change.

<!-- coverage:start -->
| Telescope | Images | Earliest exposure (UTC) | Latest exposure (UTC) | With bundled preview | Detector previews | Distance known |
| --- | ---: | --- | --- | ---: | ---: | ---: |
| Roman | 25 | 2026-09-15 | 2026-12-02 | 25 | 13 | 14 |
| Hubble | 106 | 1997-09-12 | 2026-02-20 | 106 | 0 | 88 |
| Webb | 93 | 2022-06-02 | 2026-05-27 | 93 | 0 | 70 |
| Chandra | 11 | 2000-01-01 | 2024-10-15 | 11 | 0 | 0 |
| Euclid | 4 | 2024-07-17 | 2024-07-18 | 4 | 4 | 0 |
| TESS | 5 | 2018-07-31 | 2018-08-04 | 5 | 5 | 0 |
| Spitzer | 117 | 2003-11-06 | 2020-01-25 | 117 | 0 | 107 |
| Kepler | 78 | 2009-08-19 | 2017-12-10 | 78 | 78 | 69 |
| **All** | **439** | | | **439** | **100** | **348** |

Roman also has three mosaic releases that are defined in code rather than in the catalog file (Fornax A, Carina Nebula Complex, Large Magellanic Cloud), with these exposure-level records from the MAST Roman archive:

| Mosaic | Program | Visits | Exposures | Latest visit end (UTC) |
| --- | --- | ---: | ---: | --- |
| Fornax A | 1060 | 4 | 90 | 2026-11-11 01:36:25 |
| Carina Nebula Complex | 1059 | 24 | 144 | 2026-10-23 17:18:11 |
| Large Magellanic Cloud | 1006 | 744 | 744 | 2026-11-10 12:14:36 |

Catalog file last changed: 2026-12-28. Roman visit and footprint files last changed: 2026-12-23.
<!-- coverage:end -->
