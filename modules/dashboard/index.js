'use strict';
const { buildDashboard } = require('./logic');

module.exports = {
  name: 'dashboard',
  toggle: { label: 'Dashboard', view: 'Dashboard', category: 'Core', core: true, dependsOn: [], packages: ['basic-clinic', 'diagnostic-centre', 'full-hospital'], description: 'Queue, collection, due and alerts overview. Always on.' },
  collections: [],
  register(router) {
    router.add('GET', '/api/dashboard', (ctx, req, res) => {
      const catalog = ctx.moduleCatalog ? ctx.moduleCatalog() : { package: 'full-hospital', modules: [] };
      return ctx.send(res, 200, { ...buildDashboard(ctx.db, ctx.today()),
        package: catalog.package,
        enabledModules: catalog.modules.filter(m => m.enabled).map(m => m.name) });
    });
  },
};
