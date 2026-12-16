'use strict';
Laruin.registerView('OPD & Prescription', {
  render({ cache, esc, table, form, field, select, opts, nameOf }) {
    const dosage = ['সকালে ও রাতে খাবার পর', 'দিনে ৩ বার খাবার পর', 'রাতে ঘুমানোর আগে', 'সকালে খালি পেটে'];
    return `<h2>OPD Visit & Prescription</h2>${table(['Date', 'Patient', 'Doctor', 'Symptoms', 'Medicines', 'Advised tests', 'Follow-up'], cache.visits.map(v =>
      `<tr><td>${v.date}</td><td>${esc(nameOf('patients', v.patientId))}</td><td>${esc(nameOf('doctors', v.doctorId))}</td><td>${esc(v.symptoms)}</td>
       <td>${esc(v.medicine)} — ${esc(v.dosage)}</td><td>${esc(v.advisedTests)}</td><td>${esc(v.followUp)}</td></tr>`))}
    <h3>New visit / prescription</h3>${form('f', select('Patient', 'patientId', opts('patients', p => p.name)) +
      select('Doctor', 'doctorId', opts('doctors', d => d.name)) + field('Symptoms', 'symptoms') +
      field('Medicine (name + strength)', 'medicine') + select('Dosage instruction', 'dosage', dosage.map(d => `<option>${d}</option>`).join('')) +
      field('Advised tests', 'advisedTests') + field('Follow-up date', 'followUp', 'date'))}`;
  },
  bind({ bindForm, api, today }) { bindForm('f', d => api('visits', 'POST', { ...d, date: today() })); },
});
