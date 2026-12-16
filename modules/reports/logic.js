'use strict';
/* Pure report logic — unit-tested in test/reports.test.js.
   Reports only READ other modules' data (invoices, testOrders, tests);
   they never mutate it. */

/** Revenue grouped by diagnostic test name from test orders. */
function testWiseRevenue(orders = [], catalog = []) {
  const price = Object.fromEntries(catalog.map(t => [t.id, Number(t.price) || 0]));
  const name = Object.fromEntries(catalog.map(t => [t.id, t.name]));
  const out = {};
  for (const o of orders) {
    const key = name[o.testId] || o.testId;
    out[key] = (out[key] || 0) + (price[o.testId] || 0);
  }
  return out;
}

module.exports = { testWiseRevenue };
