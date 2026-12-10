# Story 15 — Evaluate hosting and image performance

As the project owner, I want sharp images and smooth 3D navigation with low hosting costs and a simple deployment.

## Plan

- Evaluate GitHub Pages first for the static site and manual catalog. Check asset base paths, direct observation links and current storage, bandwidth and repository visibility constraints. Keep the final host decision open until a representative Roman replay has been measured.
- Use small thumbnails, a sharp desktop preview loaded on selection and higher detail loaded on demand. Evaluate linking to the official deep-zoom viewer first. Compare hosting image tiles separately if in-site zoom needs more resolution and source terms permit reuse.
- Serve cached trajectory files with the site or a separate static asset host. Evaluate a scheduled publishing workflow for refreshing the trajectory files if the required freshness exceeds what manual file updates can support. Keep observation curation manual. Follow JPL fair-use rules and fetch outside the visitor browser.
- Compare Pages with a static site plus object storage and CDN, and with a hosting platform that supports scheduled jobs or a lightweight backend if needed. Estimate monthly storage, transfer, request and build costs from measured asset sizes and plausible traffic. Compare maintenance, deployment and stale-data behavior.
- On representative desktop Chrome hardware, measure first interaction, frame times during the camera flight and while imagery loads, and bytes transferred for a Roman replay. Include a full mosaic and the Milky Way backdrop. Set acceptance budgets from those measurements and test under a slower connection.

## Implementation steps

1. Measure asset sizes and first replay performance in desktop Chrome.
2. Test the static build and shared links on GitHub Pages.
3. Compare browser-sized previews, optional deep zoom and separate media hosting.
4. Estimate costs and choose a host from quality, motion and trajectory freshness measurements.

## Acceptance criteria

- Document the lowest-cost option that meets the measured image quality, motion and trajectory freshness targets, with the conditions that would justify changing hosts.
- The prototype remains interactive while higher-resolution imagery loads, and attribution and archive links stay visible.
- Verify a shared replay link after a test deployment and verify that a failed trajectory update leaves the last usable published data accessible with its freshness status.

## Sources

- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [NASA/JPL API fair-use policy](https://ssd-api.jpl.nasa.gov/doc/index.php)
