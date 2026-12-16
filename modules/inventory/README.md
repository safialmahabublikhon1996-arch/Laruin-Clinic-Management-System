# Module: Pharmacy & Inventory (`modules/inventory/`)

Medicine stock, batch, expiry, reorder level, low-stock and expiring alerts. Alert logic in `logic.js`.

- **API:** GET/POST /api/medicines, PUT/DELETE /api/medicines/:id
- **Owns data:** medicines
- **Files:** `index.js` (routes + seed), `logic.js` (pure logic, unit-tested), `view.js` (browser view)
- **Change rule:** one PR per change to this module; do not edit other modules in the same PR. See `CONTRIBUTING.md` and `docs/MODULES.md`.
