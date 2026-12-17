'use strict';
/* Settings + SaaS module toggle/package API. Toggle state itself lives in
   settings.package / settings.modules; the rules are pure logic in
   core/module-toggle.js, reached via ctx helpers wired in server.js
   (this module must not import the registry — that would be circular).
   Generic PUT /api/settings cannot change package/modules: those go
   through the toggle endpoints so dependency rules always apply. */
module.exports = {
  name: 'settings',
  toggle: { label: 'Settings', view: 'Settings', category: 'Core', core: true, dependsOn: [], packages: ['basic-clinic', 'diagnostic-centre', 'full-hospital'], description: 'Clinic identity, packages and module on/off. Always on.' },
  collections: [],
  seed() {
    return { settings: {
      clinicName: 'Laruin Clinic Management System',
      clinicDisplayName: 'Sample Clinic & Diagnostic (Demo)',
      address: 'Sample Road, Muktagacha, Mymensingh',
      phone: '01XXXXXXXXX', email: '', currency: 'BDT',
      invoicePrefix: 'INV', patientPrefix: 'P', reportFooter: 'Sample report — demo data only',
      package: 'full-hospital', modules: {},
    } };
  },
  register(router) {
    router.add('GET', '/api/settings', (ctx, req, res) => ctx.send(res, 200, ctx.db.settings));
    router.add('PUT', '/api/settings', async (ctx, req, res) => {
      const body = await ctx.readBody(req);
      delete body.package; delete body.modules; // toggle endpoints only
      ctx.db.settings = { ...ctx.db.settings, ...body };
      ctx.save();
      return ctx.send(res, 200, ctx.db.settings);
    });
    /* Modules & packages */
    router.add('GET', '/api/modules', (ctx, req, res) => ctx.send(res, 200, ctx.moduleCatalog()));
    router.add('PUT', '/api/modules/:name', async (ctx, req, res, params) => {
      const body = await ctx.readBody(req);
      if (typeof body.enabled !== 'boolean')
        return ctx.send(res, 400, { error: 'enabled (true/false) is required' });
      const r = ctx.setModuleEnabled(params.name, body.enabled, { cascade: !!body.cascade });
      if (!r.ok) return ctx.send(res, r.status || 400, { error: r.error, dependents: r.dependents || [] });
      ctx.db.settings.package = r.settings.package;
      ctx.db.settings.modules = r.settings.modules;
      ctx.save();
      return ctx.send(res, 200, { changed: r.changed, ...ctx.moduleCatalog() });
    });
    router.add('POST', '/api/modules/preset', async (ctx, req, res) => {
      const body = await ctx.readBody(req);
      const r = ctx.applyPackage(body.package);
      if (!r.ok) return ctx.send(res, r.status || 400, { error: r.error });
      ctx.db.settings.package = r.settings.package;
      ctx.db.settings.modules = r.settings.modules;
      ctx.save();
      return ctx.send(res, 200, ctx.moduleCatalog());
    });
  },
};
