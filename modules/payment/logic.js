'use strict';
/* Pure payment/billing logic — no I/O, unit-tested in test/payment.test.js */

/** Invoice math. items: [{name, qty, price}] ; discount/paid in BDT. */
function calcInvoice(items = [], discount = 0, paid = 0) {
  const subtotal = items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
  const disc = Math.min(Math.max(Number(discount) || 0, 0), subtotal);
  const total = subtotal - disc;
  const paidAmt = Math.max(Number(paid) || 0, 0);
  const due = Math.max(total - paidAmt, 0);
  const change = Math.max(paidAmt - total, 0);
  const status = due === 0 ? 'paid' : paidAmt > 0 ? 'partial' : 'unpaid';
  return { subtotal, discount: disc, total, paid: paidAmt, due, change, status };
}

/** Sum of payments collected on a YYYY-MM-DD date (invoice.payments[] or paid fallback). */
function collectionOn(invoices = [], date) {
  let sum = 0;
  for (const inv of invoices) {
    if (Array.isArray(inv.payments) && inv.payments.length) {
      for (const p of inv.payments) if (String(p.date).slice(0, 10) === date) sum += Number(p.amount) || 0;
    } else if (String(inv.date).slice(0, 10) === date) sum += Number(inv.paid) || 0;
  }
  return sum;
}

const PAYMENT_METHODS = ['cash', 'bKash', 'Nagad', 'card'];

module.exports = { calcInvoice, collectionOn, PAYMENT_METHODS };
