'use strict';
Laruin.registerView('Appointments', {
  render({ cache, esc, table, form, field, select, opts, nameOf, today }) {
    return `<h2>Appointments</h2>${table(['Date', 'Serial', 'Patient', 'Doctor', 'Complaint', 'Status', ''], cache.appointments.map(a =>
      `<tr><td>${a.date}</td><td>${a.serial}</td><td>${esc(nameOf('patients', a.patientId))}</td><td>${esc(nameOf('doctors', a.doctorId))}</td><td>${esc(a.complaint)}</td>
       <td><span class="badge">${a.status}</span></td>
       <td>${a.status === 'waiting' ? `<button class="btn small" onclick="setAppt('${a.id}','done')">Done</button> <button class="btn small" onclick="setAppt('${a.id}','cancelled')">Cancel</button>` : ''}</td></tr>`))}
    <h3>Book appointment</h3>${form('f', select('Patient', 'patientId', opts('patients', p => p.name)) +
      select('Doctor', 'doctorId', opts('doctors', d => d.name + ' — ' + d.specialty)) +
      field('Date', 'date', 'date', `value="${today()}"`) + field('Complaint', 'complaint'))}`;
  },
  bind({ bindForm, post }) { bindForm('f', post('appointments')); },
});
window.setAppt = async (id, status) => { await Laruin.ctx.api('appointments/' + id, 'PUT', { status }); await Laruin.ctx.refresh(); };
