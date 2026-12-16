'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { canTransitionTest, nextTestStatus } = require('../modules/diagnostics/logic');

test('diagnostic status flow only moves one step forward', () => {
  assert.equal(canTransitionTest('ordered', 'collected'), true);
  assert.equal(canTransitionTest('collected', 'reported'), false);
  assert.equal(canTransitionTest('reported', 'collected'), false);
  assert.equal(nextTestStatus('processing'), 'reported');
  assert.equal(nextTestStatus('delivered'), null);
});
