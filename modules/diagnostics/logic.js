'use strict';
/* Pure diagnostic-test logic — unit-tested in test/diagnostics.test.js */
const TEST_STATUSES = ['ordered', 'collected', 'processing', 'reported', 'delivered'];
function canTransitionTest(from, to) {
  if (from === to) return true;
  const i = TEST_STATUSES.indexOf(from), j = TEST_STATUSES.indexOf(to);
  return i >= 0 && j === i + 1;
}
function nextTestStatus(current) {
  const i = TEST_STATUSES.indexOf(current);
  return i >= 0 && i < TEST_STATUSES.length - 1 ? TEST_STATUSES[i + 1] : null;
}
/** Build blank result rows from a catalog test's parameters. */
function blankResults(test = {}) {
  return (test.parameters || []).map(p => ({
    parameter: p.name, value: '', unit: p.unit || '', refRange: p.refRange || '',
  }));
}
function testStatusCounts(orders = []) {
  const out = Object.fromEntries(TEST_STATUSES.map(s => [s, 0]));
  for (const o of orders) if (o.status in out) out[o.status]++;
  return out;
}
module.exports = { TEST_STATUSES, canTransitionTest, nextTestStatus, blankResults, testStatusCounts };
