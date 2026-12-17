'use strict';
/* OPD & Prescription: multi-medicine rows, saved list, printable pad. */
const DOSAGE = ['সকালে ও রাতে খাবার পর', 'দিনে ৩ বার খাবার পর', 'রাতে ঘুমানোর আগে', 'সকালে খালি পেটে', 'খাবার আগে', 'প্রয়োজনে'];
let medRows = 1, viewingVisit = null;
const medRow = (ctx, i) => `<div class="grid med-row">
  ${ctx.field(`Medicine ${i + 1} (name + strength)`, `med_name_${i}`)}
  ${ctx.select('Dosage instruction', `med_dosage_${i}`, DOSAGE.map(d => `<option>${d}</option>`).join(''))}
  ${ctx.field('Duration', `med_duration_${i}`, 'text', 'placeholder="7 days"')}
  ${ctx.field('Instruction', `med_instruction_${i}`)}</div>`;
Laruin.registerView('OPD & Prescription', {
  render(ctx) {
    const { cache, esc, table, form, field, textarea, select, opts, nameOf, today } = ctx;
    const v = cache.visits.find(x => x.id === viewingVisit);
    const detail = v ? `<div class="panel" id="rx">
      <h3 style="margin-top:0">Prescription — ${esc(nameOf('patients', v.patientId))}</h3>
      <div class="kv"><div><b>Date</b>${v.date}</div><div><b>Doctor</b>${esc(nameOf('doctors', v.doctorId))}</div>
      <div><b>Symptoms</b>${esc(v.symptoms)}</div><div><b>Findings</b>${esc(v.findings || '—')}</div>
      <div><b>Diagnosis</b>${esc(v.diagnosis || '—')}</div><div><b>Follow-up</b>${esc(v.followUp || '—')}</div></div>
      ${table(['Medicine', 'Dosage', 'Duration', 'Instruction'],
        (v.medicines || []).map(m => `<tr><td>${esc(m.name)}</td><td>${esc(m.dosage)}</td><td>${esc(m.duration)}</td><td>${esc(m.instruction || '')}</td></tr>`))}
      <p><b>Advised tests:</b> ${esc((v.advisedTests || []).join(', ') || '—')}<br><b>Advice:</b> ${esc(v.advice || '—')}</p>
      <button class="btn small" onclick="printRx('${v.id}')">Print prescription</button>
      <button class="btn small ghost" onclick="viewVisit(null)">Close</button></div>` : '';
    return `<h2>OPD Visit & Prescription</h2>${detail}
    ${table(['Date', 'Patient', 'Doctor', 'Symptoms', 'Diagnosis', 'Medicines', 'Follow-up', ''], [...cache.visits].reverse().map(x =>
      `<tr><td>${x.date}</td><td>${esc(nameOf('patients', x.patientId))}</td><td>${esc(nameOf('doctors', x.doctorId))}</td>
       <td>${esc(x.symptoms)}</td><td>${esc(x.diagnosis || '')}</td>
       <td>${(x.medicines || []).map(m => esc(m.name)).join(', ')}</td><td>${esc(x.followUp || '')}</td>
       <td><button class="btn small" onclick="viewVisit('${x.id}')">View / Print</button></td></tr>`))}
    <h3>New visit / prescription</h3>
    ${form('f', select('Patient', 'patientId', opts('patients', p => `${p.name} (${p.code || p.id})`)) +
      select('Doctor', 'doctorId', opts('doctors', d => d.name)) +
      field('Visit date', 'date', 'date', `value="${today()}"`) +
      field('Symptoms', 'symptoms') + field('Findings (BP, temp…)', 'findings') +
      field('Diagnosis', 'diagnosis') + field('Advised tests (comma separated)', 'advisedTests') +
      field('Follow-up date', 'followUp', 'date') + textarea('Advice', 'advice'))}
    <div id="medRows"></div>`;
  },
  bind(ctx) {
    const f = document.getElementById('f');
    if (!f) return;
    const holder = document.createElement('div');
    holder.innerHTML = Array.from({ length: medRows }, (_, i) => medRow(ctx, i)).join('') +
      '<button type="button" class="btn small ghost" id="addMed">+ Add another medicine</button>';
    f.insertBefore(holder, f.querySelector('button.btn'));
    holder.querySelector('#addMed').onclick = () => { medRows++; ctx.refresh(); };
    ctx.bindForm('f', d => {
      const medicines = [];
      for (let i = 0; i < medRows; i++) if (d[`med_name_${i}`]) medicines.push({
        name: d[`med_name_${i}`], dosage: d[`med_dosage_${i}`],
        duration: d[`med_duration_${i}`], instruction: d[`med_instruction_${i}`] });
      medRows = 1;
      return ctx.api('visits', 'POST', { patientId: d.patientId, doctorId: d.doctorId, date: d.date,
        symptoms: d.symptoms, findings: d.findings, diagnosis: d.diagnosis,
        advisedTests: d.advisedTests, followUp: d.followUp, advice: d.advice, medicines });
    });
  },
});
window.viewVisit = id => { viewingVisit = id; Laruin.ctx.refresh(); };
window.printRx = id => {
  const ctx = Laruin.ctx, v = ctx.cache.visits.find(x => x.id === id), s = ctx.cache.settings;
  const p = ctx.cache.patients.find(x => x.id === v.patientId) || {};
  ctx.printArea(`<div class="head"><h2>${ctx.esc(s.clinicDisplayName || 'Laruin Clinic Management System')}</h2>
    <p>${ctx.esc(s.address || '')} · ${ctx.esc(s.phone || '')}</p></div>
    <p><b>Patient:</b> ${ctx.esc(p.name)} (${ctx.esc(p.code || p.id)}) · Age ${p.age ?? ''} · ${ctx.esc(p.gender || '')}<br>
    <b>Doctor:</b> ${ctx.esc(ctx.nameOf('doctors', v.doctorId))} · <b>Date:</b> ${v.date}</p>
    <p><b>Symptoms:</b> ${ctx.esc(v.symptoms)}<br><b>Findings:</b> ${ctx.esc(v.findings || '')}<br><b>Diagnosis:</b> ${ctx.esc(v.diagnosis || '')}</p>
    <h3>Rx</h3><table><tr><th>Medicine</th><th>Dosage</th><th>Duration</th><th>Instruction</th></tr>
    ${(v.medicines || []).map(m => `<tr><td>${ctx.esc(m.name)}</td><td>${ctx.esc(m.dosage)}</td><td>${ctx.esc(m.duration)}</td><td>${ctx.esc(m.instruction || '')}</td></tr>`).join('')}</table>
    <p><b>Advised tests:</b> ${ctx.esc((v.advisedTests || []).join(', '))}<br><b>Advice:</b> ${ctx.esc(v.advice || '')}<br><b>Follow-up:</b> ${ctx.esc(v.followUp || '')}</p>`);
};
