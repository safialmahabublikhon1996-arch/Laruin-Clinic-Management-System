'use strict';
/* API-level integration tests: spawn the real server on a temp DB. */
const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PORT = 49173;
const BASE = `http://127.0.0.1:${PORT}`;
let proc, dbFile;
const call = async (method, p, body) => {
  const r = await fetch(BASE + p, { method, headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, data: await r.json().catch(() => ({})) };
};

test.before(async () => {
  dbFile = path.join(os.tmpdir(), `laruin-test-${process.pid}.json`);
  proc = spawn(process.execPath, ['server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(PORT), DB_FILE: dbFile },
    stdio: 'ignore',
  });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(BASE + '/api/dashboard'); if (r.ok) return; } catch {}
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('server did not start');
});
test.after(() => { proc.kill(); fs.rmSync(dbFile, { force: true }); });

test('doctor create -> profile -> edit -> deactivate', async () => {
  const c = await call('POST', '/api/doctors', { name: 'Dr Test', specialty: 'ENT', fee: 700, chamber: 'R9' });
  assert.equal(c.status, 201);
  assert.match(c.data.code, /^D-/);
  const prof = await call('GET', `/api/doctors/${c.data.id}/profile`);
  assert.equal(prof.data.doctor.specialty, 'ENT');
  const e = await call('PUT', `/api/doctors/${c.data.id}`, { fee: 800, active: false });
  assert.deepEqual([e.data.fee, e.data.active], [800, false]);
});

test('patient create -> history -> edit', async () => {
  const c = await call('POST', '/api/patients', { name: 'Test Patient', age: 40, phone: '017' });
  assert.equal(c.status, 201);
  assert.match(c.data.code, /^P-/);
  const h = await call('GET', `/api/patients/${c.data.id}/history`);
  assert.equal(h.data.patient.name, 'Test Patient');
  assert.deepEqual(h.data.appointments, []);
  const e = await call('PUT', `/api/patients/${c.data.id}`, { allergies: 'Dust' });
  assert.equal(e.data.allergies, 'Dust');
});

test('appointment serial, status flow guard, filter', async () => {
  const a = await call('POST', '/api/appointments', { patientId: 'p1', doctorId: 'd1', complaint: 'x' });
  assert.equal(a.status, 201);
  assert.ok(a.data.serial >= 3);
  assert.equal(a.data.fee, 500, 'fee defaults to doctor fee');
  const bad = await call('PUT', `/api/appointments/${a.data.id}`, { status: 'done' });
  assert.equal(bad.status, 200, 'waiting -> done allowed');
  const bad2 = await call('PUT', `/api/appointments/${a.data.id}`, { status: 'waiting' });
  assert.equal(bad2.status, 400, 'done -> waiting rejected');
  const f = await call('GET', '/api/appointments?doctorId=d1&status=done');
  assert.ok(f.data.every(x => x.doctorId === 'd1' && x.status === 'done'));
});

test('visit with multiple medicines saved', async () => {
  const v = await call('POST', '/api/visits', { patientId: 'p1', doctorId: 'd1', symptoms: 'fever',
    medicines: [{ name: 'A', dosage: 'x' }, { name: 'B', dosage: 'y' }], advisedTests: 'CBC, ECG' });
  assert.equal(v.status, 201);
  assert.equal(v.data.medicines.length, 2);
  assert.deepEqual(v.data.advisedTests, ['CBC', 'ECG']);
});

test('diagnostic order -> result -> reported guard', async () => {
  const o = await call('POST', '/api/testOrders', { patientId: 'p1', testId: 't1', doctorId: 'd1' });
  assert.equal(o.status, 201);
  assert.equal(o.data.price, 400);
  assert.ok(o.data.results.length >= 3, 'parameter rows from catalog');
  await call('PUT', `/api/testOrders/${o.data.id}`, { status: 'collected' });
  await call('PUT', `/api/testOrders/${o.data.id}`, { status: 'processing' });
  const noResult = await call('PUT', `/api/testOrders/${o.data.id}`, { status: 'reported' });
  assert.equal(noResult.status, 400, 'reported without result rejected');
  const results = o.data.results.map(r => ({ ...r, value: '1' }));
  const ok = await call('PUT', `/api/testOrders/${o.data.id}`, { status: 'reported', results, result: 'Normal (sample)' });
  assert.equal(ok.status, 200);
});

test('invoice with pharmacy sale reduces stock; partial payment collects due', async () => {
  const before = (await call('GET', '/api/medicines/m1')).data.stock;
  const inv = await call('POST', '/api/invoices', { patientId: 'p1', doctorId: 'd1', method: 'cash',
    items: [{ name: 'Consultation', type: 'consultation', qty: 1, price: 500 },
            { name: 'Paracetamol', type: 'pharmacy', medicineId: 'm1', qty: 10, price: 2 }],
    discount: 20, paid: 300 });
  assert.equal(inv.status, 201);
  assert.deepEqual([inv.data.total, inv.data.due, inv.data.status], [500, 200, 'partial']);
  assert.equal((await call('GET', '/api/medicines/m1')).data.stock, before - 10);
  const pay = await call('POST', `/api/invoices/${inv.data.id}/payments`, { amount: 200, method: 'bKash' });
  assert.deepEqual([pay.data.due, pay.data.status], [0, 'paid']);
  assert.equal(pay.data.payments.length, 2);
  const over = await call('POST', '/api/invoices', { patientId: 'p1',
    items: [{ name: 'X', type: 'pharmacy', medicineId: 'm1', qty: 99999, price: 2 }] });
  assert.equal(over.status, 400, 'oversale rejected');
});

test('stock movement endpoint + alerts + reports range + settings + roles', async () => {
  const mv = await call('POST', '/api/medicines/m2/stock', { type: 'in', qty: 60, note: 'purchase' });
  assert.equal(mv.data.medicine.stock, 100);
  const alerts = await call('GET', '/api/inventory/alerts');
  assert.ok(Array.isArray(alerts.data.lowStock));
  const today = new Date().toISOString().slice(0, 10);
  const rep = await call('GET', `/api/reports?from=${today}&to=${today}`);
  assert.ok(rep.data.totalCollection > 0);
  assert.ok(rep.data.collectionByMethod.cash > 0);
  const set = await call('PUT', '/api/settings', { clinicDisplayName: 'Test Clinic' });
  assert.equal(set.data.clinicDisplayName, 'Test Clinic');
  const roles = await call('GET', '/api/roles');
  assert.equal(roles.data.enforced, false);
  assert.ok(roles.data.permissions.admin.payment);
  const dash = await call('GET', '/api/dashboard');
  assert.ok(dash.data.week.length === 7 && dash.data.dueTotal >= 0);
});
