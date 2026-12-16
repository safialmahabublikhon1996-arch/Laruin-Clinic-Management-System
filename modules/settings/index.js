'use strict';

module.exports = {
  name: 'settings',
  collections: [],
  seed() {
    return {
      settings: {
        clinicName: 'Sample Clinic & Diagnostic (Demo)',
        address: 'Sample Road, Muktagacha, Mymensingh',
        phone: '01XXXXXXXXX',
        currency: 'BDT',
      },
    };
  },
  register(router) {
    router.add('GET', '/api/settings', (ctx, req, res) => ctx.send(res, 200, ctx.db.settings));
    router.add('PUT', '/api/settings', async (ctx, req, res) => {
      ctx.db.settings = { ...ctx.db.settings, ...(await ctx.readBody(req)) };
      ctx.save();
      return ctx.send(res, 200, ctx.db.settings);
    });
  },
};
