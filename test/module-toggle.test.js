'use strict';
const test = require('node:test');
const assert = require('node:assert');
const modules = require('../modules');
const T = require('../core/module-toggle');

test('toggle: every module registers toggle metadata, catalog valid', () => {
  for (const m of modules) {
    assert.ok(m.toggle, `${m.name} missing toggle metadata`);
    assert.ok(m.toggle.label && m.toggle.view && m.toggle.description, `${m.name} toggle incomplete`);
  }
  const views = modules.map(m => m.toggle.view);
  assert.equal(new Set(views).size, views.length, 'duplicate view label');
  assert.deepEqual(T.validateCatalog(modules), []);
});

test('toggle: presets — basic clinic drops diagnostics/inventory, diagnostic drops OPD, full = all', () => {
  const basic = T.presetState(modules, 'basic-clinic');
  assert.deepEqual([basic.patients, basic.appointments, basic['opd-prescription'], basic.payment], [true, true, true, true]);
  assert.deepEqual([basic.diagnostics, basic.inventory], [false, false]);
  const diag = T.presetState(modules, 'diagnostic-centre');
  assert.deepEqual([diag.diagnostics, diag.inventory, diag['opd-prescription']], [true, true, false]);
  assert.ok(Object.values(T.presetState(modules, 'full-hospital')).every(Boolean));
  for (const p of ['basic-clinic', 'diagnostic-centre', 'full-hospital'])
    assert.equal(T.matchingPackage(modules, T.presetState(modules, p)), p);
});

test('toggle: core modules cannot be disabled; unknown module/package rejected', () => {
  assert.equal(T.setModule(modules, {}, 'settings', false).ok, false);
  assert.equal(T.setModule(modules, {}, 'dashboard', false).status, 400);
  assert.equal(T.setModule(modules, {}, 'nope', true).status, 404);
  assert.equal(T.applyPreset(modules, 'gold').ok, false);
});

test('toggle: enabling auto-enables dependencies; package becomes custom', () => {
  const off = T.applyPreset(modules, 'basic-clinic').settings; // diagnostics off
  const r = T.setModule(modules, off, 'diagnostics', true);
  assert.ok(r.ok && r.settings.modules.diagnostics);
  assert.equal(r.settings.package, 'custom'); // basic + diagnostics + no inventory
  const r2 = T.setModule(modules, { package: 'custom', modules: { patients: false, doctors: false, appointments: false } }, 'appointments', true);
  assert.deepEqual([r2.settings.modules.patients, r2.settings.modules.doctors, r2.settings.modules.appointments], [true, true, true]);
  assert.ok(r2.changed.includes('patients') && r2.changed.includes('doctors'));
});

test('toggle: disabling a needed module is blocked (409) unless cascade', () => {
  const r = T.setModule(modules, {}, 'patients', false);
  assert.equal(r.ok, false); assert.equal(r.status, 409);
  assert.ok(r.dependents.includes('appointments') && r.dependents.includes('payment'));
  const c = T.setModule(modules, {}, 'patients', false, { cascade: true });
  assert.ok(c.ok);
  assert.deepEqual([c.settings.modules.patients, c.settings.modules.appointments, c.settings.modules.payment, c.settings.modules.reports],
    [false, false, false, false], 'cascade disables transitive dependents');
  assert.equal(c.settings.modules.inventory, true, 'unrelated module untouched');
});

test('toggle: old DB / new module defaults follow current package', () => {
  const s = T.resolveState(modules, {}); // pre-toggle DB
  assert.equal(s.package, 'full-hospital');
  assert.ok(Object.values(s.enabled).every(Boolean));
  const basic = T.resolveState(modules, { package: 'basic-clinic', modules: {} });
  assert.equal(basic.enabled.diagnostics, false);
  const corrupt = T.resolveState(modules, { package: 'weird', modules: 'x' });
  assert.ok(Object.values(corrupt.enabled).every(Boolean), 'corrupt state falls back safely');
  const cat = T.moduleCatalog(modules, { package: 'basic-clinic', modules: T.presetState(modules, 'basic-clinic') });
  assert.equal(cat.packages.length, 3);
  assert.ok(cat.modules.find(m => m.name === 'settings').core);
});
