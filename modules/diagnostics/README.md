# Module: Diagnostic Tests (`modules/diagnostics/`)

Test catalog (BDT prices), test orders, sample status flow ordered → collected → processing → reported → delivered, result entry. Flow logic in `logic.js`.

- **API:** GET/POST /api/tests, /api/testOrders (+ PUT/DELETE /:id)
- **Owns data:** tests, testOrders
- **Files:** `index.js` (routes + seed), `logic.js` (pure logic, unit-tested), `view.js` (browser view)
- **Change rule:** one PR per change to this module; do not edit other modules in the same PR. See `CONTRIBUTING.md` and `docs/MODULES.md`.
