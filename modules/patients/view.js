'use strict';
Laruin.registerView('Patients', {
  render({ cache, esc, table, form, field, select }) {
    return `<h2>Patients</h2><input id="q" placeholder="Search name / phone…" oninput="filterRows(this.value)">
    ${table(['Name', 'Age', 'Gender', 'Phone', 'Blood', 'Address'], cache.patients.map(p =>
      `<tr class="row"><td>${esc(p.name)}</td><td>${p.age}</td><td>${esc(p.gender)}</td><td>${esc(p.phone)}</td><td>${esc(p.bloodGroup)}</td><td>${esc(p.address)}</td></tr>`))}
    <h3>Add patient</h3>${form('f', field('Name', 'name', 'text', 'required') + field('Age', 'age', 'number') +
      select('Gender', 'gender', '<option>Male</option><option>Female</option><option>Other</option>') +
      field('Phone', 'phone') + field('Blood group', 'bloodGroup') + field('Address', 'address'))}`;
  },
  bind({ bindForm, post }) { bindForm('f', post('patients')); },
});
window.filterRows = q => document.querySelectorAll('.row').forEach(r => r.style.display = r.textContent.toLowerCase().includes(q.toLowerCase()) ? '' : 'none');
