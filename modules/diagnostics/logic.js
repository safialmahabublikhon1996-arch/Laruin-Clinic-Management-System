'use strict';
/* Pure diagnostic-test logic — unit-tested in test/diagnostics.test.js */

const TEST_STATUSES = ['ordered', 'collected', 'processing', 'reported', 'delivered'];

/** Sample flow: ordered -> collected -> processing -> reported -> delivered */
function canTransitionTest(from, to) {
  const i = TEST_STATUSES.indexOf(from), j = TEST_STATUSES.indexOf(to);
  return i >= 0 && j === i + 1;
}
function nextTestStatus(current) {
  const i = TEST_STATUSES.indexOf(current);
  return i >= 0 && i < TEST_STATUSES.length - 1 ? TEST_STATUSES[i + 1] : null;
}

module.exports = { TEST_STATUSES, canTransitionTest, nextTestStatus };
