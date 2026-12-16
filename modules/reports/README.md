# Module: Reports (`modules/reports/`)

Daily collection, due list, test-wise revenue. Read-only over other modules' data.

- **API:** GET /api/reports
- **Owns data:** none (reads invoices/testOrders/tests)
- **Files:** `index.js` (routes + seed), `logic.js` (pure logic, unit-tested), `view.js` (browser view)
- **Change rule:** one PR per change to this module; do not edit other modules in the same PR. See `CONTRIBUTING.md` and `docs/MODULES.md`.
