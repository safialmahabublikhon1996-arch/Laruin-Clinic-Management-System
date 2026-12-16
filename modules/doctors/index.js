'use strict';
const { registerCrud } = require('../../core/crud');

module.exports = {
  name: 'doctors',
  collections: ['doctors'],
  seed() {
    return {
      doctors: [
        { id: 'd1', name: 'Dr. Sample One', specialty: 'Medicine', chamber: 'Room 101', fee: 500, days: 'Sat-Thu', time: '10am-2pm' },
        { id: 'd2', name: 'Dr. Sample Two', specialty: 'Gynecology', chamber: 'Room 102', fee: 600, days: 'Sat, Mon, Wed', time: '4pm-8pm' },
      ],
    };
  },
  register(router) { registerCrud(router, 'doctors'); },
};
