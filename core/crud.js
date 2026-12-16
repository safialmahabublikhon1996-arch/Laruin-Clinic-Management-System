'use strict';
/* Generic collection CRUD, shared by modules so each module only writes its
   own hooks. Hooks (all optional):
     beforeCreate(item, ctx)          mutate the new item before insert
     beforeUpdate(item, body, ctx)    return an error string to reject (400),
                                      or mutate item/body before merging
     afterUpdate(item, ctx)           mutate after body is merged
   A module that needs non-CRUD behaviour registers its own routes instead. */
function registerCrud(router, collection, hooks = {}) {
  const base = `/api/${collection}`;
  router.add('GET', base, (ctx, req, res) => ctx.send(res, 200, ctx.db[collection] || []));

  router.add('POST', base, async (ctx, req, res) => {
    const body = await ctx.readBody(req);
    const item = { id: ctx.id(), ...body };
    if (hooks.beforeCreate) hooks.beforeCreate(item, ctx);
    ctx.db[collection].push(item);
    ctx.save();
    return ctx.send(res, 201, item);
  });

  router.add('PUT', `${base}/:id`, async (ctx, req, res, params) => {
    const item = (ctx.db[collection] || []).find(x => x.id === params.id);
    if (!item) return ctx.send(res, 404, { error: 'not found' });
    const body = await ctx.readBody(req);
    if (hooks.beforeUpdate) {
      const error = hooks.beforeUpdate(item, body, ctx);
      if (error) return ctx.send(res, 400, { error });
    }
    Object.assign(item, body);
    if (hooks.afterUpdate) hooks.afterUpdate(item, ctx);
    ctx.save();
    return ctx.send(res, 200, item);
  });

  router.add('DELETE', `${base}/:id`, (ctx, req, res, params) => {
    ctx.db[collection] = (ctx.db[collection] || []).filter(x => x.id !== params.id);
    ctx.save();
    return ctx.send(res, 200, { ok: true });
  });
}

module.exports = { registerCrud };
