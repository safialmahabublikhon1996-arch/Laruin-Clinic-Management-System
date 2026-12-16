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
