# Deployed Pages smoke test

Verified **2026-12-14** (UTC evening) against the live GitHub Pages site in Cursor’s Chromium browser (desktop layout).

## Deploy record

| Item | Value |
| --- | --- |
| Site | https://skyframe-observatory.github.io/skyframe/ |
| Workflow | [Deploy SkyFrame Observatory to GitHub Pages](https://github.com/skyframe-observatory/skyframe/actions/workflows/deploy-pages.yml) |
| Run tested | [49444163840](https://github.com/skyframe-observatory/skyframe/actions/runs/49444163840) · **success** |
| Deployed commit | `90317135e0a1c27b860db93fffc111b7c7513f29` · *Refresh Trajectories + L2 Orbit* |
| Artifact | `github-pages` · **290,115,181 bytes** (~276.7 MiB) |
| Prior successful run | [49440672966](https://github.com/skyframe-observatory/skyframe/actions/runs/49440672966) · `46cb697dea9e` · artifact 290,123,109 bytes |

## Checklist results

| Check | Result |
| --- | --- |
| Earth home view loads | Pass · Missions / Orbits / Now / clock present |
| Direct link + refresh | Pass · `#replay=fornax` and `?refresh=1#replay=fornax` restore Fornax A with visit controls |
| Planetary gallery (Mars) | Pass · mission list, HiRISE / rover entries, Replay approach / orbit controls |
| Planetary gallery (Jupiter) | Pass · Inspect Jupiter, moon catalog, ring note |
| Nine featured telescope replays | Pass · deep links open with **Return to Now** for `fornax`, `carina`, `lmc`, `heic2608a`, `heic2607a`, `heic2018b`, `heic1501b`, `webb-centaurus-a-crop-nircam-and-miri-image`, `webb-arp-107-nircam-and-miri-image` |
| Roman mosaic component | Pass · Fornax A framed mosaic, visit slider / Previous / Next / Play visits |
| Now | Pass · clock control present after returning from replay |
| Return to Now | Pass · leaves `#replay=…`, restores Earth exploration |
| Skip camera move | Present in UI when `slewing` · with `prefers-reduced-motion: reduce` emulated, moves finish without showing Skip (expected) |
| Keyboard / screen-reader surface | Pass · view help announces arrow keys and zoom; Missions headings, `role=status`, nav landmarks present |
| Reduced motion | Pass · emulated `prefers-reduced-motion: reduce`; long camera moves do not linger on Skip |
| Unavailable imagery / replay | Pass · `#replay=not-a-real-replay` shows `role=status` “That replay is unavailable.” |
| Stale / coverage trajectories | Pass · Roman shows live coverage text (`JPL trajectory samples · Dec 15, 2026 – Jan 16, 2027 UTC`) and predicted range |
| No-3D fallback | Pass · `.canvas-fallback` copy remains in DOM (“3D is unavailable…”) for WebGL failure; WebGL canvas was available in this browser |

## Rollback procedure

1. Open the failed or unwanted [Actions deploy run](https://github.com/skyframe-observatory/skyframe/actions/workflows/deploy-pages.yml) and note the bad `head_sha`.
2. Reset `main` to the last known-good commit (example: `46cb697dea9e` or another green deploy SHA) **or** revert the bad commit with a new commit on `main`.
3. Push to `main` so **Deploy SkyFrame Observatory to GitHub Pages** rebuilds and publishes.
4. Confirm the new run succeeds and hard-refresh https://skyframe-observatory.github.io/skyframe/ (cache-bust with `?v=<sha>` if needed).
5. Optional: from Actions, re-run a prior successful workflow only if GitHub still retains its Pages artifact; otherwise rebuild from the restored commit.

Do **not** force-push `main` unless the team explicitly chooses that recovery path.
