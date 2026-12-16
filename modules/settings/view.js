'use strict';
Laruin.registerView('Settings', {
  render({ cache, esc, form, field }) {
    const s = cache.settings;
    return `<h2>Settings</h2>${form('f', field('Clinic name', 'clinicName', 'text', `value="${esc(s.clinicName)}"`) +
      field('Address', 'address', 'text', `value="${esc(s.address)}"`) + field('Phone', 'phone', 'text', `value="${esc(s.phone)}"`))}`;
  },
  bind({ bindForm, api }) { bindForm('f', d => api('settings', 'PUT', d)); },
});
