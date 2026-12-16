# Module: Appointments (`modules/appointments/`)

Booking with automatic per-doctor daily serial; waiting/done/cancelled. Serial logic in `logic.js`.

- **API:** GET/POST /api/appointments, PUT/DELETE /api/appointments/:id
- **Owns data:** appointments
- **Files:** `index.js` (routes + seed), `logic.js` (pure logic, unit-tested), `view.js` (browser view)
- **Change rule:** one PR per change to this module; do not edit other modules in the same PR. See `CONTRIBUTING.md` and `docs/MODULES.md`.
