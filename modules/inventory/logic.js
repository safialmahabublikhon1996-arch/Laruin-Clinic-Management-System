'use strict';
/* Pure pharmacy/inventory logic — unit-tested in test/inventory.test.js */

/** Medicines at/below reorder level. */
function lowStockItems(medicines = []) {
  return medicines.filter(m => (Number(m.stock) || 0) <= (Number(m.reorderLevel) || 0));
}

/** Medicines expired or expiring within `withinDays` (default 30). */
function expiringItems(medicines = [], today = new Date(), withinDays = 30) {
  const limit = new Date(today); limit.setDate(limit.getDate() + withinDays);
  return medicines.filter(m => m.expiry && new Date(m.expiry) <= limit);
}

module.exports = { lowStockItems, expiringItems };
