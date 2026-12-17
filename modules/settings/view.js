'use strict';
Laruin.registerView('Settings', {
  render({ cache, esc, form, field, table, badge }) {
    const s = cache.settings;
    const cat = cache.modules || { package: 'full-hospital', packages: [], modules: [] };
    const pkgCards = cat.packages.map(p => `
      <div class="card" style="text-align:left">
        <b style="font-size:15px">${esc(p.label)} ${cat.package === p.id ? badge('current package') : ''}</b>
        <p>${esc(p.description)}</p>
        <p>${p.modules.length} modules: ${esc(p.modules.join(', '))}</p>
        ${cat.package === p.id ? '' : `<button class="btn" data-preset="${esc(p.id)}">Apply ${esc(p.label)}</button>`}
      </div>`).join('');
    const rows = cat.modules.map(m => `<tr>
      <td><b>${esc(m.label)}</b><br><small>${esc(m.description)}</small></td>
      <td>${esc(m.category)}</td>
      <td>${m.dependsOn.length ? esc(m.dependsOn.join(', ')) : '—'}</td>
      <td>${m.core ? badge('core — always on') : badge(m.enabled ? 'enabled' : 'disabled', !m.enabled)}</td>
      <td>${m.core ? '' : `<button class="btn" data-toggle="${esc(m.name)}" data-enabled="${m.enabled ? '0' : '1'}">${m.enabled ? 'Disable' : 'Enable'}</button>`}</td>
    </tr>`);
    return `<h2>Settings — Laruin Clinic Management System</h2>
    <p>These settings are saved and used in the header, prescriptions, reports and receipts.</p>
    ${form('f',
      field('System name', 'clinicName', 'text', `value="${esc(s.clinicName || 'Laruin Clinic Management System')}"`) +
      field('Clinic display name (header/print)', 'clinicDisplayName', 'text', `value="${esc(s.clinicDisplayName || '')}"`) +
      field('Address', 'address', 'text', `value="${esc(s.address || '')}"`) +
      field('Phone', 'phone', 'text', `value="${esc(s.phone || '')}"`) +
      field('Email', 'email', 'text', `value="${esc(s.email || '')}"`) +
      field('Currency', 'currency', 'text', `value="${esc(s.currency || 'BDT')}"`) +
      field('Invoice prefix', 'invoicePrefix', 'text', `value="${esc(s.invoicePrefix || 'INV')}"`) +
      field('Patient ID prefix', 'patientPrefix', 'text', `value="${esc(s.patientPrefix || 'P')}"`) +
      field('Report/receipt footer', 'reportFooter', 'text', `value="${esc(s.reportFooter || '')}"`),
      'Save settings')}
    <h3>Modules &amp; Packages (SaaS)</h3>
    <p>Current package: <b>${esc(cat.package)}</b>. A clinic can take only the modules it needs
    (for example no IPD/ambulance/blood bank) and drop the rest. Disabling a module hides it from
    the menu and closes its API, but <b>its data is preserved</b> and returns when re-enabled.
    Enabling a module automatically enables what it depends on.</p>
    <div class="cards">${pkgCards}</div>
    ${table(['Module', 'Category', 'Depends on', 'Status', ''], rows)}`;
  },
  bind({ bindForm, api, apiRaw, refresh, $$ }) {
    bindForm('f', d => api('settings', 'PUT', d));
    $$('[data-preset]').forEach(b => b.onclick = async () => {
      if (!confirm(`Apply the ${b.dataset.preset} package? Modules outside it will be disabled (data preserved).`)) return;
      const r = await apiRaw('modules/preset', 'POST', { package: b.dataset.preset });
      if (!r.ok) return alert(r.data.error || 'Error');
      await refresh();
    });
    $$('[data-toggle]').forEach(b => b.onclick = async () => {
      const name = b.dataset.toggle, enabled = b.dataset.enabled === '1';
      let r = await apiRaw(`modules/${name}`, 'PUT', { enabled });
      if (r.status === 409 && confirm(`${r.data.error}\n\nDisable them together?`))
        r = await apiRaw(`modules/${name}`, 'PUT', { enabled, cascade: true });
      if (!r.ok) return alert(r.data.error || 'Error');
      await refresh();
    });
  },
});
