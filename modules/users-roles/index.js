'use strict';
const { registerCrud } = require('../../core/crud');

/* Demo roles only — no real auth yet. See README "Honest MVP limits". */
const ROLES = ['admin', 'receptionist', 'doctor', 'lab', 'pharmacist', 'accountant'];

module.exports = {
  name: 'users-roles',
  collections: ['users'],
  seed() {
    return {
      users: [
        { id: 'u1', name: 'Sample Admin', role: 'admin' },
        { id: 'u2', name: 'Sample Receptionist', role: 'receptionist' },
        { id: 'u3', name: 'Sample Doctor User', role: 'doctor' },
        { id: 'u4', name: 'Sample Lab User', role: 'lab' },
        { id: 'u5', name: 'Sample Pharmacist', role: 'pharmacist' },
        { id: 'u6', name: 'Sample Accountant', role: 'accountant' },
      ],
    };
  },
  register(router) { registerCrud(router, 'users'); },
  ROLES,
};
