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
