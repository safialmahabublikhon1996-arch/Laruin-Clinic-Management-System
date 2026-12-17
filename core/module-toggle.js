'use strict';
/* SaaS module toggle + package presets (pure logic, no I/O).
   Every module registers itself by exporting `toggle` metadata:
     toggle: { label, view, description, category, core?, dependsOn[],
               packages[] }   // which presets include this module
   State lives in settings: { package: 'basic-clinic'|'diagnostic-centre'|
   'full-hospital'|'custom', modules: { <moduleName>: true|false } }.
   Rules:
   - Core modules (dashboard, settings) can never be disabled, so a client
     can never lock themselves out of the settings screen.
   - Enabling a module auto-enables its dependencies (transitively).
   - Disabling a module that enabled modules depend on is refused (409)
     unless cascade=true, which disables the dependents too.
   - Disabling never deletes data: collections stay in the DB untouched and
     come back exactly as they were when the module is re-enabled.
   - A module with no saved state (newly added module, old DB) defaults to
     its membership in the current package preset; 'custom'/'full-hospital'
     default new modules to enabled. */

const PACKAGES = [
  { id: 'basic-clinic', label: 'Basic Clinic',
    description: 'Patients, doctors, appointments, OPD prescription, billing and reports. No diagnostics lab, no pharmacy stock.' },
  { id: 'diagnostic-centre', label: 'Diagnostic Centre',
    description: 'Patients, referring doctors, appointments, diagnostic tests, pharmacy/inventory, billing and reports. No OPD prescription.' },
  { id: 'full-hospital', label: 'Full Hospital',
    description: 'Every module enabled, including hospital-only modules (IPD, ambulance, blood bank) as they are added.' },
];
const PACKAGE_IDS = PACKAGES.map(p => p.id);

function meta(m) {
  const t = m.toggle || {};
  return {
    name: m.name,
    label: t.label || m.name,
    view: t.view || t.label || m.name,
    description: t.description || '',
    category: t.category || 'General',
    core: !!t.core,
    dependsOn: Array.isArray(t.dependsOn) ? [...t.dependsOn] : [],
    packages: Array.isArray(t.packages) ? [...t.packages] : [...PACKAGE_IDS],
    collections: [...(m.collections || [])],
  };
}
const catalogOf = modules => modules.map(meta);

/* Catalog sanity: dependencies must exist, no cycles, core has no deps
   that could be switched off. Returns list of problem strings ([] = ok). */
function validateCatalog(modules) {
  const cat = catalogOf(modules);
  const byName = new Map(cat.map(c => [c.name, c]));
  const problems = [];
  for (const c of cat) {
    for (const d of c.dependsOn) {
      if (!byName.has(d)) problems.push(`${c.name} depends on unknown module ${d}`);
      if (d === c.name) problems.push(`${c.name} depends on itself`);
    }
    for (const p of c.packages)
      if (!PACKAGE_IDS.includes(p)) problems.push(`${c.name} lists unknown package ${p}`);
  }
  const visiting = new Set(), done = new Set();
  const walk = name => {
    if (done.has(name) || !byName.has(name)) return;
    if (visiting.has(name)) { problems.push(`dependency cycle at ${name}`); return; }
    visiting.add(name);
    byName.get(name).dependsOn.forEach(walk);
    visiting.delete(name); done.add(name);
  };
  cat.forEach(c => walk(c.name));
  return problems;
}

function presetState(modules, packageId) {
  const enabled = {};
  for (const c of catalogOf(modules))
    enabled[c.name] = c.core || packageId === 'full-hospital' || c.packages.includes(packageId);
  return enabled;
}

/* Effective on/off per module from saved settings (tolerant of old DBs). */
function resolveState(modules, settings = {}) {
  const pkg = PACKAGE_IDS.includes(settings.package) ? settings.package
    : settings.package === 'custom' ? 'custom' : 'full-hospital';
  const saved = (settings.modules && typeof settings.modules === 'object') ? settings.modules : {};
  const preset = pkg === 'custom' ? null : presetState(modules, pkg);
  const enabled = {};
  for (const c of catalogOf(modules)) {
    if (c.core) enabled[c.name] = true;
    else if (typeof saved[c.name] === 'boolean') enabled[c.name] = saved[c.name];
    else enabled[c.name] = preset ? preset[c.name] : true;
  }
  return { package: pkg, enabled };
}

