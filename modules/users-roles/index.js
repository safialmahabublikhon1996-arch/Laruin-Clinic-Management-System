'use strict';
const { registerCrud } = require('../../core/crud');

/* Demo roles only — no real auth yet. Permissions table documents the
   intended access per role; it is NOT enforced until real login exists. */
const ROLES = ['admin', 'receptionist', 'doctor', 'lab', 'pharmacist', 'accountant'];
const PERMISSIONS = {
  admin:        { dashboard: 'view', patients: 'full', doctors: 'full', appointments: 'full', opd: 'full', diagnostics: 'full', payment: 'full', inventory: 'full', reports: 'full', users: 'full', settings: 'full' },
  receptionist: { dashboard: 'view', patients: 'full', doctors: 'view', appointments: 'full', opd: 'view', diagnostics: 'order', payment: 'collect', inventory: 'view', reports: 'view', users: 'none', settings: 'none' },
  doctor:       { dashboard: 'view', patients: 'view', doctors: 'view', appointments: 'view', opd: 'full', diagnostics: 'order+view', payment: 'view', inventory: 'view', reports: 'view', users: 'none', settings: 'none' },
  lab:          { dashboard: 'view', patients: 'view', doctors: 'view', appointments: 'none', opd: 'view', diagnostics: 'full', payment: 'view', inventory: 'view', reports: 'view', users: 'none', settings: 'none' },
  pharmacist:   { dashboard: 'view', patients: 'view', doctors: 'view', appointments: 'none', opd: 'view', diagnostics: 'view', payment: 'collect', inventory: 'full', reports: 'view', users: 'none', settings: 'none' },
  accountant:   { dashboard: 'view', patients: 'view', doctors: 'view', appointments: 'view', opd: 'none', diagnostics: 'view', payment: 'full', inventory: 'view', reports: 'full', users: 'none', settings: 'none' },
};

module.exports = {
  name: 'users-roles',
  toggle: { label: 'Users & Roles', view: 'Users & Roles', category: 'Admin', dependsOn: [], packages: ['basic-clinic', 'diagnostic-centre', 'full-hospital'], description: 'Staff users and role permissions.' },
  collections: ['users'],
  seed() {
    return { users: ROLES.map((role, i) => ({
      id: `u${i + 1}`, name: `Sample ${role[0].toUpperCase() + role.slice(1)}`, role,
      phone: '01XXXXXXXXX', email: '', active: true,
    })) };
  },
  register(router) {
    router.add('GET', '/api/roles', (ctx, req, res) =>
      ctx.send(res, 200, { roles: ROLES, permissions: PERMISSIONS, enforced: false }));
    registerCrud(router, 'users', {
      beforeCreate(item) {
        if (!item.name) return 'User name is required';
        if (!ROLES.includes(item.role)) return `Role must be one of: ${ROLES.join(', ')}`;
        item.active = item.active !== false;
      },
      beforeUpdate(item, body) {
        if (body.role && !ROLES.includes(body.role)) return `Role must be one of: ${ROLES.join(', ')}`;
      },
    });
  },
  ROLES, PERMISSIONS,
};
