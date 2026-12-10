# Story 05 — Travel back to an observation

As a visitor, I want selecting an image to take me to the time it was captured and turn my view toward the observed part of the sky.

## Plan

- Change the simulation clock from Now to Replay. Display the observation start and end in UTC after converting from the documented source time scale. For a single exposure, use mid-exposure as the proposed initial view and label it. Preserve the full interval in the details.
- Position the viewing origin at the telescope for that epoch when trajectory data covers it. Aim from observed pointing or product world coordinate metadata. Show the telescope position in the replay transition and Technical details when verified. When the position is unavailable, label the experience Sky-only replay and open at the verified sky direction or footprint.
- Open a mosaic on the whole published image, its combined footprint and its documented capture date range. Add an Explore exposures control when contributing exposures can be verified in the archive. When only a range is known, present the sky footprint and that range. See [the mosaic exposure explorer](10-mosaic-exposures.md).
- Fly the camera from the current view to the telescope location at the replay epoch when verified, then aim toward the observation. In sky-only replay, transition directly to the verified direction. Give visitors free pan and zoom after arrival. Provide Skip, immediate transitions under reduced motion, and a Return to Now action that restores the current clock and mission.
- Describe the timestamp as when the telescope received the light. Report object distance or lookback time only when sourced, with separate labels.

## Implementation steps

1. Resolve the UTC observation interval, pointing and available spacecraft position.
2. Switch to Replay and show the capture instant or range.
3. Fly to the verified position or open the sky-only view.
4. Add Skip, free pan and zoom, and Return to Now. Verify keyboard operation.

## Acceptance criteria

- The Roman reference observation opens at the expected replay time, with the rendered direction independently checked against an archive sky viewer.
- Returning to Now restores current-time tracking. Missing position, missing pointing and multiple capture dates each have an explicit, usable state.
- Shared links restore the selected observation and component, if any, without changing the meaning of its timestamp.
