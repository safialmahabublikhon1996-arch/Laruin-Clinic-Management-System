'use strict';
/* Appointments: filters, full booking form, status flow, edit/cancel. */
let apptFilter = { date: '', doctorId: '', status: '' };
let editingAppt = null;
const APPT_STATUSES = ['waiting', 'in-consult', 'done', 'cancelled'];
Laruin.registerView('Appointments', {
  render(ctx) {
    const { cache, esc, bdt, table, form, field, select, opts, nameOf, today, badge } = ctx;
    const rows = cache.appointments.filter(a =>
      (!apptFilter.date || a.date === apptFilter.date) &&
      (!apptFilter.doctorId || a.doctorId === apptFilter.doctorId) &&
      (!apptFilter.status || a.status === apptFilter.status))
      .sort((a, b) => (a.date + a.serial).localeCompare(b.date + b.serial));
    const ed = cache.appointments.find(a => a.id === editingAppt);
    const formHtml = form(ed ? 'ef' : 'f',
      select('Patient', 'patientId', opts('patients', p => `${p.name} (${p.code || p.id})`, ed && ed.patientId)) +
      select('Doctor', 'doctorId', opts('doctors', d => `${d.name} — ${d.specialty} — ${bdt(d.fee)}`, ed && ed.doctorId)) +
      field('Date', 'date', 'date', `value="${ed ? ed.date : today()}"`) +
      field('Time', 'time', 'time', `value="${ed ? ed.time || '' : ''}"`) +
      field('Complaint', 'complaint', 'text', `value="${esc(ed ? ed.complaint || '' : '')}"`) +
      select('Source', 'source', ['walk-in', 'phone', 'online'].map(s => `<option ${ed && ed.source === s ? 'selected' : ''}>${s}</option>`).join('')) +
      field('Fee (BDT, blank = doctor fee)', 'fee', 'number', `value="${ed ? ed.fee ?? '' : ''}"`) +
      field('Discount (BDT)', 'discount', 'number', `value="${ed ? ed.discount ?? 0 : 0}"`) +
      field('Paid (BDT)', 'paid', 'number', `value="${ed ? ed.paid ?? 0 : 0}"`) +
      select('Payment method', 'method', ['cash', 'bKash', 'Nagad', 'card'].map(s => `<option ${ed && ed.method === s ? 'selected' : ''}>${s}</option>`).join('')),
      ed ? 'Update appointment' : 'Book appointment');
    return `<h2>Appointments</h2>
    <div class="filters">
      <label>Date<input type="date" id="fDate" value="${apptFilter.date}"></label>
      <label>Doctor<select id="fDoctor"><option value="">All doctors</option>${opts('doctors', d => d.name, apptFilter.doctorId)}</select></label>
      <label>Status<select id="fStatus"><option value="">All statuses</option>${APPT_STATUSES.map(s => `<option ${apptFilter.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <button class="btn" onclick="applyApptFilter()">Filter</button>
      <button class="btn ghost" onclick="clearApptFilter()">Clear</button>
    </div>
    ${table(['Date', 'Serial', 'Patient', 'Doctor', 'Time', 'Complaint', 'Fee / Paid / Due', 'Status', 'Actions'], rows.map(a =>
      `<tr><td>${a.date}</td><td>${a.serial}</td><td>${esc(nameOf('patients', a.patientId))}</td>
       <td>${esc(nameOf('doctors', a.doctorId))}</td><td>${esc(a.time || '')}</td><td>${esc(a.complaint)}</td>
       <td>${bdt(a.fee)} / ${bdt(a.paid)} / ${bdt(a.due)}</td><td>${badge(a.status, a.status === 'cancelled')}</td>
       <td>${a.status === 'waiting' ? `<button class="btn small" onclick="setAppt('${a.id}','in-consult')">Start consult</button>` : ''}
       ${a.status === 'waiting' || a.status === 'in-consult' ? `<button class="btn small" onclick="setAppt('${a.id}','done')">Done</button>
       <button class="btn small ghost" onclick="setAppt('${a.id}','cancelled')">Cancel</button>` : ''}
       <button class="btn small ghost" onclick="editAppt('${a.id}')">Edit</button></td></tr>`))}
    <h3>${ed ? 'Edit appointment' : 'Book appointment'}</h3>${formHtml}
    ${ed ? '<button class="btn ghost" onclick="editAppt(null)">Cancel edit</button>' : ''}`;
  },
  bind({ bindForm, post, put }) {
    bindForm('f', post('appointments'));
    if (editingAppt) bindForm('ef', async d => { await put('appointments', editingAppt)(d); editingAppt = null; });
  },
});
window.setAppt = async (id, status) => { await Laruin.ctx.api('appointments/' + id, 'PUT', { status }); await Laruin.ctx.refresh(); };
window.editAppt = id => { editingAppt = id; Laruin.ctx.refresh(); };
window.applyApptFilter = () => {
  apptFilter = { date: document.getElementById('fDate').value,
    doctorId: document.getElementById('fDoctor').value, status: document.getElementById('fStatus').value };
  Laruin.ctx.refresh();
};
window.clearApptFilter = () => { apptFilter = { date: '', doctorId: '', status: '' }; Laruin.ctx.refresh(); };
