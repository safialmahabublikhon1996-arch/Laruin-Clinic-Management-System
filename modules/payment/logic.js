'use strict';
/* Pure payment/billing logic — no I/O, unit-tested in test/payment.test.js */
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
/** Apply a later (partial) payment to an invoice; returns new totals. Pure. */
function applyPayment(invoice, amount) {
  const amt = Number(amount) || 0;
  if (amt <= 0) return { error: 'Payment amount must be positive' };
  const paid = (Number(invoice.paid) || 0) + amt;
  return { ...calcInvoice(invoice.items, invoice.discount, paid) };
}
function paymentsOf(inv) {
  if (Array.isArray(inv.payments) && inv.payments.length) return inv.payments;
  return inv.paid ? [{ date: inv.date, amount: inv.paid, method: inv.method || 'cash' }] : [];
}
function collectionOn(invoices = [], date) {
  let sum = 0;
  for (const inv of invoices) for (const p of paymentsOf(inv))
    if (String(p.date).slice(0, 10) === date) sum += Number(p.amount) || 0;
  return sum;
}
function collectionBetween(invoices = [], from, to) {
  let sum = 0;
  for (const inv of invoices) for (const p of paymentsOf(inv)) {
    const d = String(p.date).slice(0, 10);
    if (d >= from && d <= to) sum += Number(p.amount) || 0;
  }
  return sum;
}
function collectionByMethod(invoices = [], from, to) {
  const out = {};
  for (const inv of invoices) for (const p of paymentsOf(inv)) {
    const d = String(p.date).slice(0, 10);
    if (d >= from && d <= to) out[p.method || 'cash'] = (out[p.method || 'cash'] || 0) + (Number(p.amount) || 0);
  }
  return out;
}
const PAYMENT_METHODS = ['cash', 'bKash', 'Nagad', 'card'];
module.exports = { calcInvoice, applyPayment, paymentsOf, collectionOn, collectionBetween, collectionByMethod, PAYMENT_METHODS };
