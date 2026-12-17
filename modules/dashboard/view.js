'use strict';
/* Dashboard view — depends only on the /api/dashboard contract. */
Laruin.registerView('Dashboard', {
  async render({ api, esc, bdt, table, badge, nameOf }) {
    const d = await api('dashboard');
    const on = n => !d.enabledModules || d.enabledModules.includes(n);
    const max = Math.max(...d.week.map(w => w.collection), 1);
    const bars = d.week.map(w => `<div class="bar"><span>${bdt(w.collection)}</span>
      <i style="height:${Math.round(w.collection / max * 80)}px"></i><span>${w.date.slice(5)}</span></div>`).join('');
    return `<h2>Laruin Clinic Management System — Dashboard</h2>
    <div class="cards">
      ${on('patients') ? `<div class="card">Patients<b>${d.counts.patients}</b></div>` : ''}
      ${on('doctors') ? `<div class="card">Doctors<b>${d.counts.doctors}</b></div>` : ''}
      ${on('appointments') ? `<div class="card">Today's appointments<b>${d.todayAppointments.length}</b></div>` : ''}
      ${on('appointments') ? `<div class="card">Waiting / in consult<b>${d.appointmentStatus.waiting} / ${d.appointmentStatus.inConsult}</b></div>` : ''}
      ${on('payment') ? `<div class="card">Today's collection<b>${bdt(d.todayCollection)}</b></div>` : ''}
      ${on('payment') ? `<div class="card">Last 7 days collection<b>${bdt(d.weekCollection)}</b></div>` : ''}
      ${on('payment') ? `<div class="card">Total due (${d.dueCount} invoices)<b>${bdt(d.dueTotal)}</b></div>` : ''}
      ${on('inventory') ? `<div class="card">Low-stock medicines<b>${d.lowStock.length}</b></div>` : ''}
      ${on('inventory') ? `<div class="card">Expired medicines<b>${d.expired.length}</b></div>` : ''}
      ${on('diagnostics') ? `<div class="card">Tests pending<b>${d.testStatus.ordered + d.testStatus.collected + d.testStatus.processing}</b></div>` : ''}
    </div>
    ${on('payment') ? `<div class="panel"><h3 style="margin-top:0">Collection — last 7 days</h3><div class="bars">${bars}</div></div>` : ''}
    ${on('appointments') ? `<h3>Today's queue</h3>${table(['Serial', 'Patient', 'Doctor', 'Time', 'Complaint', 'Status'],
      d.queue.map(a => `<tr><td>${a.serial}</td><td>${esc(nameOf('patients', a.patientId))}</td>
        <td>${esc(nameOf('doctors', a.doctorId))}</td><td>${esc(a.time || '')}</td>
        <td>${esc(a.complaint)}</td><td>${badge(a.status)}</td></tr>`))}
    <h3>Doctor-wise load today</h3>${table(['Doctor', 'Appointments today'],
      Object.entries(d.doctorLoad).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`))}` : ''}
    ${on('diagnostics') ? `<h3>Diagnostic test status</h3>${table(['Ordered', 'Collected', 'Processing', 'Reported', 'Delivered'],
      [`<tr>${['ordered', 'collected', 'processing', 'reported', 'delivered'].map(s => `<td><b>${d.testStatus[s]}</b></td>`).join('')}</tr>`])}` : ''}
    ${on('patients') ? `<h3>Recent patients</h3>${table(['Code', 'Name', 'Age', 'Phone', 'Registered'],
      d.recentPatients.map(p => `<tr><td>${esc(p.code || p.id)}</td><td>${esc(p.name)}</td><td>${p.age ?? ''}</td><td>${esc(p.phone)}</td><td>${esc(p.createdAt || '')}</td></tr>`))}` : ''}
    ${on('inventory') && d.lowStock.length ? `<h3>Low-stock alert</h3>${table(['Medicine', 'Stock', 'Reorder at'],
      d.lowStock.map(m => `<tr><td>${esc(m.name)}</td><td>${m.stock}</td><td>${m.reorderLevel}</td></tr>`))}` : ''}`;
  },
});
