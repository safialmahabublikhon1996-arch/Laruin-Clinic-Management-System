'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { calcInvoice, collectionOn } = require('../modules/payment/logic');

test('billing: total, discount, paid, due, partial status', () => {
  const r = calcInvoice([{ name: 'Consultation', qty: 1, price: 500 }, { name: 'CBC', qty: 1, price: 400 }], 100, 500);
  assert.deepEqual([r.subtotal, r.total, r.due, r.status], [900, 800, 300, 'partial']);
});
test('billing: full payment and overpayment change', () => {
  const r = calcInvoice([{ name: 'ECG', qty: 2, price: 300 }], 0, 1000);
  assert.deepEqual([r.total, r.due, r.change, r.status], [600, 0, 400, 'paid']);
});
test('billing: discount cannot exceed subtotal', () => {
  assert.equal(calcInvoice([{ name: 'X', qty: 1, price: 100 }], 500, 0).total, 0);
});
test('daily collection sums payments by date', () => {
  const inv = [{ date: '2026-12-16', paid: 900, payments: [{ date: '2026-12-16', amount: 900 }] },
               { date: '2026-12-15', paid: 500, payments: [{ date: '2026-12-16', amount: 200 }] }];
  assert.equal(collectionOn(inv, '2026-12-16'), 1100);
  assert.equal(collectionOn(inv, '2026-12-15'), 0);
});
