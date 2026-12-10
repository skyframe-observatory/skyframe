# Fornax A replay reference

Checked December 9, 2026. This is the first Roman prototype reference. The release is matched to the observing program. The pixel-to-sky registration and historical spacecraft position are pending.

## Release and archive match

- **Target.** Fornax A (NGC 1316), with NGC 1317 in the same image.
- **Archive.** Roman Wide Field Instrument commissioning, dataset F, CAR-169.2, proposal **1060** (J. Schlieder). STScI reports **four visits**, **9.3 hours of total exposure**, and **F062, F146, F158 and F213**. The archive execution spans **November 10–11, 2026 UTC**. NASA's image asset lists **November 10, 2026** as the exposure date and **December 7, 2026** as the public release date. Use the archive execution dates as a labeled range for the commissioning observation. Verify the exact UTC bounds and contributing subset for the released composite before presenting a more precise capture time.
- **Pointing.** STScI lists the archive field center as **RA 50.72°, Dec −37.20° (J2000)**. The release lists the object at **RA 03h 22m 41.7s, Dec −37° 12′ 30″**, with an image span of **55 × 37 arcminutes**. Use the archive pointing as the initial camera aim. Use the angular dimensions as a framing guide while the exact corners, rotation and parity are checked.
- **Preview.** Use the official NASA asset as the preview source. The full-size release is **30,237 × 19,976 pixels**. STScI lists **F062 as blue, F158 as green, F213 as red and F146 as luminance**. Credit NASA, STScI and Caltech/IPAC and retain the image-processing credits listed on the asset.
- **Registration.** STScI says the public first images were processed outside the standard pipeline. An archive detector footprint or science mosaic WCS by itself establishes science product geometry. Validate the released preview separately by matching landmarks and checking its crop, rotation and handedness. Use a separate preview and labeled approximate frame until this is done. Publish exposure choices once the release-to-exposure relationship is verified.

Sources: [NASA image asset](https://science.nasa.gov/asset/roman/fornax-a/), [STScI image metadata](https://www.stsci.edu/contents/media/images/01M8PPJS9E6ZSF1JZAN96VHMBM), [STScI dataset F](https://roman-docs.stsci.edu/roman-news-hub/roman-commissioning-datasets/image-mosaics-datasets), [MAST commissioning release](https://archive.stsci.edu/blog/2026/12-Dec/roman-release.html).

## Roman trajectory coverage

- **Source candidate.** NASA/JPL Horizons target **−211**, with Earth geocenter **500@399**. Request geometric state vectors in the equatorial ICRF frame, with units and time scale recorded. Sample across the verified capture interval, then sample around the current time and record the returned solution coverage and prediction status.
- **Current-date cross-check.** An independent Horizons-based tracker reports **1,180,838 km from Earth's center at 22:19 UTC on December 9, 2026**. This is a dated scalar cross-check. A 3D marker requires the matching vector and frame from the primary source.
- **Historical status.** Direct Horizons results and the STScI visits CSV could not be retrieved in this session. The observing-window spacecraft vector and exact visit timestamps remain unverified. Use the sky-only replay until a dated exposure and matching primary-source vector are available.

Sources: [JPL Horizons API](https://ssd-api.jpl.nasa.gov/doc/horizons.html), [independent Roman position cross-check](https://romantelescope.info/data/where-is-roman/), [STScI dataset F visit list](https://roman-docs.stsci.edu/files/278176899/278176925/1/1796739029988/visits_F.csv).

## Implementation steps

1. Identify proposal 1060 visits and the products used in the release.
2. Verify exact UTC capture bounds and record the target pointing and credits.
3. Check the preview crop, rotation and handedness against archive sky landmarks.
4. Retrieve Roman state vectors for the capture time and current window.
5. Test the sky-only view, then enable alignment and flight as the individual checks pass.

## Prototype check

Select Roman, choose Fornax A, show the documented date range, and aim at the verified archive field center. Present the official image with its credits and a labeled sky-only state. Verify keyboard navigation, Skip, free pan and zoom, and Return to Now. Promote to a fully aligned replay after checking the preview geometry and obtaining a historical Roman vector for a selected exposure.
