'use strict';
Laruin.registerView('Doctors', {
  render({ cache, esc, bdt, table, form, field }) {
    return `<h2>Doctors</h2>${table(['Name', 'Specialty', 'Chamber', 'Fee', 'Days', 'Time'], cache.doctors.map(d =>
      `<tr><td>${esc(d.name)}</td><td>${esc(d.specialty)}</td><td>${esc(d.chamber)}</td><td>${bdt(d.fee)}</td><td>${esc(d.days)}</td><td>${esc(d.time)}</td></tr>`))}
    <h3>Add doctor</h3>${form('f', field('Name', 'name', 'text', 'required') + field('Specialty', 'specialty') +
      field('Chamber', 'chamber') + field('Fee (BDT)', 'fee', 'number') + field('Days', 'days') + field('Time', 'time'))}`;
  },
  bind({ bindForm, post }) { bindForm('f', post('doctors')); },
});
