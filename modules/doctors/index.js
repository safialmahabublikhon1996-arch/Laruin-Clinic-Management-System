'use strict';
const { registerCrud } = require('../../core/crud');

module.exports = {
  name: 'doctors',
  toggle: { label: 'Doctors', view: 'Doctors', category: 'Clinical', dependsOn: [], packages: ['basic-clinic', 'diagnostic-centre', 'full-hospital'], description: 'Doctor profiles, specialty, chamber, fee and schedule.' },
  collections: ['doctors'],
  seed() {
    return { doctors: [
      { id: 'd1', code: 'D-101', name: 'Dr. Sample One', degree: 'MBBS (sample)', specialty: 'Medicine', chamber: 'Room 101', fee: 500, days: 'Sat-Thu', time: '10am-2pm', phone: '01XXXXXXXXX', email: '', active: true },
      { id: 'd2', code: 'D-102', name: 'Dr. Sample Two', degree: 'MBBS, FCPS (sample)', specialty: 'Gynecology', chamber: 'Room 102', fee: 600, days: 'Sat, Mon, Wed', time: '4pm-8pm', phone: '01XXXXXXXXX', email: '', active: true },
      { id: 'd3', code: 'D-103', name: 'Dr. Sample Three', degree: 'MBBS (sample)', specialty: 'Pediatrics', chamber: 'Room 103', fee: 400, days: 'Sun-Thu', time: '9am-1pm', phone: '01XXXXXXXXX', email: '', active: true },
    ] };
  },
  register(router) {
    router.add('GET', '/api/doctors/:id/profile', (ctx, req, res, params) => {
      const doctor = (ctx.db.doctors || []).find(d => d.id === params.id);
      if (!doctor) return ctx.send(res, 404, { error: 'doctor not found' });
      const appts = (ctx.db.appointments || []).filter(a => a.doctorId === params.id);
      const visits = (ctx.db.visits || []).filter(v => v.doctorId === params.id);
      return ctx.send(res, 200, {
        doctor,
        todayAppointments: appts.filter(a => a.date === ctx.today()),
        appointments: appts, visits,
        stats: { totalAppointments: appts.length, totalVisits: visits.length,
                 todayLoad: appts.filter(a => a.date === ctx.today() && a.status !== 'cancelled').length },
      });
    });
    registerCrud(router, 'doctors', {
      beforeCreate(item, ctx) {
        if (!item.name) return 'Doctor name is required';
        item.fee = Number(item.fee) || 0;
        item.active = item.active !== false;
        item.code = item.code || `D-${101 + (ctx.db.doctors || []).length}`;
      },
      beforeUpdate(item, body) { if (body.fee !== undefined) body.fee = Number(body.fee) || 0; },
    });
  },
};
