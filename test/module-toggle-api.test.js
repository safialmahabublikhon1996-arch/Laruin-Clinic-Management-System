'use strict';
/* API integration: SaaS toggle gating end to end on the real server. */
const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PORT = 49174;
const BASE = `http://127.0.0.1:${PORT}`;
let proc, dbFile;
const call = async (method, p, body) => {
  const r = await fetch(BASE + p, { method, headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, data: await r.json().catch(() => ({})) };
};

test.before(async () => {
  dbFile = path.join(os.tmpdir(), `laruin-toggle-test-${process.pid}.json`);
  proc = spawn(process.execPath, ['server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(PORT), DB_FILE: dbFile },
    stdio: 'ignore',
  });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(BASE + '/api/modules'); if (r.ok) return; } catch {}
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('server did not start');
});
test.after(() => { proc.kill(); fs.rmSync(dbFile, { force: true }); });

test('default: full-hospital, all modules enabled, catalog complete', async () => {
  const c = await call('GET', '/api/modules');
  assert.equal(c.data.package, 'full-hospital');
  assert.equal(c.data.packages.length, 3);
  assert.ok(c.data.modules.length >= 11 && c.data.modules.every(m => m.enabled));
  assert.ok(c.data.modules.find(m => m.name === 'payment').dependsOn.includes('patients'));
});

test('basic-clinic preset: diagnostics+inventory API closed (403), data preserved, billing still works', async () => {
  const before = (await call('GET', '/api/medicines')).data.length;
  assert.ok(before > 0);
  const p = await call('POST', '/api/modules/preset', { package: 'basic-clinic' });
  assert.equal(p.data.package, 'basic-clinic');
  const med = await call('GET', '/api/medicines');
  assert.deepEqual([med.status, med.data.code, med.data.module], [403, 'module_disabled', 'inventory']);
  assert.equal((await call('GET', '/api/tests')).status, 403);
  assert.equal((await call('POST', '/api/testOrders', { patientId: 'p1', testId: 't1' })).status, 403);
  // Billing without pharmacy works; pharmacy item is refused clearly.
  const inv = await call('POST', '/api/invoices', { patientId: 'p1', doctorId: 'd1',
    items: [{ name: 'Consultation', type: 'consultation', qty: 1, price: 500 }], paid: 500 });
  assert.equal(inv.status, 201);
  const pharm = await call('POST', '/api/invoices', { patientId: 'p1',
    items: [{ name: 'Paracetamol', type: 'pharmacy', medicineId: 'm1', qty: 1, price: 2 }] });
  assert.equal(pharm.status, 400);
  assert.match(pharm.data.error, /Pharmacy & Inventory module is disabled/);
  // Dashboard reports enabled set; core/settings still reachable.
  const dash = await call('GET', '/api/dashboard');
  assert.ok(!dash.data.enabledModules.includes('inventory') && dash.data.enabledModules.includes('payment'));
  assert.equal((await call('GET', '/api/settings')).status, 200);
  // Re-enable: data exactly as before (preserved, not deleted).
  const on = await call('PUT', '/api/modules/inventory', { enabled: true });
  assert.equal(on.status, 200);
  assert.equal((await call('GET', '/api/medicines')).data.length, before);
});

test('dependency rules via API: blocked disable, cascade, core lock, settings bypass closed', async () => {
  await call('POST', '/api/modules/preset', { package: 'full-hospital' });
  const blocked = await call('PUT', '/api/modules/patients', { enabled: false });
  assert.equal(blocked.status, 409);
  assert.ok(blocked.data.dependents.includes('appointments'));
  assert.equal((await call('GET', '/api/patients')).status, 200, 'still on after refused disable');
  const cascade = await call('PUT', '/api/modules/patients', { enabled: false, cascade: true });
  assert.equal(cascade.status, 200);
  assert.equal((await call('GET', '/api/appointments')).status, 403);
  assert.equal((await call('GET', '/api/inventory/alerts')).status, 200, 'unrelated module stays on');
  const back = await call('PUT', '/api/modules/appointments', { enabled: true });
  assert.ok(back.data.changed.includes('patients'),
    'enabling appointments auto-enables patients (doctors was never off)');
  assert.equal((await call('GET', '/api/patients')).status, 200);
  assert.equal((await call('PUT', '/api/modules/settings', { enabled: false })).status, 400);
  assert.equal((await call('PUT', '/api/modules/nope', { enabled: true })).status, 404);
  assert.equal((await call('POST', '/api/modules/preset', { package: 'gold' })).status, 400);
  const bypass = await call('PUT', '/api/settings', { package: 'basic-clinic', modules: { patients: false } });
  assert.notEqual(bypass.data.package, 'basic-clinic', 'generic settings PUT cannot change package');
  assert.equal((await call('GET', '/api/patients')).status, 200);
});
