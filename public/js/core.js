'use strict';
/* Laruin Clinic Management System — browser core.
   Views register via Laruin.registerView(label, {render, bind}).
   ctx helpers: api, cache, esc, bdt, today, nameOf, opts, form, field,
   select, textarea, table, bindForm, post, put, del, refresh, go, printArea. */
window.Laruin = (() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const bdt = n => '৳' + Number(n || 0).toLocaleString('en-IN');
  const apiRaw = async (path, method = 'GET', body) => {
    const r = await fetch('/api/' + path, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
  };
  const api = async (path, method = 'GET', body) => {
    const { ok, status, data } = await apiRaw(path, method, body);
    if (!ok) { alert(data.error || 'Error'); throw new Error(data.error || status); }
    return data;
  };
  const today = () => new Date().toISOString().slice(0, 10);
  /* Collections come from the module catalog; disabled modules are not
     fetched (their API is closed) and default to empty in cache. */
  let COLLECTIONS = [];
  let cache = {};
  let current = 'Dashboard';
  const views = {}; const order = [];

  const enabledViews = () => {
    const mods = (cache.modules && cache.modules.modules) || [];
    if (!mods.length) return order;
    const on = new Set(mods.filter(m => m.enabled).map(m => m.view));
    return order.filter(v => on.has(v));
  };
  function renderNav() {
    $('#nav').innerHTML = enabledViews().map(v => `<button onclick="render('${v}')">${v}</button>`).join('');
    $$('#nav button').forEach(b => b.classList.toggle('active', b.textContent === current));
  }
  async function loadAll() {
    cache.modules = await api('modules');
    COLLECTIONS = cache.modules.modules.filter(m => m.enabled).flatMap(m => m.collections);
    for (const m of cache.modules.modules) for (const c of m.collections) cache[c] = cache[c] || [];
    for (const c of COLLECTIONS) cache[c] = await api(c);
    cache.settings = await api('settings');
    const s = cache.settings;
    $('#clinicName').textContent = s.clinicDisplayName || s.clinicName || 'Laruin Clinic Management System';
    document.title = 'Laruin Clinic Management System';
  }
  const nameOf = (c, id) => ((cache[c] || []).find(x => x.id === id) || {}).name || id || '—';
  const opts = (c, label, selected) => (cache[c] || []).map(x =>
    `<option value="${x.id}" ${x.id === selected ? 'selected' : ''}>${esc(label(x))}</option>`).join('');
  const form = (id, inner, btn = 'Save') => `<form id="${id}"><div class="grid">${inner}</div><button class="btn">${btn}</button></form>`;
  const field = (label, name, type = 'text', extra = '') => `<label>${label}<input name="${name}" type="${type}" ${extra}></label>`;
  const textarea = (label, name, value = '') => `<label>${label}<textarea name="${name}" rows="2">${esc(value)}</textarea></label>`;
  const select = (label, name, options) => `<label>${label}<select name="${name}">${options}</select></label>`;
  const table = (heads, rows) => `<div class="tbl"><table><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr>${rows.join('') || `<tr><td colspan="${heads.length}">No data yet</td></tr>`}</table></div>`;
  const badge = (text, warn) => `<span class="badge ${warn ? 'warn' : ''}">${esc(text)}</span>`;
  const NUMS = ['age', 'fee', 'price', 'stock', 'reorderLevel', 'discount', 'paid', 'qty', 'purchasePrice', 'reportDays', 'amount'];
  function numify(d) { for (const k of NUMS) if (d[k] !== undefined && d[k] !== '') d[k] = +d[k]; return d; }
  const post = c => d => api(c, 'POST', numify(d));
  const put = (c, id) => d => api(`${c}/${id}`, 'PUT', numify(d));
  const del = async (c, id, label) => {
    if (!confirm(`Delete ${label || 'this record'}?`)) return false;
    await api(`${c}/${id}`, 'DELETE'); await refresh(); return true;
  };
  function bindForm(id, fn) {
    const f = document.getElementById(id);
    if (f) f.onsubmit = async e => {
      e.preventDefault();
      try { await fn(Object.fromEntries(new FormData(f)), f); await refresh(); } catch { /* api() alerted */ }
    };
  }
  async function refresh() {
    await loadAll(); renderNav();
    render(enabledViews().includes(current) ? current : 'Dashboard');
  }
  function go(view) { render(view); }
  /* Print only the given element's HTML (prescription / report / receipt). */
  function printArea(html) {
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Laruin Clinic Management System</title>
      <style>body{font-family:system-ui,sans-serif;padding:24px;color:#17352a}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ccc;padding:6px;text-align:left}.head{text-align:center;border-bottom:2px solid #0d4d3a;padding-bottom:8px}</style>
      </head><body>${html}<script>window.print()<\/script></body></html>`);
    w.document.close();
  }
  const ctx = { get cache() { return cache; }, api, apiRaw, esc, bdt, today, nameOf, opts, form, field,
    textarea, select, table, badge, bindForm, post, put, del, numify, refresh, go, printArea, $, $$ };

  async function render(view) {
    current = view;
    $$('#nav button').forEach(b => b.classList.toggle('active', b.textContent === view));
    $('#main').innerHTML = await views[view].render(ctx);
    if (views[view].bind) views[view].bind(ctx);
  }
  window.render = render;
  function registerView(label, view) { views[label] = view; order.push(label); }
  async function boot() {
    await loadAll();
    renderNav();
    render(enabledViews().includes('Dashboard') ? 'Dashboard' : enabledViews()[0]);
  }
  document.addEventListener('DOMContentLoaded', boot);
  return { registerView, ctx };
})();
