'use strict';
Laruin.registerView('Users & Roles', {
  render({ cache, esc, table, form, field, select }) {
    return `<h2>Users & Roles</h2><p>Demo only: use the role switcher in the sidebar. Real login/password and permissions must be added before real patient data.</p>
    ${table(['Name', 'Role'], cache.users.map(u => `<tr><td>${esc(u.name)}</td><td><span class="badge">${u.role}</span></td></tr>`))}
    <h3>Add user</h3>${form('f', field('Name', 'name', 'text', 'required') +
      select('Role', 'role', ['admin', 'receptionist', 'doctor', 'lab', 'pharmacist', 'accountant'].map(r => `<option>${r}</option>`).join('')))}`;
  },
  bind({ bindForm, post }) { bindForm('f', post('users')); },
});
