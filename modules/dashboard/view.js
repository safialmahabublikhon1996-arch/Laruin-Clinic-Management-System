'use strict';
/* Dashboard view. Depends ONLY on the /api/dashboard data contract
   (docs/MODULES.md), so this dashboard can be kept as-is and combined with
   another management system that provides the same contract. */
Laruin.registerView('Dashboard', {
  async render({ api, esc, bdt, table, nameOf }) {
    const d = await api('dashboard');
    return `<h2>Dashboard</h2><div class="cards">
      <div class="card">Patients<b>${d.counts.patients}</b></div>
      <div class="card">Doctors<b>${d.counts.doctors}</b></div>
      <div class="card">Today's collection<b>${bdt(d.todayCollection)}</b></div>
      <div class="card">Waiting queue<b>${d.queue.length}</b></div>
      <div class="card">Low-stock medicines<b>${d.lowStock.length}</b></div>
      <div class="card">Invoices<b>${d.counts.invoices}</b></div></div>
      <h3>Today's queue</h3>${table(['Serial', 'Patient', 'Doctor', 'Complaint', 'Status'],
        d.queue.map(a => `<tr><td>${a.serial}</td><td>${esc(nameOf('patients', a.patientId))}</td><td>${esc(nameOf('doctors', a.doctorId))}</td><td>${esc(a.complaint)}</td><td><span class="badge">${a.status}</span></td></tr>`))}`;
  },
});
