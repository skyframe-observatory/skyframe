# Story 12 — Reveal telescope orbits

As a visitor, I want to show all three orbit paths so I can compare Hubble close to Earth with Webb and Roman in the Sun–Earth L2 region.

## Plan

- Add a Show orbits toggle next to the Earth view controls. Start with paths hidden. When enabled, show all available paths with a labeled legend and keep telescope markers visible. Provide the wider preset for seeing the L2 paths.
- Start with cool cyan for Hubble, warm gold for Webb, and violet for Roman. Pair colors with labeled line samples and distinct line patterns or marker shapes.
- Use deep navy and near-black surfaces, softly lit Earth and Moon imagery, and a sparse star field. Reserve bright accents for the paths, selection and controls. Keep the white replay frame visually distinct.
- Use time-stamped trajectory samples around the displayed epoch. Keep the position markers aligned with the same clock. Draw Hubble's low-Earth orbit and the separate L2 trajectories for Webb and Roman. Label the frame if an L2-relative view is used. Keep gaps in source coverage visible.
- Offer the paths at historical replay times wherever the Earth view is visible and the verified data supports them. Label unavailable paths and keep available missions visible.

## Implementation steps

1. Define a valid trajectory window for each orbit line.
2. Add the Show orbits toggle and render available paths.
3. Distinguish the paths by color, style and labels.
4. Verify marker alignment, keyboard operation and gaps as time changes.

## Acceptance criteria

- In desktop Chrome, the toggle works by mouse and keyboard, exposes its state, and preserves the selected telescope and scene time.
- Visitors can match all paths to their missions without relying on color alone. Text, focus indicators and path markings remain legible over Earth and dark space.
- At verified timestamps, each available marker aligns with its path in the documented frame. Changing the scene clock selects the appropriate trajectory window.
