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
test('dashboard aggregates: due, week, doctor load, test status', () => {
  const d = buildDashboard({
    doctors: [{ id: 'd1', name: 'Dr A' }],
    appointments: [
      { date: '2026-12-16', status: 'in-consult', serial: 1, doctorId: 'd1' },
      { date: '2026-12-16', status: 'done', serial: 2, doctorId: 'd1' },
    ],
    invoices: [
      { date: '2026-12-16', due: 300, payments: [{ date: '2026-12-16', amount: 300 }] },
      { date: '2026-12-14', due: 0, payments: [{ date: '2026-12-14', amount: 200 }] },
    ],
    testOrders: [{ status: 'ordered' }, { status: 'reported' }],
    patients: [{ id: 'p1', createdAt: '2026-12-16' }],
    medicines: [{ name: 'X', stock: 5, reorderLevel: 10, expiry: '2026-12-01' }],
  }, '2026-12-16');
  assert.equal(d.dueTotal, 300);
  assert.equal(d.weekCollection, 500);
  assert.equal(d.week.length, 7);
  assert.equal(d.doctorLoad['Dr A'], 2);
  assert.equal(d.testStatus.ordered, 1);
  assert.equal(d.expired.length, 1);
  assert.equal(d.queue.length, 1, 'in-consult stays in queue');
});
