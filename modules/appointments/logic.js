'use strict';
/* Pure appointment logic — unit-tested in test/appointments.test.js */
function nextSerial(appointments = [], doctorId, date) {
  const same = appointments.filter(a => a.doctorId === doctorId && a.date === date && a.status !== 'cancelled');
  return same.reduce((max, a) => Math.max(max, Number(a.serial) || 0), 0) + 1;
}
const APPOINTMENT_STATUSES = ['waiting', 'in-consult', 'done', 'cancelled'];
const FLOW = { waiting: ['in-consult', 'done', 'cancelled'], 'in-consult': ['done', 'cancelled'], done: [], cancelled: [] };
function canTransitionAppointment(from, to) {
  if (from === to) return true; // editing other fields
  return (FLOW[from] || []).includes(to);
}
function filterAppointments(appointments = [], { date, doctorId, status, patientId } = {}) {
  return appointments.filter(a =>
    (!date || a.date === date) && (!doctorId || a.doctorId === doctorId) &&
    (!status || a.status === status) && (!patientId || a.patientId === patientId));
}
module.exports = { nextSerial, APPOINTMENT_STATUSES, canTransitionAppointment, filterAppointments };
