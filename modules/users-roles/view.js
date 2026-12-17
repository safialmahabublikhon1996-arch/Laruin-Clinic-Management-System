'use strict';
/* Users & Roles: user CRUD + intended permissions table (demo auth). */
let editingUser = null;
Laruin.registerView('Users & Roles', {
  async render(ctx) {
    const { cache, esc, table, form, field, select, badge, api } = ctx;
    const { roles, permissions } = await api('roles');
    const areas = Object.keys(permissions.admin);
    const ed = cache.users.find(u => u.id === editingUser);
    return `<h2>Users & Roles</h2>
    <p><b>Demo only:</b> the sidebar role switcher is not a login. The permissions
    table below is the intended access per role and is <b>not enforced yet</b> —
    real login/password must be added before real patient data.</p>
    ${table(['Name', 'Role', 'Phone', 'Email', 'Status', 'Actions'], cache.users.map(u =>
      `<tr><td>${esc(u.name)}</td><td>${badge(u.role)}</td><td>${esc(u.phone || '')}</td><td>${esc(u.email || '')}</td>
       <td>${badge(u.active === false ? 'inactive' : 'active', u.active === false)}</td>
       <td><button class="btn small ghost" onclick="editUser('${u.id}')">Edit</button>
       <button class="btn small ghost" onclick="toggleUser('${u.id}', ${u.active === false})">${u.active === false ? 'Activate' : 'Deactivate'}</button>
       <button class="btn small danger" onclick="Laruin.ctx.del('users','${u.id}','this user')">Delete</button></td></tr>`))}
    <h3>${ed ? 'Edit user' : 'Add user'}</h3>
    ${form(ed ? 'ef' : 'f', field('Name', 'name', 'text', `value="${esc(ed ? ed.name : '')}" required`) +
      select('Role', 'role', roles.map(r => `<option ${ed && ed.role === r ? 'selected' : ''}>${r}</option>`).join('')) +
      field('Phone', 'phone', 'text', `value="${esc(ed ? ed.phone || '' : '')}"`) +
      field('Email', 'email', 'text', `value="${esc(ed ? ed.email || '' : '')}"`),
      ed ? 'Update user' : 'Add user')}
    ${ed ? '<button class="btn ghost" onclick="editUser(null)">Cancel edit</button>' : ''}
    <h3>Intended permissions per role (not enforced yet)</h3>
    ${table(['Role', ...areas], roles.map(r =>
      `<tr><td><b>${r}</b></td>${areas.map(a => `<td>${esc(permissions[r][a])}</td>`).join('')}</tr>`))}`;
  },
  bind(ctx) {
    ctx.bindForm('f', ctx.post('users'));
    if (editingUser) ctx.bindForm('ef', async d => { await ctx.put('users', editingUser)(d); editingUser = null; });
  },
});
window.editUser = id => { editingUser = id; Laruin.ctx.refresh(); };
window.toggleUser = async (id, activate) => { await Laruin.ctx.api(`users/${id}`, 'PUT', { active: activate }); await Laruin.ctx.refresh(); };
