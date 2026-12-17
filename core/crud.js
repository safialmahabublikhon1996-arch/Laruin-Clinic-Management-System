'use strict';
/* Generic collection CRUD. Hooks (all optional):
     validate(body, ctx, item?) -> error string to reject with 400
     beforeCreate(item, ctx)    -> error string to reject, or mutate item
     afterCreate(item, ctx)
     beforeUpdate(item, body, ctx) -> error string to reject, or mutate
     afterUpdate(item, ctx)
     listFilter(item, query, ctx)  -> boolean, for ?filter=value lists
   id and createdAt are server-owned: client-supplied values are ignored. */
function registerCrud(router, collection, hooks = {}) {
  const base = `/api/${collection}`;
  const find = (ctx, id) => (ctx.db[collection] || []).find(x => x.id === id);
  router.add('GET', base, (ctx, req, res, params, query) => {
    let rows = ctx.db[collection] || [];
    if (hooks.listFilter) rows = rows.filter(x => hooks.listFilter(x, query, ctx));
    return ctx.send(res, 200, rows);
  });
  router.add('GET', `${base}/:id`, (ctx, req, res, params) => {
    const item = find(ctx, params.id);
    return item ? ctx.send(res, 200, item) : ctx.send(res, 404, { error: 'not found' });
  });
  router.add('POST', base, async (ctx, req, res) => {
    const body = await ctx.readBody(req);
    delete body.id;
    const item = { ...body, id: ctx.id(), createdAt: ctx.today() };
    if (hooks.validate) { const e = hooks.validate(body, ctx); if (e) return ctx.send(res, 400, { error: e }); }
    if (hooks.beforeCreate) { const e = hooks.beforeCreate(item, ctx); if (e) return ctx.send(res, 400, { error: e }); }
    ctx.db[collection].push(item);
    if (hooks.afterCreate) hooks.afterCreate(item, ctx);
    ctx.save();
    return ctx.send(res, 201, item);
  });
  router.add('PUT', `${base}/:id`, async (ctx, req, res, params) => {
    const item = find(ctx, params.id);
    if (!item) return ctx.send(res, 404, { error: 'not found' });
    const body = await ctx.readBody(req);
    delete body.id; delete body.createdAt;
    if (hooks.validate) { const e = hooks.validate(body, ctx, item); if (e) return ctx.send(res, 400, { error: e }); }
    if (hooks.beforeUpdate) { const e = hooks.beforeUpdate(item, body, ctx); if (e) return ctx.send(res, 400, { error: e }); }
    Object.assign(item, body, { updatedAt: ctx.today() });
    if (hooks.afterUpdate) hooks.afterUpdate(item, ctx);
    ctx.save();
    return ctx.send(res, 200, item);
  });
  router.add('DELETE', `${base}/:id`, (ctx, req, res, params) => {
    if (!find(ctx, params.id)) return ctx.send(res, 404, { error: 'not found' });
    ctx.db[collection] = ctx.db[collection].filter(x => x.id !== params.id);
    ctx.save();
    return ctx.send(res, 200, { ok: true });
  });
}
module.exports = { registerCrud };
