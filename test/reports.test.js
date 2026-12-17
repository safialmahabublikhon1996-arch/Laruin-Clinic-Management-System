'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { testWiseRevenue } = require('../modules/reports/logic');

test('test-wise revenue groups by test name', () => {
  assert.deepEqual(
    testWiseRevenue([{ testId: 't1' }, { testId: 't1' }, { testId: 't2' }],
      [{ id: 't1', name: 'CBC', price: 400 }, { id: 't2', name: 'ECG', price: 300 }]),
    { CBC: 800, ECG: 300 });
});
const { buildReports } = require('../modules/reports/logic');
test('reports: range collection, method, doctor-wise, due', () => {
  const r = buildReports({
    invoices: [{ doctorId: 'd1', due: 100, payments: [{ date: '2026-12-16', amount: 400, method: 'cash' }] }],
    appointments: [{ doctorId: 'd1', date: '2026-12-16', status: 'done' }],
    doctors: [{ id: 'd1', name: 'Dr A' }],
    testOrders: [{ testId: 't1', date: '2026-12-16', price: 400 }],
    tests: [{ id: 't1', name: 'CBC', price: 400 }],
    medicines: [],
  }, { from: '2026-12-15', to: '2026-12-16', today: '2026-12-16' });
  assert.equal(r.totalCollection, 400);
  assert.deepEqual(r.collectionByMethod, { cash: 400 });
  assert.equal(r.doctorWise['Dr A'].appointments, 1);
  assert.equal(r.doctorWise['Dr A'].collection, 400);
  assert.equal(r.dueTotal, 100);
  assert.deepEqual(r.testWiseRevenue, { CBC: 400 });
});
