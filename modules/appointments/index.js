'use strict';
const { registerCrud } = require('../../core/crud');
const { nextSerial } = require('./logic');

module.exports = {
  name: 'appointments',
  collections: ['appointments'],
  seed(today) {
    return {
      appointments: [
        { id: 'a1', patientId: 'p1', doctorId: 'd1', date: today, serial: 1, status: 'waiting', complaint: 'Sample: fever' },
        { id: 'a2', patientId: 'p2', doctorId: 'd1', date: today, serial: 2, status: 'waiting', complaint: 'Sample: check-up' },
      ],
    };
  },
  register(router) {
    registerCrud(router, 'appointments', {
      beforeCreate(item, ctx) {
        item.serial = nextSerial(ctx.db.appointments, item.doctorId, item.date);
        item.status = item.status || 'waiting';
      },
    });
  },
};
