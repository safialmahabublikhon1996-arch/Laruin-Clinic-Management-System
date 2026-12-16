'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { buildDashboard } = require('../modules/dashboard/logic');

test('dashboard contract: counts, collection, queue, low stock', () => {
  const d = buildDashboard({
    patients: [{ id: 'p1' }, { id: 'p2' }],
    doctors: [{ id: 'd1' }],
    appointments: [
      { date: '2026-12-16', status: 'waiting', serial: 1 },
      { date: '2026-12-16', status: 'done', serial: 2 },
      { date: '2026-12-15', status: 'waiting', serial: 1 },
    ],
    invoices: [{ date: '2026-12-16', paid: 900, payments: [{ date: '2026-12-16', amount: 900 }] }],
    medicines: [{ name: 'A', stock: 10, reorderLevel: 50 }],
    settings: { clinicName: 'X' },
  }, '2026-12-16');
  assert.equal(d.counts.patients, 2);
  assert.equal(d.counts.doctors, 1);
  assert.equal(d.todayCollection, 900);
  assert.equal(d.queue.length, 1);
  assert.equal(d.lowStock.length, 1);
  assert.equal(d.settings.clinicName, 'X');
});

test('dashboard contract: tolerates missing collections (adapter data)', () => {
  const d = buildDashboard({}, '2026-12-16');
  assert.equal(d.counts.patients, 0);
  assert.equal(d.todayCollection, 0);
  assert.deepEqual(d.queue, []);
  assert.deepEqual(d.settings, {});
});
