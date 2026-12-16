'use strict';
/* Tiny core router. A module registers routes like:
     router.add('GET', '/api/patients', handler)
     router.add('PUT', '/api/patients/:id', handler)
   Handler signature: async (ctx, req, res, params) => void
   ctx = { db, save, send, readBody, id, today } (see server.js).
   Routes are matched in registration order; modules must not register
   routes outside their own /api/<resource> namespace. */
class Router {
  constructor() { this.routes = []; }
  add(method, pattern, handler) {
    this.routes.push({ method, segments: pattern.split('/').filter(Boolean), handler });
  }
  async handle(ctx, req, res, url) {
    const parts = url.pathname.split('/').filter(Boolean);
    let pathMatched = false;
    for (const route of this.routes) {
      if (route.segments.length !== parts.length) continue;
      const params = {};
      let ok = true;
      route.segments.forEach((seg, i) => {
        if (seg.startsWith(':')) params[seg.slice(1)] = decodeURIComponent(parts[i]);
        else if (seg !== parts[i]) ok = false;
      });
      if (!ok) continue;
      pathMatched = true;
      if (route.method === req.method) return route.handler(ctx, req, res, params);
    }
    return ctx.send(res, pathMatched ? 405 : 404,
      { error: pathMatched ? 'method not allowed' : 'not found' });
  }
}

module.exports = { Router };
