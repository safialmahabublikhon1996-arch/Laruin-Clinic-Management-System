'use strict';
const { registerCrud } = require('../../core/crud');
const { calcInvoice } = require('./logic');

module.exports = {
  name: 'payment',
  collections: ['invoices'],
  seed(today) {
    return {
      invoices: [
        { id: 'inv1', patientId: 'p1', date: today, items: [{ name: 'Consultation - Dr. Sample One', qty: 1, price: 500 }, { name: 'CBC', qty: 1, price: 400 }], discount: 0, paid: 900, due: 0, total: 900, status: 'paid', method: 'cash', payments: [{ date: today, amount: 900, method: 'cash' }] },
      ],
    };
  },
  register(router) {
    registerCrud(router, 'invoices', {
      beforeCreate(item, ctx) {
        const calc = calcInvoice(item.items, item.discount, item.paid);
        Object.assign(item, calc, {
          date: item.date || ctx.today(),
          payments: calc.paid ? [{ date: ctx.today(), amount: calc.paid, method: item.method || 'cash' }] : [],
        });
      },
      afterUpdate(item) {
        Object.assign(item, calcInvoice(item.items, item.discount, item.paid));
      },
    });
  },
};
