'use strict';
/* Dashboard data contract — see docs/MODULES.md. buildDashboard(data, today)
   is pure; missing collections count as empty (adapter-friendly). */
const { collectionOn, collectionBetween } = require('../payment/logic');
const { lowStockItems, expiredItems, expiringItems } = require('../inventory/logic');
const { testStatusCounts } = require('../diagnostics/logic');

const COUNTED = ['patients', 'doctors', 'appointments', 'visits', 'tests',
  'testOrders', 'invoices', 'medicines', 'users'];
const shift = (date, days) => {
  const d = new Date(date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

function buildDashboard(data = {}, today = new Date().toISOString().slice(0, 10)) {
  const list = n => (Array.isArray(data[n]) ? data[n] : []);
  const appts = list('appointments'), invoices = list('invoices');
  const todayAppts = appts.filter(a => a.date === today)
    .sort((a, b) => (a.serial || 0) - (b.serial || 0));
  const doctorLoad = {};
  for (const a of todayAppts) {
    if (a.status === 'cancelled') continue;
    const doc = list('doctors').find(d => d.id === a.doctorId);
    const key = doc ? doc.name : a.doctorId;
    doctorLoad[key] = (doctorLoad[key] || 0) + 1;
  }
  const week = [];
  for (let i = 6; i >= 0; i--) {
    const date = shift(today, -i);
    week.push({ date, collection: collectionOn(invoices, date) });
  }
  return {
    counts: Object.fromEntries(COUNTED.map(c => [c, list(c).length])),
    todayCollection: collectionOn(invoices, today),
    weekCollection: collectionBetween(invoices, shift(today, -6), today),
    week,
    dueTotal: invoices.reduce((s, i) => s + (Number(i.due) || 0), 0),
    dueCount: invoices.filter(i => (Number(i.due) || 0) > 0).length,
    queue: todayAppts.filter(a => a.status === 'waiting' || a.status === 'in-consult'),
    todayAppointments: todayAppts,
    appointmentStatus: {
      waiting: todayAppts.filter(a => a.status === 'waiting').length,
      inConsult: todayAppts.filter(a => a.status === 'in-consult').length,
      done: todayAppts.filter(a => a.status === 'done').length,
      cancelled: todayAppts.filter(a => a.status === 'cancelled').length,
    },
    doctorLoad,
    testStatus: testStatusCounts(list('testOrders')),
    recentPatients: [...list('patients')].slice(-5).reverse(),
    lowStock: lowStockItems(list('medicines')),
    expired: expiredItems(list('medicines'), new Date(today + 'T00:00:00Z')),
    expiring: expiringItems(list('medicines'), new Date(today + 'T00:00:00Z')),
    settings: data.settings || {},
  };
}
module.exports = { buildDashboard, COUNTED };
