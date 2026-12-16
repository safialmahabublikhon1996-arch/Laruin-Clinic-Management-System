# Module: Payment (`modules/payment/`)

Billing/payment: invoice from consultation + tests, discount, paid/due, cash/bKash/Nagad/card. Invoice math in `logic.js`.

- **API:** GET/POST /api/invoices, PUT/DELETE /api/invoices/:id
- **Owns data:** invoices
- **Files:** `index.js` (routes + seed), `logic.js` (pure logic, unit-tested), `view.js` (browser view)
- **Change rule:** one PR per change to this module; do not edit other modules in the same PR. See `CONTRIBUTING.md` and `docs/MODULES.md`.
