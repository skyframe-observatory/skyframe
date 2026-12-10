# Story 11 — Show where the Moon is

As a visitor, I want to see the Moon in the wider 3D view so I can compare its distance from Earth with Hubble, Webb and Roman.

## Plan

- Render a recognizable Moon with a marker or label in the wider Earth–Moon–L2 view. Keep it legible when zoomed out and label any visual size exaggeration.
- Use a trusted lunar ephemeris, such as JPL Horizons, to place the Moon in the same Earth-centered reference frame and units used for the telescope markers. Use the shared clock for Now and for replay times with a known instant. For a mosaic that has only a capture range, update the lunar position when the visitor selects an exposure with a known time.
- Show the Moon's distance from Earth's center and the UTC timestamp used. Cache position samples within verified time windows to support smooth movement.
- Keep landing sites, named features and detailed lunar surface exploration for a future enhancement.

## Implementation steps

1. Obtain lunar position samples in the same frame as the telescopes.
2. Render the Moon at physical scale in the wider Earth view.
3. Connect position, timestamp and distance to Now and dated replays.
4. Verify current and historical checkpoints against the source.

## Acceptance criteria

- The wider view shows the Moon relative to Earth and the telescope markers at the displayed time.
- Compare the Moon's position at one current and one historical checkpoint with a trusted ephemeris in the same frame and units.
- Replaying a dated exposure updates the Moon to that time wherever the Earth scene is visible. Returning to Now restores its current-time position.

## Source

- [NASA/JPL Horizons manual](https://ssd.jpl.nasa.gov/horizons/manual.html)
