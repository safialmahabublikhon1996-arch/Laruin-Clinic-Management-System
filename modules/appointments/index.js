'use strict';
const { registerCrud } = require('../../core/crud');
const { nextSerial, canTransitionAppointment, filterAppointments } = require('./logic');

module.exports = {
  name: 'appointments',
  toggle: { label: 'Appointments', view: 'Appointments', category: 'Clinical', dependsOn: ['patients', 'doctors'], packages: ['basic-clinic', 'diagnostic-centre', 'full-hospital'], description: 'Booking, serial, status flow and filters.' },
  collections: ['appointments'],
  seed(today) {
    return { appointments: [
      { id: 'a1', patientId: 'p1', doctorId: 'd1', date: today, time: '10:00', serial: 1, status: 'waiting', complaint: 'Sample: fever', fee: 500, discount: 0, paid: 500, method: 'cash', source: 'walk-in' },
      { id: 'a2', patientId: 'p2', doctorId: 'd1', date: today, time: '10:15', serial: 2, status: 'waiting', complaint: 'Sample: check-up', fee: 500, discount: 0, paid: 0, method: 'cash', source: 'phone' },
      { id: 'a3', patientId: 'p3', doctorId: 'd2', date: today, time: '16:00', serial: 1, status: 'done', complaint: 'Sample: follow-up', fee: 600, discount: 100, paid: 500, method: 'bKash', source: 'walk-in' },
    ] };
  },
  register(router) {
    registerCrud(router, 'appointments', {
      beforeCreate(item, ctx) {
        if (!item.patientId || !item.doctorId) return 'Patient and doctor are required';
        item.date = item.date || ctx.today();
        item.serial = nextSerial(ctx.db.appointments, item.doctorId, item.date);
        item.status = item.status || 'waiting';
        const doc = (ctx.db.doctors || []).find(d => d.id === item.doctorId);
        item.fee = item.fee !== undefined && item.fee !== '' ? Number(item.fee) : (doc ? Number(doc.fee) || 0 : 0);
        item.discount = Number(item.discount) || 0;
        item.paid = Number(item.paid) || 0;
        item.due = Math.max(item.fee - item.discount - item.paid, 0);
      },
      beforeUpdate(item, body, ctx) {
        if (body.status && !canTransitionAppointment(item.status, body.status))
          return `Invalid appointment status flow: ${item.status} -> ${body.status}`;
        for (const k of ['fee', 'discount', 'paid']) if (body[k] !== undefined) body[k] = Number(body[k]) || 0;
        const fee = body.fee !== undefined ? body.fee : item.fee || 0;
        const disc = body.discount !== undefined ? body.discount : item.discount || 0;
        const paid = body.paid !== undefined ? body.paid : item.paid || 0;
        body.due = Math.max(fee - disc - paid, 0);
        // Moving to another doctor/date re-serials into that queue.
        const doctorId = body.doctorId || item.doctorId, date = body.date || item.date;
        if (doctorId !== item.doctorId || date !== item.date)
          body.serial = nextSerial(ctx.db.appointments.filter(a => a.id !== item.id), doctorId, date);
      },
      listFilter: (a, q) => filterAppointments([a], {
        date: q.get('date'), doctorId: q.get('doctorId'),
        status: q.get('status'), patientId: q.get('patientId'),
      }).length === 1,
    });
  },
};
