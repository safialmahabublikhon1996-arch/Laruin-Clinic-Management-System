'use strict';
const { collectionOn } = require('../payment/logic');
const { testWiseRevenue } = require('./logic');

module.exports = {
  name: 'reports',
  collections: [],
  register(router) {
    router.add('GET', '/api/reports', (ctx, req, res) => ctx.send(res, 200, {
      todayCollection: collectionOn(ctx.db.invoices || [], ctx.today()),
      dueList: (ctx.db.invoices || []).filter(i => (i.due || 0) > 0),
      testWiseRevenue: testWiseRevenue(ctx.db.testOrders || [], ctx.db.tests || []),
    }));
  },
};
