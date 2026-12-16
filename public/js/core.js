'use strict';
/* Laruin core (browser). Feature views live in modules/<name>/view.js and
   register themselves here:
     Laruin.registerView('Patients', { render(ctx), bind(ctx) })
   ctx gives a view everything it may use: api, cache, esc, bdt, today,
   nameOf, opts, form, field, select, table, bindForm, post, numify, refresh.
   A view must not reach into another module's view; shared data comes from
   the API/cache only. See docs/MODULES.md. */
window.Laruin = (() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const bdt = n => '৳' + Number(n || 0).toLocaleString('en-IN');
  const api = async (path, method = 'GET', body) => {
    const r = await fetch('/api/' + path, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const data = await r.json();
    if (!r.ok) { alert(data.error || 'Error'); throw new Error(data.error); }
    return data;
  };
  const today = () => new Date().toISOString().slice(0, 10);
  const COLLECTIONS = ['patients', 'doctors', 'appointments', 'visits', 'tests', 'testOrders', 'invoices', 'medicines', 'users'];
  let cache = {};
  let current = 'Dashboard';
  const views = {};   // label -> { render, bind }
  const order = [];   // sidebar order = registration order

  async function loadAll() {
    for (const c of COLLECTIONS) cache[c] = await api(c);
    cache.settings = await api('settings');
    $('#clinicName').textContent = cache.settings.clinicName;
  }
  const nameOf = (c, id) => ((cache[c] || []).find(x => x.id === id) || {}).name || id;
  const opts = (c, label) => (cache[c] || []).map(x => `<option value="${x.id}">${esc(label(x))}</option>`).join('');
  const form = (id, inner) => `<form id="${id}"><div class="grid">${inner}</div><button class="btn">Save</button></form>`;
  const field = (label, name, type = 'text', extra = '') => `<label>${label}<input name="${name}" type="${type}" ${extra}></label>`;
  const select = (label, name, options) => `<label>${label}<select name="${name}">${options}</select></label>`;
  const table = (heads, rows) => `<table><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr>${rows.join('') || `<tr><td colspan="${heads.length}">No data yet</td></tr>`}</table>`;
  function numify(d) { for (const k of ['age', 'fee', 'price', 'stock', 'reorderLevel']) if (d[k] !== undefined) d[k] = +d[k]; return d; }
  const post = c => d => api(c, 'POST', numify(d));
  function bindForm(id, fn) {
    const f = $('#' + id);
    if (f) f.onsubmit = async e => { e.preventDefault(); await fn(Object.fromEntries(new FormData(f))); await refresh(); };
  }
  async function refresh() { await loadAll(); render(current); }

  const ctx = {
    get cache() { return cache; },
    api, esc, bdt, today, nameOf, opts, form, field, select, table,
    bindForm, post, numify, refresh, $,
  };

  async function render(view) {
    current = view;
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.textContent === view));
    $('#main').innerHTML = await views[view].render(ctx);
    if (views[view].bind) views[view].bind(ctx);
  }
  window.render = render;

  function registerView(label, view) { views[label] = view; order.push(label); }

  async function boot() {
    $('#nav').innerHTML = order.map(v => `<button onclick="render('${v}')">${v}</button>`).join('');
    await loadAll();
    render(order.includes('Dashboard') ? 'Dashboard' : order[0]);
  }
  document.addEventListener('DOMContentLoaded', boot);

  return { registerView, ctx };
})();
