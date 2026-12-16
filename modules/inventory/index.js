'use strict';
const { registerCrud } = require('../../core/crud');

module.exports = {
  name: 'inventory',
  collections: ['medicines'],
  seed() {
    return {
      medicines: [
        { id: 'm1', name: 'Paracetamol 500mg (Sample)', batch: 'SMP-001', expiry: '2027-06-30', stock: 500, reorderLevel: 100, price: 2 },
        { id: 'm2', name: 'Omeprazole 20mg (Sample)', batch: 'SMP-002', expiry: '2026-12-31', stock: 40, reorderLevel: 50, price: 8 },
        { id: 'm3', name: 'ORS Saline (Sample)', batch: 'SMP-003', expiry: '2027-03-31', stock: 200, reorderLevel: 50, price: 15 },
      ],
    };
  },
  register(router) { registerCrud(router, 'medicines'); },
};
