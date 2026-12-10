# Story 02 — Track each telescope at a requested time

As a visitor, I want to see where each telescope is now and where the selected telescope was during an observation when public trajectory data covers that time.

## Plan

- Evaluate NASA/JPL Horizons for by-mission coverage during two windows, the current time and the archive sample times. Record the source, time bounds, whether the trajectory is reconstructed or predicted when known, and the timestamp used.
- For Hubble, evaluate a timestamped orbital-element feed and standard propagation for current position if needed. Check historical elements or mission orbit products separately. Establish a valid interpolation or propagation interval and never run today's elements backward across years of observations.
- Normalize coordinates into a documented Earth-centered frame and units. Specify how Earth rotation, Sun direction, time-scale conversions and scene axes are handled. Keep actual distances separate from marker sizes and display scaling.
- Keep Now aligned to the current UTC clock by interpolating between timestamped samples inside a validated published trajectory window. Compare historical and forward coverage for Roman first. Label predicted samples, show when the source solution was retrieved and when coverage ends, refresh on a cadence appropriate to each mission, and stop at the validated boundary. Fetch and cache outside the visitor browser under the [JPL fair-use policy](https://ssd-api.jpl.nasa.gov/doc/index.php).
- Define update cadence, tolerances and maximum source age separately by mission after comparing samples against an independent reference or known coordinates. Cache trajectory windows centrally so visitors do not each request upstream data.
- Use a mission registry with display name, identifiers, trajectory source, supported dates, orbit context and archive capabilities. Allow an unavailable or stale position while retaining access to the mission catalog.

## Implementation steps

1. Identify public trajectory sources for all three missions.
2. Retrieve historical and current samples and record their coverage and frames.
3. Normalize to Earth-centered coordinates and check independent reference points.
4. Cache samples, connect them to the clock and test unavailable and predicted states.

## Acceptance criteria

- For each mission, compare known-time results in the same frame, origin, units and time scale against a trusted reference and document the measured difference.
- The interface identifies current-time values as estimates and displays their timestamp. Stale, predicted and unavailable data have clear states.
- The application never invents a trajectory outside verified coverage. A historical replay still opens from pointing metadata when a historical spacecraft position is unavailable.

## Sources

- [JPL Horizons manual and spacecraft trajectory limitations](https://ssd.jpl.nasa.gov/horizons/manual.html)
- [JPL Horizons API documentation](https://ssd-api.jpl.nasa.gov/doc/horizons.html)
