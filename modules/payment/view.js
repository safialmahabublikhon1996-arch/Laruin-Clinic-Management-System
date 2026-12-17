'use strict';
/* Payment: invoice (consultation + tests + pharmacy), partial payment, receipt. */
let payingInvoice = null, viewingInvoice = null;
Laruin.registerView('Payment', {
  render(ctx) {
    const { cache, esc, bdt, table, form, field, select, opts, nameOf, badge } = ctx;
    const due = cache.invoices.filter(i => i.due > 0);
    const vi = cache.invoices.find(i => i.id === viewingInvoice);
    const detail = vi ? `<div class="panel"><h3 style="margin-top:0">Receipt ${esc(vi.code || vi.id)} — ${esc(nameOf('patients', vi.patientId))}</h3>
      ${table(['Item', 'Qty', 'Price', 'Amount'], vi.items.map(x =>
        `<tr><td>${esc(x.name)}</td><td>${x.qty}</td><td>${bdt(x.price)}</td><td>${bdt(x.qty * x.price)}</td></tr>`))}
      <p>Subtotal ${bdt(vi.subtotal)} · Discount ${bdt(vi.discount)} · <b>Total ${bdt(vi.total)}</b> ·
      Paid ${bdt(vi.paid)} · <b>Due ${bdt(vi.due)}</b> ${badge(vi.status, vi.due > 0)}</p>
      <h4>Payments</h4>${table(['Date', 'Amount', 'Method'],
        (vi.payments || []).map(p => `<tr><td>${p.date}</td><td>${bdt(p.amount)}</td><td>${esc(p.method)}</td></tr>`))}
      <button class="btn small" onclick="printReceipt('${vi.id}')">Print receipt</button>
      <button class="btn small ghost" onclick="viewInvoice(null)">Close</button></div>` : '';
    const payForm = payingInvoice ? `<div class="panel"><h3 style="margin-top:0">Add payment</h3>
      ${form('pf', field('Amount (BDT)', 'amount', 'number', 'required min="1"') +
        select('Method', 'method', ['cash', 'bKash', 'Nagad', 'card'].map(m => `<option>${m}</option>`).join('')), 'Collect payment')}
      <button class="btn small ghost" onclick="payInvoice(null)">Cancel</button></div>` : '';
    return `<h2>Billing / Payment</h2>${detail}${payForm}
    <div class="cards"><div class="card">Invoices<b>${cache.invoices.length}</b></div>
    <div class="card">Invoices with due<b>${due.length}</b></div>
    <div class="card">Total due<b>${bdt(due.reduce((s, i) => s + i.due, 0))}</b></div></div>
    ${table(['Invoice', 'Date', 'Patient', 'Items', 'Total', 'Paid', 'Due', 'Status', 'Actions'], [...cache.invoices].reverse().map(i =>
      `<tr><td>${esc(i.code || i.id)}</td><td>${i.date}</td><td>${esc(nameOf('patients', i.patientId))}</td>
       <td>${i.items.map(x => `${esc(x.name)} ×${x.qty}`).join(', ')}</td>
       <td>${bdt(i.total)}</td><td>${bdt(i.paid)}</td><td>${bdt(i.due)}</td><td>${badge(i.status, i.due > 0)}</td>
       <td><button class="btn small ghost" onclick="viewInvoice('${i.id}')">Receipt</button>
       ${i.due > 0 ? `<button class="btn small" onclick="payInvoice('${i.id}')">Collect due</button>` : ''}</td></tr>`))}
    <h3>New invoice</h3>
    ${form('f', select('Patient', 'patientId', opts('patients', p => `${p.name} (${p.code || p.id})`)) +
      select('Consultation (doctor)', 'doctorId', '<option value="">None</option>' + opts('doctors', d => `${d.name} — ${bdt(d.fee)}`)) +
      select('Diagnostic test', 'testId', '<option value="">None</option>' + opts('tests', t => `${t.name} — ${bdt(t.price)}`)) +
      select('Pharmacy medicine (sale reduces stock)', 'medicineId', '<option value="">None</option>' + opts('medicines', m => `${m.name} — stock ${m.stock} — ${bdt(m.price)}`)) +
      field('Medicine qty', 'medicineQty', 'number', 'value="1" min="1"') +
      field('Other item name', 'otherName') + field('Other item price (BDT)', 'otherPrice', 'number', 'value="0"') +
      field('Discount (BDT)', 'discount', 'number', 'value="0"') +
      field('Paid now (BDT)', 'paid', 'number', 'value="0"') +
      select('Payment method', 'method', ['cash', 'bKash', 'Nagad', 'card'].map(m => `<option>${m}</option>`).join('')),
      'Create invoice')}`;
  },
  bind(ctx) {
    ctx.bindForm('f', d => {
      const items = [];
      const doc = ctx.cache.doctors.find(x => x.id === d.doctorId);
      const test = ctx.cache.tests.find(x => x.id === d.testId);
      const med = ctx.cache.medicines.find(x => x.id === d.medicineId);
      if (doc) items.push({ name: 'Consultation - ' + doc.name, type: 'consultation', qty: 1, price: doc.fee });
      if (test) items.push({ name: test.name, type: 'test', qty: 1, price: test.price });
      if (med) items.push({ name: med.name, type: 'pharmacy', medicineId: med.id, qty: +d.medicineQty || 1, price: med.price });
      if (d.otherName && +d.otherPrice > 0) items.push({ name: d.otherName, type: 'other', qty: 1, price: +d.otherPrice });
      if (!items.length) { alert('Add at least one item'); throw new Error('no items'); }
      return ctx.api('invoices', 'POST', { patientId: d.patientId, doctorId: d.doctorId || undefined,
        items, discount: +d.discount, paid: +d.paid, method: d.method });
    });
    if (payingInvoice) ctx.bindForm('pf', async d => {
      await ctx.api(`invoices/${payingInvoice}/payments`, 'POST', { amount: +d.amount, method: d.method });
      payingInvoice = null;
    });
  },
});
window.viewInvoice = id => { viewingInvoice = id; Laruin.ctx.refresh(); };
window.payInvoice = id => { payingInvoice = id; Laruin.ctx.refresh(); };
window.printReceipt = id => {
  const ctx = Laruin.ctx, i = ctx.cache.invoices.find(x => x.id === id), s = ctx.cache.settings;
  ctx.printArea(`<div class="head"><h2>${ctx.esc(s.clinicDisplayName || 'Laruin Clinic Management System')}</h2>
    <p>${ctx.esc(s.address || '')} · ${ctx.esc(s.phone || '')}</p><h3>Money Receipt ${ctx.esc(i.code || i.id)}</h3></div>
    <p><b>Patient:</b> ${ctx.esc(ctx.nameOf('patients', i.patientId))} · <b>Date:</b> ${i.date}</p>
    <table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>
    ${i.items.map(x => `<tr><td>${ctx.esc(x.name)}</td><td>${x.qty}</td><td>${ctx.bdt(x.price)}</td><td>${ctx.bdt(x.qty * x.price)}</td></tr>`).join('')}</table>
    <p>Subtotal ${ctx.bdt(i.subtotal)} · Discount ${ctx.bdt(i.discount)} · <b>Total ${ctx.bdt(i.total)}</b><br>
    Paid ${ctx.bdt(i.paid)} · <b>Due ${ctx.bdt(i.due)}</b> (${ctx.esc(i.status)})</p>
    <p>${ctx.esc(s.reportFooter || '')}</p>`);
};
