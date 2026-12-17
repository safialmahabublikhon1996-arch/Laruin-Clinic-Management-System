# Module: Settings (`modules/settings/`)

Clinic name, address, phone, currency — plus the SaaS **Modules & Packages** screen (Basic Clinic / Diagnostic Centre / Full Hospital presets and per-module on/off; disabled = hidden + API closed, data preserved).

- **API:** GET/PUT /api/settings; GET /api/modules, PUT /api/modules/:name, POST /api/modules/preset (rules in `core/module-toggle.js`)
- **Owns data:** settings (object, not a collection)
- **Files:** `index.js` (routes + seed), `view.js` (browser view)
- **Change rule:** one PR per change to this module; do not edit other modules in the same PR. See `CONTRIBUTING.md` and `docs/MODULES.md`.
