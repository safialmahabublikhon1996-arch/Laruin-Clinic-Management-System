'use strict';
/* Pharmacy & Inventory: add/edit, stock in/out/sale, alerts, movements. */
let editingMed = null, stockMed = null;
Laruin.registerView('Pharmacy & Inventory', {
  async render(ctx) {
    const { cache, esc, bdt, table, form, field, select, badge } = ctx;
    const alerts = await ctx.api('inventory/alerts');
    const ed = cache.medicines.find(m => m.id === editingMed);
    const sm = cache.medicines.find(m => m.id === stockMed);
    const today = ctx.today();
    const alertFor = m => m.expiry && m.expiry < today ? badge('EXPIRED', true)
      : m.stock <= m.reorderLevel ? badge('Low stock', true) : badge('OK');
    return `<h2>Pharmacy & Inventory</h2>
    <div class="cards"><div class="card">Medicines<b>${cache.medicines.length}</b></div>
    <div class="card">Low stock<b>${alerts.lowStock.length}</b></div>
    <div class="card">Expired<b>${alerts.expired.length}</b></div>
    <div class="card">Expiring within 30 days<b>${alerts.expiring.length}</b></div></div>
    ${sm ? `<div class="panel"><h3 style="margin-top:0">Stock movement — ${esc(sm.name)} (current stock ${sm.stock})</h3>
      ${form('sf', select('Type', 'type', '<option value="in">Stock in (purchase)</option><option value="out">Stock out</option><option value="sale">Sale</option><option value="adjust">Adjust to qty</option>') +
        field('Quantity', 'qty', 'number', 'required min="1"') + field('Note', 'note'), 'Apply movement')}
      <button class="btn small ghost" onclick="stockFor(null)">Cancel</button></div>` : ''}
    ${table(['Medicine', 'Generic', 'Batch', 'Expiry', 'Stock', 'Reorder at', 'Purchase', 'Sale price', 'Alert', 'Actions'], cache.medicines.map(m =>
      `<tr><td>${esc(m.name)}</td><td>${esc(m.generic || '')}</td><td>${esc(m.batch)}</td><td>${esc(m.expiry)}</td>
       <td>${m.stock} ${esc(m.unit || '')}</td><td>${m.reorderLevel}</td><td>${bdt(m.purchasePrice)}</td><td>${bdt(m.price)}</td>
       <td>${alertFor(m)}</td>
       <td><button class="btn small" onclick="stockFor('${m.id}')">Stock in/out</button>
       <button class="btn small ghost" onclick="editMed('${m.id}')">Edit</button>
       <button class="btn small danger" onclick="Laruin.ctx.del('medicines','${m.id}','this medicine')">Delete</button></td></tr>`))}
    <h3>${ed ? 'Edit medicine' : 'Add medicine'}</h3>
    ${form(ed ? 'ef' : 'f', field('Name', 'name', 'text', `value="${esc(ed ? ed.name : '')}" required`) +
      field('Generic', 'generic', 'text', `value="${esc(ed ? ed.generic || '' : '')}"`) +
      field('Company', 'company', 'text', `value="${esc(ed ? ed.company || '' : '')}"`) +
      field('Batch', 'batch', 'text', `value="${esc(ed ? ed.batch || '' : '')}"`) +
      field('Expiry', 'expiry', 'date', `value="${ed ? ed.expiry || '' : ''}"`) +
      field('Stock', 'stock', 'number', `value="${ed ? ed.stock ?? '' : ''}"`) +
      field('Unit', 'unit', 'text', `value="${esc(ed ? ed.unit || '' : '')}" placeholder="tablet/packet"`) +
      field('Reorder level', 'reorderLevel', 'number', `value="${ed ? ed.reorderLevel ?? '' : ''}"`) +
      field('Purchase price (BDT)', 'purchasePrice', 'number', `value="${ed ? ed.purchasePrice ?? '' : ''}"`) +
      field('Sale price (BDT)', 'price', 'number', `value="${ed ? ed.price ?? '' : ''}"`),
      ed ? 'Update medicine' : 'Add medicine')}
    ${ed ? '<button class="btn ghost" onclick="editMed(null)">Cancel edit</button>' : ''}
    <h3>Recent stock movements</h3>${table(['Date', 'Medicine', 'Type', 'Qty', 'Stock after', 'Note'],
      [...cache.stockMovements].reverse().slice(0, 20).map(mv =>
        `<tr><td>${mv.date}</td><td>${esc(mv.medicineName)}</td><td>${badge(mv.type)}</td><td>${mv.delta > 0 ? '+' : ''}${mv.delta}</td><td>${mv.stockAfter}</td><td>${esc(mv.note || '')}</td></tr>`))}`;
  },
  bind(ctx) {
    ctx.bindForm('f', ctx.post('medicines'));
    if (editingMed) ctx.bindForm('ef', async d => { await ctx.put('medicines', editingMed)(d); editingMed = null; });
    if (stockMed) ctx.bindForm('sf', async d => {
      await ctx.api(`medicines/${stockMed}/stock`, 'POST', { type: d.type, qty: +d.qty, note: d.note });
      stockMed = null;
    });
  },
});
window.editMed = id => { editingMed = id; Laruin.ctx.refresh(); };
window.stockFor = id => { stockMed = id; Laruin.ctx.refresh(); };
