# Laruin Clinic Management System

An original, modular, community-developed management system for small clinics
and diagnostic centres — patients, appointments, OPD prescriptions,
diagnostic tests, payment, pharmacy inventory and reports, in BDT.

Built from scratch with original code and UI. Feature categories (patient,
appointment, diagnostic, pharmacy, billing…) are general clinic-workflow
concepts; no code, text, design, or assets were copied from any commercial
product.

All seed data is **clearly labelled sample/demo data** — not real patients,
not client results or reviews.

## Run

Requires Node.js 18+ (tested on Node 24). No dependencies to install, no
paid services.

```bash
node server.js        # or: npm start
```

Open http://localhost:4173 (set `PORT` env var to change).

## Test

```bash
npm test              # node --test
```

Unit tests live per module in `test/<module>.test.js` and cover billing
total/discount/due, appointment serials, diagnostic status flow, low-stock
and expiry detection, daily collection, test-wise revenue, the dashboard
data contract, and the module registry rules.
A CI workflow file (`.github/workflows/ci.yml`) is included in the source
tree; add it to the GitHub repository to run the same tests on push/PR.

## Packages (SaaS module toggle)

From **Settings > Modules & Packages** each client takes only the modules it
needs: **Basic Clinic**, **Diagnostic Centre**, or **Full Hospital** presets,
or any custom mix. A disabled module disappears from the menu, its API
closes, and its data is preserved for when it is switched back on. See
[`docs/MODULES.md`](docs/MODULES.md) for the rules.

## Modules

Every feature is its own module under `modules/`, so it can be changed in
its own pull request without conflicting with other features. See
[`docs/MODULES.md`](docs/MODULES.md) for the module contract.

| Module folder | Feature | Owns data |
|---|---|---|
| `modules/dashboard/` | Queue, today/7-day collection chart, due, doctor load, test status, alerts | — (reads others, via a documented data contract) |
| `modules/patients/` | Registry + click-through profile with full history, edit/delete | `patients` |
| `modules/doctors/` | Click-through profile (ID, specialty, chamber, fee, schedule), edit/deactivate | `doctors` |
| `modules/appointments/` | Full booking form, auto serial, status flow, date/doctor/status filters, edit/cancel | `appointments` |
| `modules/opd-prescription/` | Visits, multi-medicine prescription, Bengali dosage, printable pad | `visits` |
| `modules/diagnostics/` | Catalog add/edit with parameters, orders, sample flow, result entry, printable report | `tests`, `testOrders` |
| `modules/payment/` | Invoice (consultation+tests+pharmacy), partial payment, due collection, printable receipt | `invoices` |
| `modules/inventory/` | Medicine add/edit, stock in/out/sale/adjust, batch/expiry, low-stock + expired alerts, movements | `medicines`, `stockMovements` |
| `modules/reports/` | Date-range collection by method/day, due, doctor-wise, test-wise, stock/expiry | — (read-only) |
| `modules/users-roles/` | Demo users CRUD + intended permissions table (not enforced yet) | `users` |
| `modules/settings/` | Clinic identity, prefixes, print footer — saved and used in prints | `settings` |

The **dashboard is its own module with a stable data contract**
(`GET /api/dashboard`, documented in `docs/MODULES.md`), so the dashboard can
be kept as-is and combined with another management system's features later —
that system only has to provide the same contract.

## Architecture

- `server.js` — wiring only: merges module seeds, registers module routes,
  serves static files and each module's `view.js`
- `core/` — small shared core: `store.js` (JSON persistence), `router.js`,
  `crud.js` (generic collection CRUD with per-module hooks)
- `modules/index.js` — the one registry list of modules, in sidebar order
- `modules/<name>/` — `index.js` (routes + seed), `logic.js` (pure,
  unit-tested logic where applicable), `view.js` (browser view), `README.md`
- `public/` — page shell, browser core (`js/core.js`), styles; vanilla
  JS/CSS, no framework, no CDN
- Persistence: a single JSON file (`data/db.json`, git-ignored), seeded from
  the modules' sample data on first run

## Contributing — build it with us

This repository is public so a community can form around Laruin: anyone may
improve a module, fix a bug, or add a new feature module. The one big rule is
**one feature / one fix per pull request, in one module**, merged serially —
that is what keeps everyone's work conflict-free.

Start with [`CONTRIBUTING.md`](CONTRIBUTING.md) and
[`docs/MODULES.md`](docs/MODULES.md). Branch naming:
`feature/<module>-<short-name>`. Tests must pass. Bengali and English are
both welcome in issues.

## Honest MVP limits — read before real use

This is a **demo MVP, not a production medical record system**:

- **No real authentication.** The role switcher is a demo. Anyone who can
  reach the server can read/change everything. Do NOT enter real patient
  data yet.
- JSON file store: fine for demo/single-PC use; not safe for concurrent
  multi-user writes, no transactions, no audit trail, no automatic backup.
- Browser printing exists for prescription/report/receipt (window.print);
  no PDF generation, no SMS/WhatsApp reminders, no payment-gateway
  integration (bKash/Nagad/card are recorded as method labels only), no data
  encryption. Editing invoice items does not re-adjust pharmacy stock.

Before real patient data: real login + per-role permissions, a proper
database (e.g. PostgreSQL/SQLite), audit log, backups, HTTPS, and access
control per clinic.

## Roadmap (phase 2)

IPD/bed management, blood bank, ambulance, HR & payroll,
SMS/WhatsApp reminders, real auth + database, multi-branch
support — each as its own module, each in its own PR.

## License

MIT — see [`LICENSE`](LICENSE). Copyright (c) 2026 Safial Mahabub Likhon.
