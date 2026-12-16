'use strict';
Laruin.registerView('Payment', {
  render({ cache, esc, bdt, table, form, field, select, opts, nameOf }) {
    return `<h2>Billing / Payment</h2>${table(['Date', 'Patient', 'Items', 'Total', 'Paid', 'Due', 'Method', 'Status'], cache.invoices.map(i =>
      `<tr><td>${i.date}</td><td>${esc(nameOf('patients', i.patientId))}</td><td>${i.items.map(x => esc(x.name)).join(', ')}</td>
       <td>${bdt(i.total)}</td><td>${bdt(i.paid)}</td><td>${bdt(i.due)}</td><td>${esc(i.method)}</td><td><span class="badge ${i.due ? 'warn' : ''}">${i.status}</span></td></tr>`))}
    <h3>New invoice (consultation + test)</h3>${form('f', select('Patient', 'patientId', opts('patients', p => p.name)) +
      select('Doctor (consultation fee)', 'doctorId', opts('doctors', d => `${d.name} — ${bdt(d.fee)}`)) +
      select('Test (optional)', 'testId', '<option value="">None</option>' + opts('tests', t => `${t.name} — ${bdt(t.price)}`)) +
      field('Discount (BDT)', 'discount', 'number', 'value="0"') + field('Paid now (BDT)', 'paid', 'number', 'value="0"') +
      select('Payment method', 'method', '<option>cash</option><option>bKash</option><option>Nagad</option><option>card</option>'))}`;
  },
  bind({ bindForm, api, cache }) {
    bindForm('f', d => {
      const doc = cache.doctors.find(x => x.id === d.doctorId), test = cache.tests.find(x => x.id === d.testId);
      const items = [{ name: 'Consultation - ' + doc.name, qty: 1, price: doc.fee }];
      if (test) items.push({ name: test.name, qty: 1, price: test.price });
      return api('invoices', 'POST', { patientId: d.patientId, items, discount: +d.discount, paid: +d.paid, method: d.method });
    });
  },
});
