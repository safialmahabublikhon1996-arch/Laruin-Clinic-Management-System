'use strict';
Laruin.registerView('Diagnostic Tests', {
  render({ cache, esc, bdt, table, form, field, select, opts, nameOf }) {
    const next = { ordered: 'collected', collected: 'processing', processing: 'reported', reported: 'delivered' };
    return `<h2>Diagnostic Tests</h2><h3>Catalog</h3>${table(['Test', 'Category', 'Price'], cache.tests.map(t =>
      `<tr><td>${esc(t.name)}</td><td>${esc(t.category)}</td><td>${bdt(t.price)}</td></tr>`))}
    ${form('tf', field('New test name', 'name', 'text', 'required') + field('Category', 'category') + field('Price (BDT)', 'price', 'number'))}
    <h3>Orders & sample status</h3>${table(['Date', 'Patient', 'Test', 'Status', 'Result', ''], cache.testOrders.map(o =>
      `<tr><td>${o.date}</td><td>${esc(nameOf('patients', o.patientId))}</td><td>${esc(nameOf('tests', o.testId))}</td>
       <td><span class="badge">${o.status}</span></td><td>${esc(o.result)}</td>
       <td>${next[o.status] ? `<button class="btn small" onclick="advanceTest('${o.id}','${next[o.status]}')">Mark ${next[o.status]}</button>` : ''}</td></tr>`))}
    <h3>Order test</h3>${form('f', select('Patient', 'patientId', opts('patients', p => p.name)) +
      select('Test', 'testId', opts('tests', t => `${t.name} — ${bdt(t.price)}`)) + field('Result (enter when reported)', 'result'))}`;
  },
  bind({ bindForm, post }) { bindForm('f', post('testOrders')); bindForm('tf', post('tests')); },
});
window.advanceTest = async (id, status) => {
  const result = status === 'reported' ? prompt('Enter result:') || '' : undefined;
  await Laruin.ctx.api('testOrders/' + id, 'PUT', result !== undefined ? { status, result } : { status });
  await Laruin.ctx.refresh();
};
