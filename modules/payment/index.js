'use strict';
const { registerCrud } = require('../../core/crud');
const { calcInvoice, applyPayment } = require('./logic');
const { applySaleItems } = require('../inventory/logic');

module.exports = {
  name: 'payment',
  toggle: { label: 'Billing & Payment', view: 'Payment', category: 'Billing', dependsOn: ['patients'], packages: ['basic-clinic', 'diagnostic-centre', 'full-hospital'], description: 'Invoices, partial payment, due collection and receipts. Works without pharmacy/IPD.' },
  collections: ['invoices'],
  seed(today) {
    return { invoices: [
      { id: 'inv1', code: 'INV-1001', patientId: 'p1', doctorId: 'd1', date: today,
        items: [{ name: 'Consultation - Dr. Sample One', type: 'consultation', qty: 1, price: 500 },
                { name: 'CBC', type: 'test', qty: 1, price: 400 }],
        subtotal: 900, discount: 0, total: 900, paid: 900, due: 0, change: 0, status: 'paid',
        method: 'cash', payments: [{ date: today, amount: 900, method: 'cash' }] },
      { id: 'inv2', code: 'INV-1002', patientId: 'p2', doctorId: 'd1', date: today,
        items: [{ name: 'Consultation - Dr. Sample One', type: 'consultation', qty: 1, price: 500 },
                { name: 'Blood Sugar (Fasting)', type: 'test', qty: 1, price: 200 }],
        subtotal: 700, discount: 100, total: 600, paid: 300, due: 300, change: 0, status: 'partial',
        method: 'bKash', payments: [{ date: today, amount: 300, method: 'bKash' }] },
    ] };
  },
  register(router) {
    router.add('POST', '/api/invoices/:id/payments', async (ctx, req, res, params) => {
      const inv = (ctx.db.invoices || []).find(i => i.id === params.id);
      if (!inv) return ctx.send(res, 404, { error: 'invoice not found' });
      const body = await ctx.readBody(req);
      const r = applyPayment(inv, body.amount);
      if (r.error) return ctx.send(res, 400, { error: r.error });
      Object.assign(inv, r);
      inv.payments = inv.payments || [];
      inv.payments.push({ date: body.date || ctx.today(), amount: Number(body.amount), method: body.method || 'cash' });
      inv.method = body.method || inv.method;
      ctx.save();
      return ctx.send(res, 200, inv);
    });
    registerCrud(router, 'invoices', {
      beforeCreate(item, ctx) {
        if (!item.patientId) return 'Patient is required';
        if (!Array.isArray(item.items) || !item.items.length) return 'Invoice needs at least one item';
        /* Billing works without pharmacy/IPD; only pharmacy items need the
           inventory module (stock cannot move while it is switched off). */
        if (ctx.moduleEnabled && !ctx.moduleEnabled('inventory') &&
            item.items.some(i => i.type === 'pharmacy' || i.medicineId))
          return 'Pharmacy & Inventory module is disabled: pharmacy items cannot be billed. Enable it in Settings > Modules & Packages, or bill consultation/tests only.';
        // Pharmacy sale reduces stock (inventory logic; all-or-nothing).
        const sale = applySaleItems(ctx.db.medicines || [], item.items);
        if (sale.error) return sale.error;
        item.soldMedicines = sale.sold;
        ctx.db.stockMovements = ctx.db.stockMovements || [];
        for (const s of sale.sold) ctx.db.stockMovements.push({
          id: ctx.id(), medicineId: s.medicineId, medicineName: s.name, type: 'sale',
          qty: s.qty, delta: -s.qty, stockAfter: s.stockAfter, note: 'Invoice sale', date: ctx.today(),
        });
        const calc = calcInvoice(item.items, item.discount, item.paid);
        Object.assign(item, calc, {
          code: item.code || `INV-${1001 + (ctx.db.invoices || []).length}`,
          date: item.date || ctx.today(),
          payments: calc.paid ? [{ date: item.date || ctx.today(), amount: calc.paid, method: item.method || 'cash' }] : [],
        });
      },
      beforeUpdate(item, body) {
        // Editing items after creation does not re-adjust stock (documented limit);
        // use a new invoice / stock movement for corrections.
        if (body.items !== undefined && (!Array.isArray(body.items) || !body.items.length))
          return 'Invoice needs at least one item';
      },
      afterUpdate(item) {
        Object.assign(item, calcInvoice(item.items, item.discount, item.paid));
      },
      listFilter: (i, q) => (!q.get('patientId') || i.patientId === q.get('patientId')) &&
                            (!(q.get('due') === '1') || (Number(i.due) || 0) > 0),
    });
  },
};
