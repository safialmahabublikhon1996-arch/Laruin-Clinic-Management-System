'use strict';
const { registerCrud } = require('../../core/crud');
const { canTransitionTest, blankResults } = require('./logic');

module.exports = {
  name: 'diagnostics',
  toggle: { label: 'Diagnostic Tests', view: 'Diagnostic Tests', category: 'Diagnostics', dependsOn: ['patients'], packages: ['diagnostic-centre', 'full-hospital'], description: 'Test catalog, orders, sample flow, results and printable reports.' },
  collections: ['tests', 'testOrders'],
  seed(today) {
    return {
      tests: [
        { id: 't1', code: 'LAB-CBC', name: 'CBC', category: 'Pathology', price: 400, sampleType: 'Blood', reportDays: 1,
          parameters: [{ name: 'Hemoglobin', unit: 'g/dL', refRange: '13-17' }, { name: 'WBC', unit: '/cumm', refRange: '4000-11000' }, { name: 'Platelet', unit: '/cumm', refRange: '150000-450000' }] },
        { id: 't2', code: 'LAB-FBS', name: 'Blood Sugar (Fasting)', category: 'Biochemistry', price: 200, sampleType: 'Blood', reportDays: 1,
          parameters: [{ name: 'Fasting glucose', unit: 'mmol/L', refRange: '3.9-5.5' }] },
        { id: 't3', code: 'IMG-USG', name: 'USG Whole Abdomen', category: 'Imaging', price: 1200, sampleType: '-', reportDays: 1,
          parameters: [{ name: 'Impression', unit: '', refRange: '' }] },
        { id: 't4', code: 'IMG-XRAY', name: 'X-Ray Chest P/A', category: 'Imaging', price: 500, sampleType: '-', reportDays: 1,
          parameters: [{ name: 'Findings', unit: '', refRange: '' }] },
        { id: 't5', code: 'CAR-ECG', name: 'ECG', category: 'Cardiology', price: 300, sampleType: '-', reportDays: 0,
          parameters: [{ name: 'Rate/Rhythm', unit: 'bpm', refRange: '60-100' }] },
        { id: 't6', code: 'LAB-URINE', name: 'Urine R/E', category: 'Pathology', price: 250, sampleType: 'Urine', reportDays: 1,
          parameters: [{ name: 'Pus cells', unit: '/HPF', refRange: '0-5' }, { name: 'Sugar', unit: '', refRange: 'Nil' }] },
      ],
      testOrders: [
        { id: 'to1', patientId: 'p1', testId: 't1', doctorId: 'd1', date: today, status: 'collected', price: 400, result: '', results: blankResults({ parameters: [{ name: 'Hemoglobin', unit: 'g/dL', refRange: '13-17' }] }) },
        { id: 'to2', patientId: 'p2', testId: 't2', doctorId: 'd1', date: today, status: 'ordered', price: 200, result: '', results: [] },
      ],
    };
  },
  register(router) {
    registerCrud(router, 'tests', {
      beforeCreate(item) {
        if (!item.name) return 'Test name is required';
        item.price = Number(item.price) || 0;
        item.reportDays = Number(item.reportDays) || 0;
        item.parameters = Array.isArray(item.parameters) ? item.parameters.filter(p => p && p.name) : [];
      },
      beforeUpdate(item, body) {
        if (body.price !== undefined) body.price = Number(body.price) || 0;
        if (body.reportDays !== undefined) body.reportDays = Number(body.reportDays) || 0;
      },
    });
    registerCrud(router, 'testOrders', {
      beforeCreate(item, ctx) {
        if (!item.patientId || !item.testId) return 'Patient and test are required';
        const test = (ctx.db.tests || []).find(t => t.id === item.testId);
        if (!test) return 'Test not found in catalog';
        item.status = 'ordered';
        item.date = item.date || ctx.today();
        item.price = Number(test.price) || 0;
        item.results = blankResults(test);
        item.result = item.result || '';
      },
      beforeUpdate(item, body) {
        if (body.status && !canTransitionTest(item.status, body.status))
          return `Invalid status flow: ${item.status} -> ${body.status}`;
        if (body.status === 'reported' && !(body.result || item.result) &&
            !(body.results || item.results || []).some(r => r.value))
          return 'Enter a result before marking reported';
      },
      listFilter: (o, q) => (!q.get('status') || o.status === q.get('status')) &&
                            (!q.get('patientId') || o.patientId === q.get('patientId')),
    });
  },
};
