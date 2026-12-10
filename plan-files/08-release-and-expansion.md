# Story 08 — Grow the catalog and verify the release

As a visitor, I want the site to stay responsive and tell me when its observations and positions were updated.

## Plan

- Deliver in three milestones: one verified Roman replay, one verified replay per mission with all three selectable in 3D, then a public launch with three featured images and verified replays per mission. Expand the searchable catalog through manual additions.
- At launch, manually add and review catalog entries and featured picks in a versioned catalog that the site can serve directly. For each addition, check public access, stable archive ID, capture time, preview and credits, and replay metadata. Publish the reviewed catalog with the site. Show the last update date and coverage by mission.
- Revisit automatic archive imports and featured selection when additions become time-consuming. At that point, evaluate paging, rate limits, retries, deduplication, release checks and keeping the last successful catalog available during an outage.
- Generate or source preview sizes permitted by product terms. Keep original high-volume products with source archives and link out. Determine storage, processing and hosting budgets before adding full-resolution mosaics.
- Before launch, measure initial Earth loading, gallery interaction and replay in desktop Chrome on a representative desktop. Set explicit budgets from those measurements. Test mouse, keyboard, reduced motion, 3D fallback, unavailable imagery and stale trajectories. Plan mobile, touch and cross-browser validation after launch.
- Prove the mission registry can add another observatory with its own archive and trajectory coverage without redesigning the main navigation.

## Implementation steps

1. Document manual catalog additions and featured picks.
2. Verify replay, alignment and details for all nine launch entries.
3. Test desktop Chrome performance, keyboard controls and failure states.
4. Verify the published GitHub Pages URL loads directly and after refresh. In desktop Chrome, check Earth, at least one Roman replay, and a planetary gallery. Test image and exposure links in a fresh tab.
5. Record the deployment run, deployed commit SHA, artifact size, and rollback steps. Restore a known-good revision on main and rerun the Pages workflow if a rollback is needed.
6. Check that gallery coverage and update dates are visible, missing previews lead to usable details or archive records, and dated captures are distinguishable from publication dates.

## Acceptance criteria

- The launch walkthrough covers Now, telescope selection, gallery and return to Now for all three missions. Verify replay, image alignment and details for all nine featured images.
- A maintainer can add a public observation and change a featured pick through the documented manual workflow. A duplicate ID or inaccessible product is caught in review before publishing.
- Published coverage describes the included missions, imaging product types, date range and update status. The deployment meets the agreed desktop Chrome performance budgets.
