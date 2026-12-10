# Story 06 — Place the image in a binocular sky view

As a visitor, I want the image to appear inside a white viewing frame at the correct orientation and angular location in the sky.

## Plan

- Render the same coordinate-aligned [Milky Way backdrop](13-milky-way.md) used in the Earth and telescope views and a white binocular-style framing guide. Overlay the actual observation footprint with a distinct outline or label when its shape differs from the guide.
- Validate right ascension and declination, coordinate frame, orientation, angular scale and image projection. Derive the mapping from the selected product's world coordinate system (WCS) or use an archive footprint when only its boundary is known.
- Match the preview's crop, rotation and orientation to its mapping. Use the footprint to fit the initial view. Display a separate preview if there is no verified image-to-sky alignment. Mark estimated footprints as approximate.
- Keep the image projected on the sky by angular coordinates. A distant target may contain objects at many different depths. Use an image opacity control or toggle so visitors can compare with the background.
- Start with browser-sized previews. Consider tiled deep zoom for large mosaic imagery after checking rights, bandwidth and storage.

## Implementation steps

1. Get a reference image and its archive WCS or footprint.
2. Verify the released preview crop, rotation and sky mapping.
3. Draw the viewing guide and checked footprint, with a separate preview if alignment is pending.
4. Cross-check the overlay during zoom and test irregular and wraparound footprints.

## Acceptance criteria

- For the aligned reference image, compare the footprint corners, orientation and at least one identifiable feature against an independent sky viewer. Document a tolerance before sign-off.
- The guide and image remain readable when zooming, while registered features stay fixed to the same sky coordinates.
- A cropped release image, irregular footprint and combined mosaic each have a defined rendering or fallback. Verify a footprint crossing the right-ascension wrap and one near a celestial pole before broad rollout.
