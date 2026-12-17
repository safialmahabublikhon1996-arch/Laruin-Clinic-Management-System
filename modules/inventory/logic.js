'use strict';
/* Pure pharmacy/inventory logic — unit-tested in test/inventory.test.js */
function lowStockItems(medicines = []) {
  return medicines.filter(m => m.active !== false && (Number(m.stock) || 0) <= (Number(m.reorderLevel) || 0));
}
function expiredItems(medicines = [], today = new Date()) {
  const t = new Date(today); t.setHours(0, 0, 0, 0);
  return medicines.filter(m => m.expiry && new Date(m.expiry) < t);
}
function expiringItems(medicines = [], today = new Date(), withinDays = 30) {
  const limit = new Date(today); limit.setDate(limit.getDate() + withinDays);
  return medicines.filter(m => m.expiry && new Date(m.expiry) <= limit);
}
/** Stock movement math. type: in|out|sale|adjust. Returns {stock} or {error}. Pure. */
function applyStockMovement(medicine, type, qty) {
  const q = Number(qty);
  if (!Number.isFinite(q) || q <= 0) return { error: 'Quantity must be positive' };
  const stock = Number(medicine.stock) || 0;
  if (type === 'in') return { stock: stock + q, delta: q };
  if (type === 'out' || type === 'sale') {
    if (q > stock) return { error: `Not enough stock for ${medicine.name}: have ${stock}, need ${q}` };
    return { stock: stock - q, delta: -q };
  }
  if (type === 'adjust') return { stock: q, delta: q - stock };
  return { error: `Unknown movement type: ${type}` };
}
/** Validate + apply pharmacy sale items [{medicineId, qty}] against medicines.
    Mutates medicine.stock only if every item can be fulfilled. */
function applySaleItems(medicines = [], items = []) {
  const plan = [];
  for (const it of items.filter(i => i.medicineId)) {
    const med = medicines.find(m => m.id === it.medicineId);
    if (!med) return { error: `Medicine not found: ${it.medicineId}` };
    const r = applyStockMovement(med, 'sale', it.qty);
    if (r.error) return { error: r.error };
    plan.push({ med, qty: Number(it.qty), stock: r.stock });
  }
  for (const p of plan) p.med.stock = p.stock;
  return { sold: plan.map(p => ({ medicineId: p.med.id, name: p.med.name, qty: p.qty, stockAfter: p.stock })) };
}
module.exports = { lowStockItems, expiredItems, expiringItems, applyStockMovement, applySaleItems };
