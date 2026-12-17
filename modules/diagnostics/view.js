'use strict';
/* Diagnostics: catalog add/edit, orders, status flow, parameter results, print. */
let editingTest = null, resultOrder = null;
const NEXT = { ordered: 'collected', collected: 'processing', processing: 'reported', reported: 'delivered' };
Laruin.registerView('Diagnostic Tests', {
  render(ctx) {
    const { cache, esc, bdt, table, form, field, textarea, select, opts, nameOf, badge } = ctx;
    const ed = cache.tests.find(t => t.id === editingTest);
    const ro = cache.testOrders.find(o => o.id === resultOrder);
    const resultPanel = ro ? `<div class="panel"><h3 style="margin-top:0">Result entry — ${esc(nameOf('tests', ro.testId))} for ${esc(nameOf('patients', ro.patientId))}</h3>
      ${form('rf', (ro.results && ro.results.length ? ro.results : [{ parameter: 'Result', value: ro.result || '', unit: '', refRange: '' }])
        .map((r, i) => field(`${r.parameter}${r.unit ? ' (' + r.unit + ')' : ''}${r.refRange ? ' [ref: ' + r.refRange + ']' : ''}`,
          `res_${i}`, 'text', `value="${esc(r.value || '')}"`)).join('') +
        field('Summary / impression', 'result', 'text', `value="${esc(ro.result || '')}"`), 'Save result')}
      <button class="btn small ghost" onclick="openResult(null)">Close</button></div>` : '';
    return `<h2>Diagnostic Tests</h2>${resultPanel}
    <h3>Test catalog</h3>${table(['Code', 'Test', 'Category', 'Sample', 'Report days', 'Price', 'Parameters', 'Actions'], cache.tests.map(t =>
      `<tr><td>${esc(t.code || '')}</td><td>${esc(t.name)}</td><td>${esc(t.category)}</td><td>${esc(t.sampleType || '')}</td>
       <td>${t.reportDays ?? ''}</td><td>${bdt(t.price)}</td>
       <td>${(t.parameters || []).map(p => esc(p.name)).join(', ')}</td>
       <td><button class="btn small ghost" onclick="editTest('${t.id}')">Edit</button>
       <button class="btn small danger" onclick="Laruin.ctx.del('tests','${t.id}','this test')">Delete</button></td></tr>`))}
    <h3>${ed ? 'Edit test' : 'Add test to catalog'}</h3>
    ${form(ed ? 'etf' : 'tf', field('Test name', 'name', 'text', `value="${esc(ed ? ed.name : '')}" required`) +
      field('Code', 'code', 'text', `value="${esc(ed ? ed.code || '' : '')}"`) +
      field('Category', 'category', 'text', `value="${esc(ed ? ed.category || '' : '')}"`) +
      field('Sample type', 'sampleType', 'text', `value="${esc(ed ? ed.sampleType || '' : '')}"`) +
      field('Report days', 'reportDays', 'number', `value="${ed ? ed.reportDays ?? '' : ''}"`) +
      field('Price (BDT)', 'price', 'number', `value="${ed ? ed.price ?? '' : ''}"`) +
      textarea('Parameters (one per line: Name | Unit | Reference range)', 'parametersText',
        ed ? (ed.parameters || []).map(p => `${p.name} | ${p.unit || ''} | ${p.refRange || ''}`).join('\n') : ''),
      ed ? 'Update test' : 'Add test')}
    ${ed ? '<button class="btn ghost" onclick="editTest(null)">Cancel edit</button>' : ''}
    <h3>Test orders & sample status</h3>${table(['Date', 'Patient', 'Test', 'Doctor', 'Price', 'Status', 'Result', 'Actions'], [...cache.testOrders].reverse().map(o =>
      `<tr><td>${o.date}</td><td>${esc(nameOf('patients', o.patientId))}</td><td>${esc(nameOf('tests', o.testId))}</td>
       <td>${esc(nameOf('doctors', o.doctorId))}</td><td>${bdt(o.price)}</td><td>${badge(o.status)}</td>
       <td>${esc(o.result || (o.results || []).filter(r => r.value).map(r => `${r.parameter}: ${r.value}`).join('; '))}</td>
       <td><button class="btn small ghost" onclick="openResult('${o.id}')">Enter result</button>
       ${NEXT[o.status] ? `<button class="btn small" onclick="advanceTest('${o.id}','${NEXT[o.status]}')">Mark ${NEXT[o.status]}</button>` : ''}
       <button class="btn small ghost" onclick="printReport('${o.id}')">Print report</button></td></tr>`))}
    <h3>Order test for patient</h3>${form('f', select('Patient', 'patientId', opts('patients', p => `${p.name} (${p.code || p.id})`)) +
      select('Test', 'testId', opts('tests', t => `${t.name} — ${bdt(t.price)}`)) +
      select('Referred by doctor', 'doctorId', '<option value="">—</option>' + opts('doctors', d => d.name)), 'Order test')}`;
  },
  bind(ctx) {
    const parseParams = d => {
      d.parameters = String(d.parametersText || '').split('\n').map(line => {
        const [name, unit, refRange] = line.split('|').map(s => (s || '').trim());
        return name ? { name, unit: unit || '', refRange: refRange || '' } : null;
      }).filter(Boolean);
      delete d.parametersText;
      return ctx.numify(d);
    };
    ctx.bindForm('tf', d => ctx.api('tests', 'POST', parseParams(d)));
    if (editingTest) ctx.bindForm('etf', async d => { await ctx.api(`tests/${editingTest}`, 'PUT', parseParams(d)); editingTest = null; });
    ctx.bindForm('f', ctx.post('testOrders'));
    if (resultOrder) ctx.bindForm('rf', d => {
      const o = ctx.cache.testOrders.find(x => x.id === resultOrder);
      const results = (o.results && o.results.length ? o.results : [{ parameter: 'Result', unit: '', refRange: '' }])
        .map((r, i) => ({ ...r, value: d[`res_${i}`] || '' }));
      resultOrder = null;
      return ctx.api(`testOrders/${o.id}`, 'PUT', { results, result: d.result });
    });
  },
});
window.editTest = id => { editingTest = id; Laruin.ctx.refresh(); };
window.openResult = id => { resultOrder = id; Laruin.ctx.refresh(); };
window.advanceTest = async (id, status) => {
  await Laruin.ctx.api('testOrders/' + id, 'PUT', { status });
  await Laruin.ctx.refresh();
};
window.printReport = id => {
  const ctx = Laruin.ctx, o = ctx.cache.testOrders.find(x => x.id === id), s = ctx.cache.settings;
  const p = ctx.cache.patients.find(x => x.id === o.patientId) || {};
  ctx.printArea(`<div class="head"><h2>${ctx.esc(s.clinicDisplayName || 'Laruin Clinic Management System')}</h2>
    <p>${ctx.esc(s.address || '')} · ${ctx.esc(s.phone || '')}</p><h3>Diagnostic Report</h3></div>
    <p><b>Patient:</b> ${ctx.esc(p.name)} (${ctx.esc(p.code || p.id)}) · Age ${p.age ?? ''} · ${ctx.esc(p.gender || '')}<br>
    <b>Test:</b> ${ctx.esc(ctx.nameOf('tests', o.testId))} · <b>Date:</b> ${o.date} · <b>Status:</b> ${o.status}</p>
    <table><tr><th>Parameter</th><th>Result</th><th>Unit</th><th>Reference range</th></tr>
    ${(o.results || []).map(r => `<tr><td>${ctx.esc(r.parameter)}</td><td>${ctx.esc(r.value)}</td><td>${ctx.esc(r.unit)}</td><td>${ctx.esc(r.refRange)}</td></tr>`).join('')}</table>
    <p><b>Summary:</b> ${ctx.esc(o.result || '')}</p><p>${ctx.esc(s.reportFooter || '')}</p>`);
};
