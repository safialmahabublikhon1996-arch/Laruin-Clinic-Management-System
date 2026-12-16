'use strict';
Laruin.registerView('Reports', {
  async render({ api, esc, bdt, table, nameOf }) {
    const r = await api('reports');
    return `<h2>Reports</h2><div class="cards"><div class="card">Today's collection<b>${bdt(r.todayCollection)}</b></div>
      <div class="card">Invoices with due<b>${r.dueList.length}</b></div></div>
      <h3>Due list</h3>${table(['Date', 'Patient', 'Total', 'Paid', 'Due'], r.dueList.map(i =>
        `<tr><td>${i.date}</td><td>${esc(nameOf('patients', i.patientId))}</td><td>${bdt(i.total)}</td><td>${bdt(i.paid)}</td><td>${bdt(i.due)}</td></tr>`))}
      <h3>Test-wise revenue</h3>${table(['Test', 'Revenue'], Object.entries(r.testWiseRevenue).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${bdt(v)}</td></tr>`))}`;
  },
});