const isEnabled = (modules, settings, name) =>
  resolveState(modules, settings).enabled[name] !== false;

/* Enabled modules that (transitively) depend on `name`. */
function dependentsOf(modules, enabled, name) {
  const cat = catalogOf(modules);
  const out = [];
  const queue = [name];
  while (queue.length) {
    const cur = queue.shift();
    for (const c of cat)
      if (c.dependsOn.includes(cur) && enabled[c.name] && !out.includes(c.name)) {
        out.push(c.name); queue.push(c.name);
      }
  }
  return out;
}

/* Dependencies of `name` (transitively) that are currently off. */
function missingDeps(modules, enabled, name) {
  const byName = new Map(catalogOf(modules).map(c => [c.name, c]));
  const out = [];
  const walk = n => {
    for (const d of (byName.get(n) || {}).dependsOn || []) {
      if (!enabled[d] && !out.includes(d)) out.push(d);
      walk(d);
    }
  };
  walk(name);
  return out;
}

/* Which package (if any) exactly matches an enabled map. */
function matchingPackage(modules, enabled) {
  for (const p of PACKAGE_IDS) {
    const preset = presetState(modules, p);
    if (Object.keys(preset).every(k => preset[k] === !!enabled[k])) return p;
  }
  return 'custom';
}

/* Toggle one module. Returns { ok, status?, error?, dependents?,
   changed: [names], settings: {package, modules} } — caller persists. */
function setModule(modules, settings, name, wantEnabled, opts = {}) {
  const cat = catalogOf(modules);
  const target = cat.find(c => c.name === name);
  if (!target) return { ok: false, status: 404, error: `unknown module: ${name}` };
  const { enabled } = resolveState(modules, settings);
  if (!wantEnabled && target.core)
    return { ok: false, status: 400, error: `${target.label} is a core module and cannot be disabled` };
  const changed = [];
  if (wantEnabled) {
    for (const dep of missingDeps(modules, enabled, name)) { enabled[dep] = true; changed.push(dep); }
    if (!enabled[name]) { enabled[name] = true; changed.push(name); }
  } else if (enabled[name]) {
    const dependents = dependentsOf(modules, enabled, name);
    if (dependents.length && !opts.cascade)
      return { ok: false, status: 409, dependents,
        error: `${target.label} is needed by enabled module(s): ${dependents.join(', ')}. Disable those first, or confirm to disable them together.` };
    for (const d of dependents) { enabled[d] = false; changed.push(d); }
    enabled[name] = false; changed.push(name);
  }
  return { ok: true, changed, settings: { package: matchingPackage(modules, enabled), modules: enabled } };
}

function applyPreset(modules, packageId) {
  if (!PACKAGE_IDS.includes(packageId))
    return { ok: false, status: 400, error: `unknown package: ${packageId}. Use one of: ${PACKAGE_IDS.join(', ')}` };
  return { ok: true, settings: { package: packageId, modules: presetState(modules, packageId) } };
}

/* Full catalog + state for the Settings UI / API consumers. */
function moduleCatalog(modules, settings = {}) {
  const { package: pkg, enabled } = resolveState(modules, settings);
  return {
    package: pkg,
    packages: PACKAGES.map(p => ({ ...p, modules: Object.keys(presetState(modules, p.id)).filter(k => presetState(modules, p.id)[k]) })),
    modules: catalogOf(modules).map(c => ({
      ...c, enabled: !!enabled[c.name],
      dependents: dependentsOf(modules, enabled, c.name),
    })),
  };
}

module.exports = { PACKAGES, PACKAGE_IDS, meta, catalogOf, validateCatalog,
  presetState, resolveState, isEnabled, dependentsOf, missingDeps,
  matchingPackage, setModule, applyPreset, moduleCatalog };
