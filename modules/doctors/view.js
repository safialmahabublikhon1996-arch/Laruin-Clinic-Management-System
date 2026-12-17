'use strict';
/* Doctors: list (click row -> profile), add, edit, deactivate/delete. */
let selectedDoctor = null, editingDoctor = null;
const doctorForm = (ctx, d = {}) => ctx.form(editingDoctor ? 'ef' : 'f',
  ctx.field('Name', 'name', 'text', `value="${ctx.esc(d.name || '')}" required`) +
  ctx.field('Degree', 'degree', 'text', `value="${ctx.esc(d.degree || '')}"`) +
  ctx.field('Specialty', 'specialty', 'text', `value="${ctx.esc(d.specialty || '')}"`) +
  ctx.field('Chamber', 'chamber', 'text', `value="${ctx.esc(d.chamber || '')}"`) +
  ctx.field('Fee (BDT)', 'fee', 'number', `value="${d.fee ?? ''}"`) +
  ctx.field('Days', 'days', 'text', `value="${ctx.esc(d.days || '')}" placeholder="Sat-Thu"`) +
  ctx.field('Time', 'time', 'text', `value="${ctx.esc(d.time || '')}" placeholder="10am-2pm"`) +
  ctx.field('Phone', 'phone', 'text', `value="${ctx.esc(d.phone || '')}"`) +
  ctx.field('Email', 'email', 'text', `value="${ctx.esc(d.email || '')}"`),
  editingDoctor ? 'Update doctor' : 'Save');
Laruin.registerView('Doctors', {
  async render(ctx) {
    const { cache, esc, bdt, table, badge, nameOf, api } = ctx;
    if (selectedDoctor) {
      const pr = await api(`doctors/${selectedDoctor}/profile`);
      const d = pr.doctor;
      return `<button class="btn small ghost" onclick="backDoctors()">← All doctors</button>
      <h2>${esc(d.name)} <span class="badge">${esc(d.code || d.id)}</span> ${d.active === false ? badge('inactive', true) : badge('active')}</h2>
      <div class="panel"><div class="kv">
        <div><b>Doctor ID</b>${esc(d.code || d.id)}</div><div><b>Degree</b>${esc(d.degree || '—')}</div>
        <div><b>Specialty</b>${esc(d.specialty || '—')}</div><div><b>Chamber</b>${esc(d.chamber || '—')}</div>
        <div><b>Consultation fee</b>${bdt(d.fee)}</div><div><b>Schedule</b>${esc(d.days || '')} ${esc(d.time || '')}</div>
        <div><b>Phone</b>${esc(d.phone || '—')}</div><div><b>Email</b>${esc(d.email || '—')}</div>
        <div><b>Today's load</b>${pr.stats.todayLoad} appointments</div>
        <div><b>Total appointments / visits</b>${pr.stats.totalAppointments} / ${pr.stats.totalVisits}</div>
      </div>
      <p><button class="btn small" onclick="editDoctor()">Edit</button>
      <button class="btn small ghost" onclick="toggleDoctor('${d.id}', ${d.active === false})">${d.active === false ? 'Activate' : 'Deactivate'}</button>
      <button class="btn small danger" onclick="deleteDoctor('${d.id}')">Delete</button></p></div>
      ${editingDoctor ? `<h3>Edit doctor</h3>${doctorForm(ctx, d)}` : ''}
      <h3>Today's appointments</h3>${table(['Serial', 'Patient', 'Time', 'Complaint', 'Status'],
        pr.todayAppointments.map(a => `<tr><td>${a.serial}</td><td>${esc(nameOf('patients', a.patientId))}</td><td>${esc(a.time || '')}</td><td>${esc(a.complaint)}</td><td>${badge(a.status)}</td></tr>`))}
      <h3>Recent visits</h3>${table(['Date', 'Patient', 'Symptoms', 'Diagnosis'],
        pr.visits.slice(-10).reverse().map(v => `<tr><td>${v.date}</td><td>${esc(nameOf('patients', v.patientId))}</td><td>${esc(v.symptoms)}</td><td>${esc(v.diagnosis || '')}</td></tr>`))}`;
    }
    return `<h2>Doctors</h2><p>Click a doctor row to open the full profile.</p>
    ${table(['Doctor ID', 'Name', 'Specialty', 'Chamber', 'Fee', 'Days', 'Time', 'Status'], cache.doctors.map(d =>
      `<tr class="clickable" onclick="openDoctor('${d.id}')"><td>${esc(d.code || d.id)}</td><td><a class="link">${esc(d.name)}</a></td>
       <td>${esc(d.specialty)}</td><td>${esc(d.chamber)}</td><td>${bdt(d.fee)}</td><td>${esc(d.days)}</td><td>${esc(d.time)}</td>
       <td>${badge(d.active === false ? 'inactive' : 'active', d.active === false)}</td></tr>`))}
    <h3>Add doctor</h3>${doctorForm(ctx)}`;
  },
  bind({ bindForm, post, put }) {
    bindForm('f', post('doctors'));
    if (selectedDoctor && editingDoctor) bindForm('ef', async d => { await put('doctors', selectedDoctor)(d); editingDoctor = false; });
  },
});
window.openDoctor = id => { selectedDoctor = id; editingDoctor = false; Laruin.ctx.refresh(); };
window.backDoctors = () => { selectedDoctor = null; editingDoctor = false; Laruin.ctx.refresh(); };
window.editDoctor = () => { editingDoctor = true; Laruin.ctx.refresh(); };
window.toggleDoctor = async (id, activate) => { await Laruin.ctx.api(`doctors/${id}`, 'PUT', { active: activate }); await Laruin.ctx.refresh(); };
window.deleteDoctor = async id => { if (await Laruin.ctx.del('doctors', id, 'this doctor')) selectedDoctor = null; };
