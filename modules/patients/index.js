'use strict';
const { registerCrud } = require('../../core/crud');
const shift = (date, days) => { const d = new Date(date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };

module.exports = {
  name: 'patients',
  toggle: { label: 'Patients', view: 'Patients', category: 'Clinical', dependsOn: [], packages: ['basic-clinic', 'diagnostic-centre', 'full-hospital'], description: 'Patient registry, profile and history.' },
  collections: ['patients'],
  seed(today) {
    return { patients: [
      { id: 'p1', code: 'P-1001', name: 'Sample Patient A', age: 34, gender: 'Male', phone: '01XXXXXXXXX', bloodGroup: 'B+', address: 'Sample area, Muktagacha', guardian: 'Sample Guardian', allergies: 'None known (sample)', nid: '', createdAt: shift(today, -2) },
      { id: 'p2', name: 'Sample Patient B', code: 'P-1002', age: 28, gender: 'Female', phone: '01XXXXXXXXX', bloodGroup: 'O+', address: 'Sample area, Mymensingh', guardian: '', allergies: 'Penicillin (sample)', nid: '', createdAt: shift(today, -1) },
      { id: 'p3', code: 'P-1003', name: 'Sample Patient C', age: 57, gender: 'Male', phone: '01XXXXXXXXX', bloodGroup: 'A+', address: 'Sample area', guardian: '', allergies: '', nid: '', createdAt: today },
    ] };
  },
  register(router) {
    router.add('GET', '/api/patients/:id/history', (ctx, req, res, params) => {
      const patient = (ctx.db.patients || []).find(p => p.id === params.id);
      if (!patient) return ctx.send(res, 404, { error: 'patient not found' });
      const by = c => (ctx.db[c] || []).filter(x => x.patientId === params.id);
      return ctx.send(res, 200, {
        patient,
        appointments: by('appointments'), visits: by('visits'),
        testOrders: by('testOrders'), invoices: by('invoices'),
        dueTotal: by('invoices').reduce((s, i) => s + (Number(i.due) || 0), 0),
      });
    });
    registerCrud(router, 'patients', {
      validate: b => (!b.name && b.name !== undefined) || (b.age !== undefined && b.age !== '' && !(Number(b.age) >= 0))
        ? 'Name is required and age must be a number' : null,
      beforeCreate(item, ctx) {
        if (!item.name) return 'Patient name is required';
        item.age = Number(item.age) || 0;
        const n = (ctx.db.patients || []).length;
        item.code = item.code || `P-${1001 + n}`;
      },
      beforeUpdate(item, body) { if (body.age !== undefined) body.age = Number(body.age) || 0; },
      listFilter: (p, q) => {
        const s = (q.get('q') || '').toLowerCase();
        return !s || [p.name, p.phone, p.code].join(' ').toLowerCase().includes(s);
      },
    });
  },
};
