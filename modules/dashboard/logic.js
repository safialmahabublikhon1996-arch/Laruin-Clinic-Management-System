'use strict';
/* Dashboard data contract — see docs/MODULES.md.
   buildDashboard(data, today) is a pure function. `data` may come from this
   system's db OR from an adapter over another management system, as long as
   it provides these (all optional; missing collections count as empty):
     patients[], doctors[], appointments[] {date,status,serial,...},
     invoices[] {date,paid,payments[{date,amount}]},
     medicines[] {stock,reorderLevel,expiry}, settings{}, plus any extra
     collections, which are counted into `counts` automatically.
   Output shape is stable: { counts, todayCollection, queue, lowStock,
   expiring, settings }. The dashboard UI depends only on this shape. */
const { collectionOn } = require('../payment/logic');
const { lowStockItems, expiringItems } = require('../inventory/logic');

const COUNTED = ['patients', 'doctors', 'appointments', 'visits', 'tests',
  'testOrders', 'invoices', 'medicines', 'users'];

function buildDashboard(data = {}, today = new Date().toISOString().slice(0, 10)) {
  const list = name => (Array.isArray(data[name]) ? data[name] : []);
  return {
    counts: Object.fromEntries(COUNTED.map(c => [c, list(c).length])),
    todayCollection: collectionOn(list('invoices'), today),
    queue: list('appointments').filter(a => a.date === today && a.status === 'waiting'),
    lowStock: lowStockItems(list('medicines')),
    expiring: expiringItems(list('medicines')),
    settings: data.settings || {},
  };
}

module.exports = { buildDashboard, COUNTED };
