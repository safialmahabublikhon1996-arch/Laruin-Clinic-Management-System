'use strict';
const { buildDashboard } = require('./logic');

module.exports = {
  name: 'dashboard',
  collections: [],
  register(router) {
    router.add('GET', '/api/dashboard', (ctx, req, res) =>
      ctx.send(res, 200, buildDashboard(ctx.db, ctx.today())));
  },
};
