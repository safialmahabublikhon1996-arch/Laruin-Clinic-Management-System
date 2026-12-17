'use strict';
const { registerCrud } = require('../../core/crud');

/* Bengali dosage instructions offered in the prescription form. */
const DOSAGE_OPTIONS = ['সকালে ও রাতে খাবার পর', 'দিনে ৩ বার খাবার পর', 'রাতে ঘুমানোর আগে', 'সকালে খালি পেটে', 'খাবার আগে', 'প্রয়োজনে'];

function normalizeVisit(item, ctx) {
  item.date = item.date || ctx.today();
  if (!Array.isArray(item.medicines)) {
    item.medicines = item.medicine
      ? [{ name: item.medicine, dosage: item.dosage || '', duration: item.duration || '', instruction: '' }]
      : [];
  }
  item.medicines = item.medicines.filter(m => m && m.name);
  if (typeof item.advisedTests === 'string')
    item.advisedTests = item.advisedTests.split(',').map(s => s.trim()).filter(Boolean);
  item.advisedTests = item.advisedTests || [];
}
module.exports = {
  name: 'opd-prescription',
  toggle: { label: 'OPD & Prescription', view: 'OPD & Prescription', category: 'Clinical', dependsOn: ['patients', 'doctors'], packages: ['basic-clinic', 'full-hospital'], description: 'Visits and printable multi-medicine prescriptions.' },
  collections: ['visits'],
  seed(today) {
    return { visits: [
      { id: 'v1', patientId: 'p1', doctorId: 'd1', date: today, symptoms: 'Sample: fever 2 days', findings: 'Temp 101F (sample)', diagnosis: 'Sample diagnosis',
        medicines: [{ name: 'Paracetamol 500mg', dosage: 'দিনে ৩ বার খাবার পর', duration: '3 days', instruction: 'Sample instruction' }],
        advisedTests: ['CBC'], followUp: '', advice: 'Rest and fluids (sample)' },
    ] };
  },
  register(router) {
    registerCrud(router, 'visits', {
      beforeCreate(item, ctx) {
        if (!item.patientId || !item.doctorId) return 'Patient and doctor are required';
        normalizeVisit(item, ctx);
      },
      beforeUpdate(item, body, ctx) { normalizeVisit({ ...item, ...body }, ctx); normalizeVisit(body, ctx); },
      listFilter: (v, q) => (!q.get('patientId') || v.patientId === q.get('patientId')) &&
                            (!q.get('doctorId') || v.doctorId === q.get('doctorId')),
    });
  },
  DOSAGE_OPTIONS,
};
