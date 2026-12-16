'use strict';
Laruin.registerView('Pharmacy & Inventory', {
  render({ cache, esc, bdt, table, form, field }) {
    return `<h2>Pharmacy & Inventory</h2>${table(['Medicine', 'Batch', 'Expiry', 'Stock', 'Reorder at', 'Price', 'Alert'], cache.medicines.map(m =>
      `<tr><td>${esc(m.name)}</td><td>${esc(m.batch)}</td><td>${esc(m.expiry)}</td><td>${m.stock}</td><td>${m.reorderLevel}</td><td>${bdt(m.price)}</td>
       <td>${m.stock <= m.reorderLevel ? '<span class="badge warn">Low stock</span>' : ''}</td></tr>`))}
    <h3>Add medicine</h3>${form('f', field('Name', 'name', 'text', 'required') + field('Batch', 'batch') +
      field('Expiry', 'expiry', 'date') + field('Stock', 'stock', 'number') + field('Reorder level', 'reorderLevel', 'number') + field('Price (BDT)', 'price', 'number'))}`;
  },
  bind({ bindForm, post }) { bindForm('f', post('medicines')); },
});
