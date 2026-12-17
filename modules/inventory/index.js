'use strict';
const { registerCrud } = require('../../core/crud');
const { applyStockMovement, lowStockItems, expiredItems, expiringItems } = require('./logic');
const shift = (date, days) => { const d = new Date(date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };

module.exports = {
  name: 'inventory',
  toggle: { label: 'Pharmacy & Inventory', view: 'Pharmacy & Inventory', category: 'Pharmacy', dependsOn: [], packages: ['diagnostic-centre', 'full-hospital'], description: 'Medicine stock, batch/expiry, movements and low-stock alerts.' },
  collections: ['medicines', 'stockMovements'],
  seed(today) {
    return {
      medicines: [
        { id: 'm1', name: 'Paracetamol 500mg (Sample)', generic: 'Paracetamol', company: 'Sample Pharma', batch: 'SMP-001', expiry: shift(today, 365), stock: 500, reorderLevel: 100, purchasePrice: 1, price: 2, unit: 'tablet', active: true },
        { id: 'm2', name: 'Omeprazole 20mg (Sample)', generic: 'Omeprazole', company: 'Sample Pharma', batch: 'SMP-002', expiry: shift(today, 20), stock: 40, reorderLevel: 50, purchasePrice: 5, price: 8, unit: 'capsule', active: true },
        { id: 'm3', name: 'ORS Saline (Sample)', generic: 'ORS', company: 'Sample Pharma', batch: 'SMP-003', expiry: shift(today, -5), stock: 200, reorderLevel: 50, purchasePrice: 10, price: 15, unit: 'packet', active: true },
        { id: 'm4', name: 'Cetirizine 10mg (Sample)', generic: 'Cetirizine', company: 'Sample Pharma', batch: 'SMP-004', expiry: shift(today, 180), stock: 300, reorderLevel: 60, purchasePrice: 2, price: 4, unit: 'tablet', active: true },
      ],
      stockMovements: [],
    };
  },
  register(router) {
    router.add('GET', '/api/inventory/alerts', (ctx, req, res) => {
      const meds = ctx.db.medicines || [];
      const today = new Date(ctx.today() + 'T00:00:00Z');
      return ctx.send(res, 200, {
        lowStock: lowStockItems(meds), expired: expiredItems(meds, today),
        expiring: expiringItems(meds, today),
      });
    });
    router.add('GET', '/api/stockMovements', (ctx, req, res) =>
      ctx.send(res, 200, ctx.db.stockMovements || []));
    router.add('POST', '/api/medicines/:id/stock', async (ctx, req, res, params) => {
      const med = (ctx.db.medicines || []).find(m => m.id === params.id);
      if (!med) return ctx.send(res, 404, { error: 'medicine not found' });
      const body = await ctx.readBody(req);
      const r = applyStockMovement(med, body.type, body.qty);
      if (r.error) return ctx.send(res, 400, { error: r.error });
      med.stock = r.stock;
      const movement = { id: ctx.id(), medicineId: med.id, medicineName: med.name,
        type: body.type, qty: Number(body.qty), delta: r.delta, stockAfter: r.stock,
        note: body.note || '', date: ctx.today() };
      ctx.db.stockMovements = ctx.db.stockMovements || [];
      ctx.db.stockMovements.push(movement);
      ctx.save();
      return ctx.send(res, 200, { medicine: med, movement });
    });
    registerCrud(router, 'medicines', {
      beforeCreate(item) {
        if (!item.name) return 'Medicine name is required';
        for (const k of ['stock', 'reorderLevel', 'price', 'purchasePrice'])
          item[k] = Number(item[k]) || 0;
        item.active = item.active !== false;
      },
      beforeUpdate(item, body) {
        for (const k of ['stock', 'reorderLevel', 'price', 'purchasePrice'])
          if (body[k] !== undefined) body[k] = Number(body[k]) || 0;
      },
    });
  },
};
