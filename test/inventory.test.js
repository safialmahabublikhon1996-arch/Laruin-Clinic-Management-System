'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { lowStockItems, expiringItems } = require('../modules/inventory/logic');

test('low-stock detection at or below reorder level', () => {
  const meds = [{ name: 'A', stock: 40, reorderLevel: 50 }, { name: 'B', stock: 500, reorderLevel: 100 }, { name: 'C', stock: 50, reorderLevel: 50 }];
  assert.deepEqual(lowStockItems(meds).map(m => m.name), ['A', 'C']);
});
test('expiring detection within 30 days', () => {
  const meds = [{ name: 'A', expiry: '2026-12-31' }, { name: 'B', expiry: '2027-06-30' }, { name: 'C' }];
  assert.deepEqual(expiringItems(meds, new Date('2026-12-16')).map(m => m.name), ['A']);
});
const { applyStockMovement, applySaleItems, expiredItems } = require('../modules/inventory/logic');
test('stock movement in/out/sale/adjust with guard', () => {
  const med = { name: 'A', stock: 50 };
  assert.equal(applyStockMovement(med, 'in', 20).stock, 70);
  assert.equal(applyStockMovement(med, 'sale', 5).stock, 45);
  assert.equal(applyStockMovement(med, 'adjust', 33).stock, 33);
  assert.ok(applyStockMovement(med, 'out', 51).error);
  assert.ok(applyStockMovement(med, 'in', 0).error);
});
test('pharmacy sale reduces stock all-or-nothing', () => {
  const meds = [{ id: 'm1', name: 'A', stock: 10 }, { id: 'm2', name: 'B', stock: 1 }];
  const bad = applySaleItems(meds, [{ medicineId: 'm1', qty: 2 }, { medicineId: 'm2', qty: 5 }]);
  assert.ok(bad.error);
  assert.equal(meds[0].stock, 10, 'no partial deduction on failure');
  const good = applySaleItems(meds, [{ medicineId: 'm1', qty: 3 }]);
  assert.equal(good.sold[0].stockAfter, 7);
  assert.equal(meds[0].stock, 7);
});
test('expired detection', () => {
  assert.deepEqual(expiredItems([{ name: 'A', expiry: '2026-12-01' }, { name: 'B', expiry: '2027-01-01' }],
    new Date('2026-12-16')).map(m => m.name), ['A']);
});
