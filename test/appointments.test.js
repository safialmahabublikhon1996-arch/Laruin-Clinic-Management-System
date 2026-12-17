'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { nextSerial } = require('../modules/appointments/logic');

test('appointment serial increments per doctor per day, ignores cancelled', () => {
  const appts = [
    { doctorId: 'd1', date: '2026-12-16', serial: 1, status: 'waiting' },
    { doctorId: 'd1', date: '2026-12-16', serial: 2, status: 'cancelled' },
    { doctorId: 'd2', date: '2026-12-16', serial: 5, status: 'waiting' },
  ];
  assert.equal(nextSerial(appts, 'd1', '2026-12-16'), 2);
  assert.equal(nextSerial(appts, 'd1', '2026-12-17'), 1);
});
const { canTransitionAppointment, filterAppointments } = require('../modules/appointments/logic');
test('appointment status flow', () => {
  assert.equal(canTransitionAppointment('waiting', 'in-consult'), true);
  assert.equal(canTransitionAppointment('in-consult', 'done'), true);
  assert.equal(canTransitionAppointment('done', 'waiting'), false);
  assert.equal(canTransitionAppointment('cancelled', 'done'), false);
});
test('appointment filters', () => {
  const a = [{ date: '2026-12-16', doctorId: 'd1', status: 'waiting' }, { date: '2026-12-16', doctorId: 'd2', status: 'done' }];
  assert.equal(filterAppointments(a, { date: '2026-12-16', doctorId: 'd1' }).length, 1);
  assert.equal(filterAppointments(a, { status: 'done' }).length, 1);
});
