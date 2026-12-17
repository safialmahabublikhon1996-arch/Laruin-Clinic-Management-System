'use strict';
/* Pure report logic — reports only READ other modules' data. */
const { collectionByMethod, collectionOn, paymentsOf } = require('../payment/logic');
const { lowStockItems, expiredItems, expiringItems } = require('../inventory/logic');

function testWiseRevenue(orders = [], catalog = [], from, to) {
  const price = Object.fromEntries(catalog.map(t => [t.id, Number(t.price) || 0]));
  const name = Object.fromEntries(catalog.map(t => [t.id, t.name]));
  const out = {};
  for (const o of orders) {
    if (from && o.date < from) continue;
    if (to && o.date > to) continue;
    const key = name[o.testId] || o.testId;
    out[key] = (out[key] || 0) + (Number(o.price) || price[o.testId] || 0);
  }
  return out;
}
function doctorWise(invoices = [], appointments = [], doctors = [], from, to) {
  const out = {};
  const name = id => (doctors.find(d => d.id === id) || {}).name || id || '—';
  for (const a of appointments) {
    if ((from && a.date < from) || (to && a.date > to) || a.status === 'cancelled') continue;
    const k = name(a.doctorId);
    out[k] = out[k] || { appointments: 0, collection: 0 };
    out[k].appointments++;
  }
  for (const inv of invoices) {
    if (!inv.doctorId) continue;
    for (const p of paymentsOf(inv)) {
      const d = String(p.date).slice(0, 10);
      if ((from && d < from) || (to && d > to)) continue;
      const k = name(inv.doctorId);
      out[k] = out[k] || { appointments: 0, collection: 0 };
      out[k].collection += Number(p.amount) || 0;
    }
  }
  return out;
}
function buildReports(db = {}, { from, to, today } = {}) {
  const invoices = db.invoices || [];
  const f = from || today, t = to || today;
  const days = [];
  for (let d = new Date(f + 'T00:00:00Z'); d <= new Date(t + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) {
    const date = d.toISOString().slice(0, 10);
    days.push({ date, collection: collectionOn(invoices, date) });
    if (days.length > 92) break;
  }
  return {
    from: f, to: t,
    collectionByMethod: collectionByMethod(invoices, f, t),
    totalCollection: days.reduce((s, x) => s + x.collection, 0),
    dailyCollection: days,
    dueList: invoices.filter(i => (Number(i.due) || 0) > 0),
    dueTotal: invoices.reduce((s, i) => s + (Number(i.due) || 0), 0),
    doctorWise: doctorWise(invoices, db.appointments || [], db.doctors || [], f, t),
    testWiseRevenue: testWiseRevenue(db.testOrders || [], db.tests || [], f, t),
    lowStock: lowStockItems(db.medicines || []),
    expired: expiredItems(db.medicines || [], new Date(today + 'T00:00:00Z')),
    expiring: expiringItems(db.medicines || [], new Date(today + 'T00:00:00Z')),
  };
}
module.exports = { testWiseRevenue, doctorWise, buildReports };
