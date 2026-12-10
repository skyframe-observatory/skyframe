# Story 13 — Keep the Milky Way aligned with the 3D scene

As a visitor, I want to orbit the camera around Roman and look back toward Earth and the Moon against the Milky Way.

## Plan

- Use a credited all-sky Milky Way panorama with documented sky orientation, projection and usage rights. Map it to the shared celestial frame and use the same orientation in the Earth, telescope and observation replay views.
- Render the Milky Way as a distant directional background. Camera rotation changes which part of the sky is visible. Moving the camera around Earth, the Moon or Roman preserves the backdrop's sky coordinates. Align the background to the documented celestial frame rather than spinning it with Earth or scrolling it with camera translation.
- Use the scene timestamp to place Earth, the Moon and Roman and orient Earth in that frame. When the clock changes, update the foreground geometry for that time. Allow Earth and the Moon to block the backdrop where they cross the view.
- In Roman focus mode, orbit the camera around Roman with Earth and the Moon still in the scene. Provide a mouse- and keyboard-accessible Look toward Earth control and a framing preset that includes Roman, Earth and the Moon when their positions are available. Let the bodies leave the viewport naturally as the visitor pans. Preserve physical body scale, separation and sky directions. Use optional subtle glows or labeled markers to reveal small Earth and Moon silhouettes without changing their scale.
- Keep the galactic band visible while preserving contrast for orbit lines, labels and the white replay frame. Use a smaller initial texture and load higher detail if useful.

## Implementation steps

1. Select a credited panorama with a documented projection and orientation.
2. Register the panorama to the shared celestial frame and check known landmarks.
3. Add Roman framing and Look toward Earth controls.
4. Test shared Earth and replay views, occlusion and performance.

## Acceptance criteria

- In desktop Chrome, select Roman, use the framing preset, and orbit the camera. Earth and the Moon move across the view consistently with the camera angle and their positions. Looking toward Earth brings its direction back into view.
- Compare the galactic center and one other identifiable sky landmark to a trusted sky view. Check the alignment in both the Roman focus view and observation replay, including a target with a verified footprint.
- Switching between Now and a dated replay changes the foreground positions where data is available. Sky landmarks remain registered to the same celestial coordinates.
