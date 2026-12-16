'use strict';
/* Pure appointment logic — unit-tested in test/appointments.test.js */

/** Next serial for a doctor on a date, based on existing appointments. */
function nextSerial(appointments = [], doctorId, date) {
  const same = appointments.filter(a => a.doctorId === doctorId && a.date === date && a.status !== 'cancelled');
  return same.reduce((max, a) => Math.max(max, Number(a.serial) || 0), 0) + 1;
}

const APPOINTMENT_STATUSES = ['waiting', 'done', 'cancelled'];

module.exports = { nextSerial, APPOINTMENT_STATUSES };
