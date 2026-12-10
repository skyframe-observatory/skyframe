# Story 03 — Explore Earth and select a telescope

As a visitor, I want to rotate and zoom around 3D Earth and select Roman, Webb or Hubble from the scene or a mission list.

## Plan

- Open directly on Earth in Now mode. Show the UTC clock and let visitors drag, zoom and use the keyboard as soon as the scene loads.
- Offer a near-Earth preset for Hubble and a wider Sun–Earth L2 region preset for Roman and Webb. Hubble orbits Earth. Webb travels around the Sun with Earth in the vicinity of L2, and Roman's mission operates in the L2 region. Drive each marker from its own trajectory.
- Include the Moon in the wider preset as a distance reference. Use its position at the displayed time. See [the Moon story](11-moon.md).
- Add a Show orbits toggle for all three missions with labeled paths. See [the orbit paths story](12-orbit-paths.md).
- Keep Earth and the Moon in the scene when focusing on Roman. Provide a shared framing preset and Look toward Earth control against the coordinate-aligned Milky Way. See [the Milky Way story](13-milky-way.md).
- Keep Earth and Moon dimensions and relative distances physically scaled in the main scene. Use optional subtle glows or markers centered on their true directions from the telescope viewpoint. Keep marker hit areas legible and show actual Earth-center distance when available.
- Focus on a telescope when its marker or accessible list entry is selected. Open its image browser and provide a return path that preserves mission context.
- Support desktop mouse, keyboard and reduced motion at launch. Defer touch-specific controls and mobile optimization. Offer a text mission list with timestamped position summaries when 3D is unavailable.

## Future enhancement - quick navigation

- Add a three-line menu button that opens a sidebar with Earth, Roman, Webb and Hubble. Selecting a destination jumps to its camera view and lets visitors pan or zoom immediately. Use verified telescope positions when available.

## Implementation steps

1. Create the textured globe and connect its orientation to the clock.
2. Add mouse and keyboard navigation and near and wide presets.
3. Connect telescope markers and mission list selections to the gallery.
4. Test focus, reset, reduced motion and the fallback list.

## Acceptance criteria

- All three missions are selectable even if one marker is hidden behind Earth, offscreen or unavailable.
- Presets make Hubble's orbital scale and the L2 region understandable. The visible clock and position status follow the selected view mode.
- Selecting and returning from a mission works with mouse and keyboard navigation in desktop Chrome.

## Sources

- [NASA Hubble and Webb orbit comparison](https://science.nasa.gov/mission/hubble/observatory/hubble-vs-webb/)
- [NASA Roman launch and mission trajectory](https://www.nasa.gov/news-release/nasas-dark-universe-seeking-nancy-grace-roman-space-telescope-launches/)
