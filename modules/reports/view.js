'use strict';
/* Reports: date-range collection by method, due, doctor/test-wise, stock. */
let reportRange = { from: '', to: '' };
Laruin.registerView('Reports', {
  async render(ctx) {
    const { api, esc, bdt, table, nameOf, today, badge } = ctx;
    const from = reportRange.from || today(), to = reportRange.to || today();
    const r = await api(`reports?from=${from}&to=${to}`);
    const max = Math.max(...r.dailyCollection.map(d => d.collection), 1);
    return `<h2>Reports</h2>
    <div class="filters">
      <label>From<input type="date" id="rFrom" value="${from}"></label>
      <label>To<input type="date" id="rTo" value="${to}"></label>
      <button class="btn" onclick="applyReportRange()">Show report</button>
      <button class="btn ghost" onclick="reportToday()">Today</button>
      <button class="btn ghost" onclick="reportWeek()">Last 7 days</button>
    </div>
    <div class="cards"><div class="card">Collection (${r.from} → ${r.to})<b>${bdt(r.totalCollection)}</b></div>
    <div class="card">Invoices with due<b>${r.dueList.length}</b></div>
    <div class="card">Total due<b>${bdt(r.dueTotal)}</b></div>
    <div class="card">Low stock / expired<b>${r.lowStock.length} / ${r.expired.length}</b></div></div>
    <div class="panel"><h3 style="margin-top:0">Daily collection</h3>
      <div class="bars">${r.dailyCollection.map(d => `<div class="bar"><span>${bdt(d.collection)}</span>
        <i style="height:${Math.round(d.collection / max * 80)}px"></i><span>${d.date.slice(5)}</span></div>`).join('')}</div></div>
    <h3>Collection by payment method</h3>${table(['Method', 'Amount'],
      Object.entries(r.collectionByMethod).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${bdt(v)}</td></tr>`))}
    <h3>Doctor-wise</h3>${table(['Doctor', 'Appointments', 'Collection'],
      Object.entries(r.doctorWise).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.appointments}</td><td>${bdt(v.collection)}</td></tr>`))}
    <h3>Test-wise revenue</h3>${table(['Test', 'Revenue'],
      Object.entries(r.testWiseRevenue).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${bdt(v)}</td></tr>`))}
    <h3>Due list</h3>${table(['Invoice', 'Date', 'Patient', 'Total', 'Paid', 'Due'],
      r.dueList.map(i => `<tr><td>${esc(i.code || i.id)}</td><td>${i.date}</td><td>${esc(nameOf('patients', i.patientId))}</td>
        <td>${bdt(i.total)}</td><td>${bdt(i.paid)}</td><td>${bdt(i.due)}</td></tr>`))}
    <h3>Stock / expiry alerts</h3>${table(['Medicine', 'Batch', 'Expiry', 'Stock', 'Alert'],
      [...r.expired.map(m => ({ m, a: 'EXPIRED' })), ...r.lowStock.filter(m => !r.expired.includes(m)).map(m => ({ m, a: 'Low stock' }))]
        .map(({ m, a }) => `<tr><td>${esc(m.name)}</td><td>${esc(m.batch)}</td><td>${esc(m.expiry)}</td><td>${m.stock}</td><td>${badge(a, true)}</td></tr>`))}`;
  },
});
window.applyReportRange = () => {
  reportRange = { from: document.getElementById('rFrom').value, to: document.getElementById('rTo').value };
  Laruin.ctx.refresh();
};
window.reportToday = () => { reportRange = { from: '', to: '' }; Laruin.ctx.refresh(); };
window.reportWeek = () => {
  const t = new Date(); const f = new Date(t); f.setDate(f.getDate() - 6);
  reportRange = { from: f.toISOString().slice(0, 10), to: t.toISOString().slice(0, 10) };
  Laruin.ctx.refresh();
};
