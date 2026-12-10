# Story 09 — Choose the release priorities

As the project owner, I want to make the experience and coverage decisions that shape the first build.

## Decided

- **Audience.** Design for curious visitors. Keep technical observation details one click away.
- **Historical position.** Show the verified telescope position at replay time when available. Otherwise, allow a labeled sky-only replay when the sky coordinates are verified.

- **Roman gallery.** Open on a few featured images, favoring recent captures. Browse public observations opens the full list currently added to the site.
- **Launch updates.** Add observations and choose featured images manually to keep costs and maintenance low. Revisit automation after the catalog grows.

- **Mosaic replay.** Open on the full image and its capture date range. When contributing exposures can be verified in the archive, let visitors explore them with a slider and a labeled list.

- **Launch platform.** Target desktop Chrome with mouse and keyboard. Defer mobile optimization, touch testing and other-browser validation.

- **Launch catalog.** Feature three images each for Roman, Hubble and Webb, for nine total. Verify a replay for each image before public launch.

- **Moon.** Include its time-aligned position in the wider view. Defer landing sites and named lunar features.

- **Roman first.** Start with Fornax A, Carina Nebula Complex and Large Magellanic Cloud Core. Consider other compatible First Images releases for manual catalog additions.
- **Camera and scale.** Fly to the telescope where data supports it, with Skip and free pan and zoom after arrival. Use realistic physical scale and optional locator glows.
- **Now and image quality.** Use the freshest validated trajectory coverage available, label predictions, and evaluate sharp images and smooth motion on a low-cost host. Evaluate GitHub Pages first.

## Implementation steps

1. Review the recorded launch decisions before starting a milestone.
2. Check affected stories against the agreed audience, platform and manual workflow.
3. Record any approved scope changes and update acceptance criteria.
4. Revisit deferred work after the first release.

## Working acceptance criteria

- Use the decisions above as the first-release scope.
- Update the affected stories once a decision changes a default. The first implementation milestone remains a single verified Roman replay.
