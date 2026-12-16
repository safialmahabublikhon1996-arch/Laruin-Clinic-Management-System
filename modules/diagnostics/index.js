'use strict';
const { registerCrud } = require('../../core/crud');
const { canTransitionTest } = require('./logic');

module.exports = {
  name: 'diagnostics',
  collections: ['tests', 'testOrders'],
  seed(today) {
    return {
      tests: [
        { id: 't1', name: 'CBC', category: 'Pathology', price: 400 },
        { id: 't2', name: 'Blood Sugar (Fasting)', category: 'Biochemistry', price: 200 },
        { id: 't3', name: 'USG Whole Abdomen', category: 'Imaging', price: 1200 },
        { id: 't4', name: 'X-Ray Chest P/A', category: 'Imaging', price: 500 },
        { id: 't5', name: 'ECG', category: 'Cardiology', price: 300 },
        { id: 't6', name: 'Urine R/E', category: 'Pathology', price: 250 },
      ],
      testOrders: [
        { id: 'to1', patientId: 'p1', testId: 't1', date: today, status: 'collected', result: '' },
      ],
    };
  },
  register(router) {
    registerCrud(router, 'tests');
    registerCrud(router, 'testOrders', {
      beforeCreate(item, ctx) {
        item.status = 'ordered';
        item.date = item.date || ctx.today();
      },
      beforeUpdate(item, body) {
        if (body.status && !canTransitionTest(item.status, body.status))
          return `Invalid status flow: ${item.status} -> ${body.status}`;
        return null;
      },
    });
  },
};
