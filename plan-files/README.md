# Plan files

Notes for running and growing SkyFrame Observatory. Start with the backlog.

| File | Use it for |
| --- | --- |
| [BACKLOG.md](BACKLOG.md) | Open work only: release checks, telescope galleries, and ideas for new missions, bodies, and features. Finished items are deleted. |
| [ARCHIVE-WORKFLOW.md](ARCHIVE-WORKFLOW.md) | How an image gets into the gallery for each mission, plus a generated catalog coverage table. Refresh it with `python scripts/catalog-coverage.py --write`. |
| [SKY-REGISTRATION.md](SKY-REGISTRATION.md) | Generated report on whether each image sits at the right place and orientation on the sky. Refresh it with `python scripts/validate-sky-registration.py --report`. |
| [TRAJECTORY-REFRESH.md](TRAJECTORY-REFRESH.md) | Weekly spacecraft trajectory refresh: sources, coverage, and alignment tolerances. |
| [PERFORMANCE.md](PERFORMANCE.md) | Lab baseline, budgets, and hosting options for the viewer. |
| [SMOKE-TEST.md](SMOKE-TEST.md) | Checklist results from the last deployed Pages test, and the rollback procedure. |
