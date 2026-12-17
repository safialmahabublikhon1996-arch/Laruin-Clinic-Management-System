'use strict';
/* Patients: list (click row -> detail + history), add, edit, delete. */
let selectedPatient = null, editingPatient = null;
Laruin.registerView('Patients', {
  async render(ctx) {
    const { cache, esc, bdt, table, form, field, select, badge, nameOf, api } = ctx;
    if (selectedPatient) {
      const h = await api(`patients/${selectedPatient}/history`);
      const p = h.patient;
      const editForm = editingPatient ? `<h3>Edit patient</h3>${form('ef',
        field('Name', 'name', 'text', `value="${esc(p.name)}" required`) +
        field('Age', 'age', 'number', `value="${p.age ?? ''}"`) +
        select('Gender', 'gender', ['Male', 'Female', 'Other'].map(g => `<option ${g === p.gender ? 'selected' : ''}>${g}</option>`).join('')) +
        field('Phone', 'phone', 'text', `value="${esc(p.phone || '')}"`) +
        field('Blood group', 'bloodGroup', 'text', `value="${esc(p.bloodGroup || '')}"`) +
        field('Guardian', 'guardian', 'text', `value="${esc(p.guardian || '')}"`) +
        field('Allergies', 'allergies', 'text', `value="${esc(p.allergies || '')}"`) +
        field('NID (optional)', 'nid', 'text', `value="${esc(p.nid || '')}"`) +
        field('Address', 'address', 'text', `value="${esc(p.address || '')}"`), 'Update patient')}` : '';
      return `<button class="btn small ghost" onclick="backPatients()">← All patients</button>
      <h2>${esc(p.name)} <span class="badge">${esc(p.code || p.id)}</span></h2>
      <div class="panel"><div class="kv">
        <div><b>Patient ID</b>${esc(p.code || p.id)}</div><div><b>Age / Gender</b>${p.age ?? '—'} / ${esc(p.gender || '—')}</div>
        <div><b>Phone</b>${esc(p.phone || '—')}</div><div><b>Blood group</b>${esc(p.bloodGroup || '—')}</div>
        <div><b>Guardian</b>${esc(p.guardian || '—')}</div><div><b>Allergies</b>${esc(p.allergies || '—')}</div>
        <div><b>Address</b>${esc(p.address || '—')}</div><div><b>Total due</b>${bdt(h.dueTotal)}</div>
      </div>
      <p><button class="btn small" onclick="editPatient()">Edit</button>
      <button class="btn small danger" onclick="deletePatient('${p.id}')">Delete</button></p></div>
      ${editForm}
      <h3>Appointments</h3>${table(['Date', 'Serial', 'Doctor', 'Complaint', 'Status'],
        h.appointments.map(a => `<tr><td>${a.date}</td><td>${a.serial}</td><td>${esc(nameOf('doctors', a.doctorId))}</td><td>${esc(a.complaint)}</td><td>${badge(a.status)}</td></tr>`))}
      <h3>Visits / prescriptions</h3>${table(['Date', 'Doctor', 'Symptoms', 'Diagnosis', 'Medicines'],
        h.visits.map(v => `<tr><td>${v.date}</td><td>${esc(nameOf('doctors', v.doctorId))}</td><td>${esc(v.symptoms)}</td><td>${esc(v.diagnosis || '')}</td>
          <td>${(v.medicines || []).map(m => esc(m.name)).join(', ')}</td></tr>`))}
      <h3>Diagnostic tests</h3>${table(['Date', 'Test', 'Status', 'Result'],
        h.testOrders.map(o => `<tr><td>${o.date}</td><td>${esc(nameOf('tests', o.testId))}</td><td>${badge(o.status)}</td><td>${esc(o.result || '')}</td></tr>`))}
      <h3>Payments / invoices</h3>${table(['Invoice', 'Date', 'Total', 'Paid', 'Due', 'Status'],
        h.invoices.map(i => `<tr><td>${esc(i.code || i.id)}</td><td>${i.date}</td><td>${bdt(i.total)}</td><td>${bdt(i.paid)}</td><td>${bdt(i.due)}</td><td>${badge(i.status, i.due > 0)}</td></tr>`))}`;
    }
    return `<h2>Patients</h2><p>Click a patient row to open the full profile and history.</p>
    <input id="q" placeholder="Search name / phone / patient ID…" oninput="filterPatientRows(this.value)">
    ${table(['Patient ID', 'Name', 'Age', 'Gender', 'Phone', 'Blood', 'Address'], cache.patients.map(p =>
      `<tr class="row clickable" onclick="openPatient('${p.id}')"><td>${esc(p.code || p.id)}</td><td><a class="link">${esc(p.name)}</a></td>
       <td>${p.age ?? ''}</td><td>${esc(p.gender)}</td><td>${esc(p.phone)}</td><td>${esc(p.bloodGroup)}</td><td>${esc(p.address)}</td></tr>`))}
    <h3>Add patient</h3>${form('f', field('Name', 'name', 'text', 'required') + field('Age', 'age', 'number') +
      select('Gender', 'gender', '<option>Male</option><option>Female</option><option>Other</option>') +
      field('Phone', 'phone') + field('Blood group', 'bloodGroup') + field('Guardian', 'guardian') +
      field('Allergies', 'allergies') + field('NID (optional)', 'nid') + field('Address', 'address'))}`;
  },
  bind({ bindForm, post, put }) {
    bindForm('f', post('patients'));
    if (selectedPatient && editingPatient) bindForm('ef', async d => { await put('patients', selectedPatient)(d); editingPatient = false; });
  },
});
window.openPatient = id => { selectedPatient = id; editingPatient = false; Laruin.ctx.refresh(); };
window.backPatients = () => { selectedPatient = null; editingPatient = false; Laruin.ctx.refresh(); };
window.editPatient = () => { editingPatient = true; Laruin.ctx.refresh(); };
window.deletePatient = async id => { if (await Laruin.ctx.del('patients', id, 'this patient')) selectedPatient = null; };
window.filterPatientRows = q => document.querySelectorAll('.row').forEach(r =>
  r.style.display = r.textContent.toLowerCase().includes(q.toLowerCase()) ? '' : 'none');
