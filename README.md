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

> **Name note:** "Laruin" spelling is to be confirmed by the project owner.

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
CI runs the same tests on push/PR (`.github/workflows/ci.yml`).

## Modules

Every feature is its own module under `modules/`, so it can be changed in
its own pull request without conflicting with other features. See
[`docs/MODULES.md`](docs/MODULES.md) for the module contract.

| Module folder | Feature | Owns data |
|---|---|---|
| `modules/dashboard/` | Counts, today's collection, waiting queue, low-stock alerts | — (reads others, via a documented data contract) |
| `modules/patients/` | Patient registry: add / list / search, blood group | `patients` |
| `modules/doctors/` | Specialty, chamber, consultation fee, days/time | `doctors` |
| `modules/appointments/` | Booking with automatic per-doctor daily serial | `appointments` |
| `modules/opd-prescription/` | OPD visits, Bengali dosage instructions, advised tests | `visits` |
| `modules/diagnostics/` | Test catalog (BDT), sample status flow, result entry | `tests`, `testOrders` |
| `modules/payment/` | Invoice, discount, paid/due, cash/bKash/Nagad/card | `invoices` |
| `modules/inventory/` | Medicine stock, batch, expiry, reorder alerts | `medicines` |
| `modules/reports/` | Daily collection, due list, test-wise revenue | — (read-only) |
| `modules/users-roles/` | Demo users/roles (admin…accountant) | `users` |
| `modules/settings/` | Clinic name, address, phone, currency | `settings` |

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
- No prescription print/PDF, no SMS/WhatsApp reminders, no payment-gateway
  integration (bKash/Nagad/card are recorded as method labels only), no data
  encryption.

Before real patient data: real login + per-role permissions, a proper
database (e.g. PostgreSQL/SQLite), audit log, backups, HTTPS, and access
control per clinic.

## Roadmap (phase 2)

IPD/bed management, blood bank, ambulance, HR & payroll, prescription
printing, SMS/WhatsApp reminders, real auth + database, multi-branch
support — each as its own module, each in its own PR.

## License

MIT — see [`LICENSE`](LICENSE). Copyright (c) 2026 Safial Mahabub Likhon.
