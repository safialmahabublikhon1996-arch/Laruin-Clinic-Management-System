# Module architecture

Laruin is built so that **each feature can be changed, reviewed and merged
independently** — one feature, one pull request, no conflicts with other
features. This document is the contract that makes that possible.

## Layout

```
server.js              wiring only: builds seed, registers modules, serves files
core/
  store.js             JSON-file persistence (swap for a real DB later)
  router.js            tiny route matcher
  crud.js              generic collection CRUD with per-module hooks
modules/
  index.js             registry: the ONE list of modules, in sidebar order
  dashboard/  patients/  doctors/  appointments/  opd-prescription/
  diagnostics/  payment/  inventory/  reports/  users-roles/  settings/
    index.js           routes + seed data for this feature
    logic.js           pure business logic (only where the feature has any)
    view.js            browser view, registers itself with the core UI
    README.md          what this module owns
public/
  index.html           shell + one <script> line per module view
  js/core.js           browser core: api, cache, helpers, view registry
  styles.css
test/<module>.test.js  unit tests per module
```

## The module contract

Every module exports exactly this shape from `modules/<name>/index.js`:

```js
module.exports = {
  name: 'inventory',          // unique, kebab-case, matches the folder
  toggle: {                   // REQUIRED: registers the module in the SaaS toggle system
    label: 'Pharmacy & Inventory', view: 'Pharmacy & Inventory', // view = sidebar label
    category: 'Pharmacy', description: 'Medicine stock, expiry, alerts.',
    core: false,              // core modules (dashboard, settings) can never be disabled
    dependsOn: [],            // modules that must be on for this one to work
    packages: ['diagnostic-centre', 'full-hospital'], // presets that include it
  },
  collections: ['medicines'], // data collections this module OWNS (may be [])
  seed(today) { return { medicines: [ /* sample rows */ ] }; },  // optional
  register(router) { /* add routes under /api/<own-resource> only */ },
};
```

Rules that keep PRs conflict-free:

1. **One module owns its data.** A collection belongs to exactly one module
   (enforced by `test/registry.test.js`). Other modules may *read* it via
   `ctx.db`, never write it.
2. **Routes stay in your namespace.** A module registers only
   `/api/<its-own-resource>` routes.
3. **Pure logic in `logic.js`.** No I/O, no `ctx`. Other modules may import
   your `logic.js` (e.g. dashboard/reports import payment's `collectionOn`),
   so treat its exports as a public API: don't rename/remove without updating
   importers in the same PR.
4. **Views are self-contained.** `view.js` registers one view via
   `Laruin.registerView(label, { render(ctx), bind(ctx) })` and uses only the
   helpers on `ctx` (`api, cache, esc, bdt, today, nameOf, opts, form, field,
   select, table, bindForm, post, numify, refresh`). Never reach into another
   module's view.
5. **Shared files are append-only, one line each.** Adding a module touches
   exactly two shared files, one line each: `modules/index.js` (registry) and
   `public/index.html` (view script). Everything else lives in your folder.
   That is what lets PRs merge serially without conflicts.
6. **Core changes are their own PR.** Anything under `core/`, `server.js`,
   `public/js/core.js` or `public/styles.css` is a separate PR from feature
   work, because every module depends on it.

## Dashboard data contract (reusing the dashboard elsewhere)

The dashboard is deliberately decoupled: `modules/dashboard/logic.js` exports
a pure `buildDashboard(data, today)` and the view depends only on the
`GET /api/dashboard` response shape. To keep this dashboard and combine it
with a different management system's features, provide the same shape from
that system (an adapter is enough — missing collections count as empty):

**Input** (`data`, all fields optional):

```js
{
  patients: [], doctors: [], appointments: [], visits: [], tests: [],
  testOrders: [], invoices: [], medicines: [], users: [],
  settings: { clinicName, address, phone, currency }
}
// appointments item: { date: 'YYYY-MM-DD', status: 'waiting'|..., serial, patientId, doctorId, complaint }
// invoices item:     { date, paid, payments: [{ date, amount, method }] }
// medicines item:    { stock, reorderLevel, expiry: 'YYYY-MM-DD' }
```

**Output** (`GET /api/dashboard`, stable shape):

```js
{
  counts: { patients, doctors, appointments, visits, tests, testOrders,
            invoices, medicines, users },   // numbers
  todayCollection: 900,                     // BDT collected today
  queue: [ /* today's waiting appointments */ ],
  lowStock: [ /* medicines at/below reorder level */ ],
  expiring: [ /* medicines expired or expiring within 30 days */ ],
  settings: { clinicName, address, phone, currency }
}
```

Covered by `test/dashboard.test.js`, including the missing-collections case.

## SaaS modules & packages (toggle system)

Every module can be enabled/disabled per client from **Settings > Modules &
Packages**, like SaaS packages. Presets: **Basic Clinic** (no diagnostics
lab, no pharmacy stock), **Diagnostic Centre** (tests + inventory, no OPD
prescription), **Full Hospital** (everything, including hospital-only
modules such as IPD/ambulance/blood bank as they are added). Any manual
change makes the package `custom`.

Rules (pure logic in `core/module-toggle.js`, state in
`settings.package` / `settings.modules`):

- Disabled module = hidden from the sidebar/dashboard, its API returns
  `403 { code: 'module_disabled' }`, and **its data is preserved** untouched.
- Enabling a module auto-enables its `dependsOn` modules.
- Disabling a module that enabled modules depend on is refused (`409` with
  the dependent list) unless the user confirms cascade-disable.
- Core modules (dashboard, settings) can never be disabled.
- Billing works without pharmacy/IPD: only pharmacy line items need the
  inventory module, and they are refused with a clear message while it is off.
- API: `GET /api/modules`, `PUT /api/modules/:name {enabled, cascade?}`,
  `POST /api/modules/preset {package}`. Generic `PUT /api/settings` cannot
  change package/modules.
- A newly added module defaults to its membership in the client's current
  package, so hospital-only modules stay off for Basic Clinic clients.

## Adding a new module

1. Create `modules/<name>/` with `index.js`, `view.js`, `README.md`
   (copy a small module like `doctors/` as a template).
2. Add one line to `modules/index.js` and one `<script>` line to
   `public/index.html`, in the sidebar position you want. Include the
   `toggle` metadata above (label/view/category/dependsOn/packages) so the
   module registers itself in the toggle system and package presets.
3. Add `test/<name>.test.js` for any logic in `logic.js`.
4. Open one PR: branch `feature/<name>-<short-description>`.
