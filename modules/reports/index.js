'use strict';
const { buildReports } = require('./logic');
module.exports = {
  name: 'reports',
  toggle: { label: 'Reports', view: 'Reports', category: 'Billing', dependsOn: ['payment'], packages: ['basic-clinic', 'diagnostic-centre', 'full-hospital'], description: 'Collection, due, doctor-wise and test-wise reports.' },
  collections: [],
  register(router) {
    router.add('GET', '/api/reports', (ctx, req, res, params, query) =>
      ctx.send(res, 200, buildReports(ctx.db, {
        from: query.get('from') || undefined,
        to: query.get('to') || undefined,
        today: ctx.today(),
      })));
  },
};
