# Module: Dashboard (`modules/dashboard/`)

Counts, today's collection, waiting queue, low-stock alerts. Depends only on the data contract in `docs/MODULES.md` — keep this module and feed it the same contract from another system to reuse the dashboard.

- **API:** GET /api/dashboard
- **Owns data:** none (reads other collections)
- **Files:** `index.js` (routes + seed), `logic.js` (pure logic, unit-tested), `view.js` (browser view)
- **Change rule:** one PR per change to this module; do not edit other modules in the same PR. See `CONTRIBUTING.md` and `docs/MODULES.md`.
