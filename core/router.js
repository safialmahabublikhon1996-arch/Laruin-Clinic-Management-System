'use strict';
/* Tiny core router. Handler: async (ctx, req, res, params, query) => void
   query is a URLSearchParams. Routes match in registration order. */
class Router {
  constructor() { this.routes = []; }
  add(method, pattern, handler, moduleName) {
    this.routes.push({ method, segments: pattern.split('/').filter(Boolean), handler, moduleName });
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
      if (route.method === req.method) {
        /* SaaS toggle: a disabled module's API is closed (data preserved). */
        if (route.moduleName && ctx.moduleEnabled && !ctx.moduleEnabled(route.moduleName))
          return ctx.send(res, 403, { error: `The ${route.moduleName} module is disabled for this clinic. Enable it in Settings > Modules & Packages.`,
            code: 'module_disabled', module: route.moduleName });
        return route.handler(ctx, req, res, params, url.searchParams);
      }
    }
    return ctx.send(res, pathMatched ? 405 : 404,
      { error: pathMatched ? 'method not allowed' : 'not found' });
  }
}
module.exports = { Router };
