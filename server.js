'use strict';
/* Laruin Clinic Management System — original MVP, Node built-ins only.
   Run: `node server.js`  (PORT env var to change port, default 4173)
   Architecture: a small core (core/store, core/router, core/crud) plus one
   folder per feature under modules/. This file only wires them together.
   WARNING: demo auth only (role switcher). Do NOT store real patient data
   until real authentication, authorization, audit log and backups exist. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createStore } = require('./core/store');
const { Router } = require('./core/router');
const modules = require('./modules');
const toggle = require('./core/module-toggle');

const PORT = process.env.PORT || 4173;
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'data', 'db.json');
const today = () => new Date().toISOString().slice(0, 10);

/* Seed = merge of every module's seed(today). Clearly-labelled sample data. */
const seedData = Object.assign({}, ...modules.map(m => (m.seed ? m.seed(today()) : {})));
for (const m of modules) for (const c of m.collections) seedData[c] = seedData[c] || [];
const store = createStore(DB_FILE, seedData);
/* Existing db.json from an older version may miss newer collections. */
for (const m of modules) for (const c of m.collections) store.db[c] = store.db[c] || [];
store.db.settings = store.db.settings || seedData.settings;
/* SaaS toggle state: initialise for old DBs (all modules on = full hospital),
   and backfill any module added since the DB was created. */
{
  const problems = toggle.validateCatalog(modules);
  if (problems.length) console.error('Module catalog problems:', problems.join('; '));
  const state = toggle.resolveState(modules, store.db.settings);
  if (store.db.settings.package !== state.package ||
      JSON.stringify(store.db.settings.modules) !== JSON.stringify(state.enabled)) {
    store.db.settings.package = state.package;
    store.db.settings.modules = state.enabled;
    store.save();
  }
}

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}
function readBody(req) {
  return new Promise(resolve => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); } });
  });
}

const ctx = {
  db: store.db,
  moduleEnabled: name => toggle.isEnabled(modules, store.db.settings, name),
  moduleCatalog: () => toggle.moduleCatalog(modules, store.db.settings),
  setModuleEnabled: (name, enabled, opts) => toggle.setModule(modules, store.db.settings, name, enabled, opts),
  applyPackage: packageId => toggle.applyPreset(modules, packageId),
  save: store.save,
  send,
  readBody,
  id: () => crypto.randomUUID().slice(0, 8),
  today,
};

const router = new Router();
/* Each module registers through a scoped router so its routes are tagged
   with the module name — that tag is what the toggle gate checks. */
for (const m of modules)
  m.register({ add: (method, pattern, handler) => router.add(method, pattern, handler, m.name) });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
function serveFile(res, full) {
  if (!fs.existsSync(full)) return send(res, 404, 'Not found', 'text/plain');
  return send(res, 200, fs.readFileSync(full, 'utf8'), MIME[path.extname(full)] || 'text/plain');
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) return router.handle(ctx, req, res, url);
  /* Each module's browser view is served from its own folder:
     GET /modules/<name>/view.js  ->  modules/<name>/view.js  (nothing else) */
  const viewMatch = url.pathname.match(/^\/modules\/([a-z0-9-]+)\/view\.js$/);
  if (viewMatch) return serveFile(res, path.join(__dirname, 'modules', viewMatch[1], 'view.js'));
  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const full = path.join(__dirname, 'public', path.normalize(file));
  if (!full.startsWith(path.join(__dirname, 'public'))) return send(res, 404, 'Not found', 'text/plain');
  return serveFile(res, full);
});

if (require.main === module)
  server.listen(PORT, () => console.log(`Laruin Clinic Management System: http://localhost:${PORT}`));
module.exports = server;
